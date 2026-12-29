import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canExecuteAdminMutation, getSessionUser, recordAuditLog } from "@/lib/auth";
import {
  OrderStageKey,
  STAGE_EVIDENCE_CONFIG,
  validateStageEvidence,
  validateStageTransition,
} from "@/lib/domain";

const advanceSchema = z.object({
  orderId: z.string().min(1),
  nextStage: z.enum(["QC_RECEIPT", "SHIPMENT_POD", "INVOICE_AGING", "RECONCILIATION"]),
  evidenceRef: z
    .string()
    .trim()
    .min(4, "Nomor dokumen / kode referensi bukti wajib diisi minimal 4 karakter.")
    .max(80),
  notes: z
    .string()
    .trim()
    .min(8, "Catatan pemeriksaan bukti wajib diisi minimal 8 karakter.")
    .max(400),
  evidencePhotoUrl: z.string().min(10, "Foto bukti wajib diunggah sebelum melanjutkan tahap."),
  evidencePhotoName: z.string().max(140).optional(),
  qcPassedQty: z.number().int().min(0).optional(),
  qcRejectedQty: z.number().int().min(0).optional(),
  podReceiverName: z.string().trim().max(100).optional(),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });

  if (!canExecuteAdminMutation(session.roleCodes)) {
    return NextResponse.json(
      {
        error:
          "Akses ditolak: Hanya Pengurus Pusat / Kepala Direktorat / Unit Daerah yang dapat memproses kontrol transaksi (Pembina & SPI bersifat non-operasional).",
      },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = advanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Input bukti tahap kontrol tidak lengkap." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: parsed.data.orderId },
      include: { stageControls: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    const poControl = order.stageControls.find((s) => s.stage === "PO");
    const check = validateStageTransition({
      currentStage: order.currentStage as OrderStageKey,
      nextStage: parsed.data.nextStage,
      poCreatorId: poControl?.actorId,
      actorId: session.user.id,
      actorRoles: session.roleCodes,
    });

    if (!check.allowed) {
      return NextResponse.json({ error: check.reason }, { status: 400 });
    }

    const existingPodReady =
      order.shipmentStatus === "TERKIRIM" &&
      Boolean(order.podReceiverName) &&
      Boolean(order.podPhotoUrl);

    const evidenceCheck = validateStageEvidence({
      nextStage: parsed.data.nextStage,
      evidenceRef: parsed.data.evidenceRef,
      notes: parsed.data.notes,
      evidencePhotoUrl: parsed.data.evidencePhotoUrl,
      qcPassedQty: parsed.data.qcPassedQty,
      qcRejectedQty: parsed.data.qcRejectedQty,
      podReceiverName: parsed.data.podReceiverName,
      existingPodReady,
    });

    if (!evidenceCheck.valid) {
      return NextResponse.json({ error: evidenceCheck.reason }, { status: 400 });
    }

    const stageCfg = STAGE_EVIDENCE_CONFIG[parsed.data.nextStage];
    const cleanRef = parsed.data.evidenceRef.trim();
    const cleanNotes = parsed.data.notes.trim();
    const cleanPhotoName = parsed.data.evidencePhotoName?.trim() || `${stageCfg.evidenceType.toLowerCase()}.jpg`;

    const updatedOrder = await prisma.$transaction(async (tx) => {
      await tx.orderStageControl.create({
        data: {
          orderId: order.id,
          stage: parsed.data.nextStage,
          status: "COMPLETED",
          actorId: session.user.id,
          actorRole: session.roleCodes[0] ?? "PENGURUS_PUSAT",
          notes: cleanNotes,
          qcPassedQty: parsed.data.nextStage === "QC_RECEIPT" ? parsed.data.qcPassedQty ?? null : null,
          qcRejectedQty:
            parsed.data.nextStage === "QC_RECEIPT" ? parsed.data.qcRejectedQty ?? 0 : null,
          evidenceType: stageCfg.evidenceType,
          evidenceRef: cleanRef,
          evidencePhotoUrl: parsed.data.evidencePhotoUrl,
          evidencePhotoName: cleanPhotoName,
        },
      });

      const needsPodSync =
        parsed.data.nextStage === "INVOICE_AGING" && order.shipmentStatus !== "TERKIRIM";
      const adminPodSig = needsPodSync
        ? `POD-ADM-${randomUUID().slice(0, 6).toUpperCase()}`
        : undefined;

      const updated = await tx.order.update({
        where: { id: order.id },
        data: {
          currentStage: parsed.data.nextStage,
          paymentStatus: parsed.data.nextStage === "RECONCILIATION" ? "LUNAS" : order.paymentStatus,
          ...(parsed.data.nextStage === "SHIPMENT_POD"
            ? {
                shipmentStatus: "MENUNGGU_JEMPUT",
                waybillNumber: order.waybillNumber || `SJ-${order.orderNumber}`,
              }
            : {}),
          ...(needsPodSync
            ? {
                shipmentStatus: "TERKIRIM",
                podReceiverName: parsed.data.podReceiverName?.trim(),
                podNotes: cleanNotes,
                podDeliveredAt: new Date(),
                podSignatureCode: adminPodSig,
                podPhotoUrl: parsed.data.evidencePhotoUrl,
                podPhotoName: cleanPhotoName,
              }
            : {}),
        },
      });

      // On Stage 5 Reconciliation: automatically post balanced supplier settlement ledger entry!
      if (parsed.data.nextStage === "RECONCILIATION") {
        const txGroupId = `JRN-REC-${randomUUID().slice(0, 6).toUpperCase()}`;
        await tx.ledgerEntry.createMany({
          data: [
            {
              txGroupId,
              accountCode: "5101",
              accountName: "HPP & Pelunasan Pemasok Anggota",
              capitalInstrument: "OPERASIONAL",
              debit: order.hppTotal,
              credit: 0,
              memo: `Rekonsiliasi Tahap 5 (${cleanRef}) — ${order.orderNumber}`,
            },
            {
              txGroupId,
              accountCode: "1101",
              accountName: "Kas Rekening Koperasi (Pelunasan Pemasok)",
              capitalInstrument: "OPERASIONAL",
              debit: 0,
              credit: order.hppTotal,
              memo: `Rekonsiliasi Tahap 5 (${cleanRef}) — ${order.orderNumber}`,
            },
          ],
        });
      }

      return updated;
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "PENGURUS_PUSAT",
      action: `ADVANCE_ORDER_${parsed.data.nextStage}`,
      entityType: "Order",
      entityId: order.id,
      before: { currentStage: order.currentStage, shipmentStatus: order.shipmentStatus },
      after: {
        currentStage: updatedOrder.currentStage,
        shipmentStatus: updatedOrder.shipmentStatus,
        evidenceType: stageCfg.evidenceType,
        evidenceRef: cleanRef,
        hasEvidencePhoto: true,
        notes: cleanNotes,
      },
    });

    return NextResponse.json({ ok: true, order: updatedOrder });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memproses tahap kontrol." },
      { status: 500 }
    );
  }
}
