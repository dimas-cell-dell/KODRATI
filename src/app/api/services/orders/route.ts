import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";
import { appendOverlayOrder } from "@/lib/demo-overlay";
import {
  buildServiceOrderLedgerEntries,
  calculateSHUEstimate,
  SHU_BASELINE_EXAMPLE,
  validateDoubleEntry,
} from "@/lib/domain";

const orderServiceSchema = z.object({
  idempotencyKey: z.string().min(6),
  serviceId: z.string().min(1),
  notes: z.string().trim().max(400).optional(),
  paymentMethod: z.enum(["VA_MANDIRI", "VA_BCA", "VA_BRI", "QRIS"]).default("QRIS"),
  recordedViaKtaQr: z.boolean().default(false),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session || !session.user.memberProfile) {
    return NextResponse.json({ error: "Sesi anggota tidak ditemukan." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = orderServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pesanan jasa tidak valid." },
        { status: 400 }
      );
    }

    const existingTx = await prisma.savingsTransaction.findUnique({
      where: { idempotencyKey: parsed.data.idempotencyKey },
    });
    if (existingTx) {
      return NextResponse.json({ ok: true, deduplicated: true, orderCode: existingTx.referenceCode });
    }

    const service = await prisma.memberService.findUnique({
      where: { id: parsed.data.serviceId },
    });
    if (!service) {
      return NextResponse.json({ error: "Layanan jasa tidak ditemukan." }, { status: 404 });
    }
    if (service.verificationStatus !== "TERVERIFIKASI") {
      return NextResponse.json(
        { error: "Layanan jasa ini belum terverifikasi izinnya oleh Pengelola Kota." },
        { status: 400 }
      );
    }
    if (service.category === "UMROH" && !service.isPpiuVerified) {
      return NextResponse.json(
        { error: "Paket Umroh hanya dapat diproses melalui mitra PPIU berizin." },
        { status: 400 }
      );
    }

    const existingCount = await prisma.serviceOrder.count();
    const orderCode = `JSA-${String(existingCount + 1).padStart(3, "0")}`;
    const isInquiryOnly = service.category === "UMROH" || service.price === null;
    const amount = isInquiryOnly ? 0 : Math.round(service.price ?? 0);
    const commissionAmount = isInquiryOnly ? 0 : Math.round(amount * service.commissionRate);
    const providerNetAmount = Math.max(0, amount - commissionAmount);
    const txGroupId = `JRN-JSA-${randomUUID().slice(0, 6).toUpperCase()}`;

    const ledgerEntries =
      !isInquiryOnly && amount > 0
        ? buildServiceOrderLedgerEntries({
            orderCode,
            amount,
            commissionAmount,
            paymentMethod: parsed.data.paymentMethod,
          })
        : [];

    if (ledgerEntries.length > 0) {
      const check = validateDoubleEntry(ledgerEntries);
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 500 });
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      const created = await tx.serviceOrder.create({
        data: {
          orderCode,
          serviceId: service.id,
          buyerId: session.user.id,
          providerId: service.providerId,
          regionalUnitId: service.regionalUnitId,
          amount,
          commissionAmount,
          providerNetAmount,
          notes: parsed.data.notes?.trim() || null,
          isInquiryOnly,
          status: "PESANAN",
          recordedViaKtaQr: parsed.data.recordedViaKtaQr,
        },
      });

      if (!isInquiryOnly && amount > 0) {
        await tx.savingsTransaction.create({
          data: {
            idempotencyKey: parsed.data.idempotencyKey,
            userId: session.user.id,
            txType: "PESANAN_JASA",
            direction: "DEBIT",
            amount,
            pointsDelta: Math.max(20, Math.floor(amount / 10000)),
            paymentChannel: parsed.data.paymentMethod,
            referenceCode: orderCode,
            status: "BERHASIL",
            title: `Pesanan Jasa Anggota — ${service.title}`,
            description: `Nomor ${orderCode} • Komisi koperasi Rp ${new Intl.NumberFormat("id-ID").format(commissionAmount)} masuk pendapatan SHU.`,
          },
        });

        await tx.ledgerEntry.createMany({
          data: ledgerEntries.map((e) => ({ ...e, txGroupId })),
        });

        const updatedProfile = await tx.memberProfile.update({
          where: { userId: session.user.id },
          data: { annualTransactionVolume: { increment: amount } },
        });
        return { created, nextVolume: updatedProfile.annualTransactionVolume };
      }

      const profile = await tx.memberProfile.findUnique({ where: { userId: session.user.id } });
      return { created, nextVolume: profile?.annualTransactionVolume ?? 6_000_000 };
    });

    const accounts = await prisma.savingsAccount.findMany({
      where: { userId: session.user.id, capitalBucket: "MODAL_SENDIRI" },
    });
    const memberModalSendiri = accounts.reduce((s, a) => s + a.balance, 0) || 145_000;
    const newShuEstimate = calculateSHUEstimate({
      memberModalSendiri,
      totalKoperasiModalSendiri: SHU_BASELINE_EXAMPLE.totalKoperasiModalSendiri,
      memberTransactionVolume: result.nextVolume,
      totalKoperasiTransactionVolume: SHU_BASELINE_EXAMPLE.totalKoperasiTransactionVolume,
      shuNetPool: SHU_BASELINE_EXAMPLE.shuNetPool,
    });

    await appendOverlayOrder(session.user.id, {
      id: result.created.id,
      code: orderCode,
      kind: "JASA",
      title: service.title,
      compactMeta: service.title,
      subtotal: amount,
      amount,
      statusLabel: isInquiryOnly ? "Minta Info" : "Pesanan",
      storeTier: service.storeTier,
      createdAt: result.created.createdAt.toISOString(),
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: isInquiryOnly ? "INQUIRY_UMROH_PPIU" : "CREATE_SERVICE_ORDER",
      entityType: "ServiceOrder",
      entityId: result.created.id,
      after: {
        orderCode,
        serviceCode: service.code,
        amount,
        commissionAmount,
        isInquiryOnly,
      },
    });

    return NextResponse.json({
      ok: true,
      serviceOrder: result.created,
      isInquiryOnly,
      newShuEstimate,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memproses pesanan jasa." },
      { status: 500 }
    );
  }
}
