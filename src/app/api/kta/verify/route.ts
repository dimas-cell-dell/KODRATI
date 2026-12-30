import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canVerifyKtaQr, getSessionUser, recordAuditLog } from "@/lib/auth";
import {
  calculateSHUEstimate,
  getMemberTier,
  isValidOpaqueQrToken,
  SHU_BASELINE_EXAMPLE,
} from "@/lib/domain";

const verifyQrSchema = z.object({
  qrOpaqueToken: z.string().trim().min(10),
  recordStorePurchaseAmount: z.number().nonnegative().max(500_000_000).optional(),
  selfPreview: z.boolean().optional(),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = verifyQrSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Token QR e-KTA tidak valid." },
        { status: 400 }
      );
    }

    const token = parsed.data.qrOpaqueToken;
    if (!isValidOpaqueQrToken(token)) {
      return NextResponse.json(
        {
          error:
            "Kepatuhan UU PDP: Format QR ditolak. QR e-KTA hanya menerima token acak non-PII (bukan JSON data pribadi).",
        },
        { status: 400 }
      );
    }

    const profile = await prisma.memberProfile.findUnique({
      where: { qrOpaqueToken: token },
      include: {
        user: { select: { id: true, fullName: true } },
        regionalUnit: { select: { name: true, city: true, province: true, storeName: true } },
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Token QR e-KTA tidak terdaftar di server KODRATI." },
        { status: 404 }
      );
    }

    const isOwnToken = profile.userId === session.user.id;
    const isOfficer = canVerifyKtaQr(session.roleCodes);

    if (!isOfficer && !(parsed.data.selfPreview && isOwnToken)) {
      return NextResponse.json(
        {
          error:
            "Akses ditolak (UU PDP No. 27/2022): Hanya petugas toko / Pengelola Wilayah berwenang yang dapat membuka status keanggotaan dari pindaian QR orang lain.",
        },
        { status: 403 }
      );
    }

    let recordedAmount = 0;
    let updatedVolume = profile.annualTransactionVolume;

    if (parsed.data.recordStorePurchaseAmount && parsed.data.recordStorePurchaseAmount > 0) {
      if (!isOfficer && !isOwnToken) {
        return NextResponse.json({ error: "Tidak berwenang mencatat transaksi." }, { status: 403 });
      }
      recordedAmount = Math.round(parsed.data.recordStorePurchaseAmount);
      const updated = await prisma.memberProfile.update({
        where: { id: profile.id },
        data: { annualTransactionVolume: { increment: recordedAmount } },
      });
      updatedVolume = updated.annualTransactionVolume;
    }

    const tier = getMemberTier(profile.tierLevel);
    const modalAccounts = await prisma.savingsAccount.findMany({
      where: { userId: profile.userId, capitalBucket: "MODAL_SENDIRI" },
    });
    const memberModalSendiri = modalAccounts.reduce((s, a) => s + a.balance, 0) || 145_000;
    const shuPreview = calculateSHUEstimate({
      memberModalSendiri,
      totalKoperasiModalSendiri: SHU_BASELINE_EXAMPLE.totalKoperasiModalSendiri,
      memberTransactionVolume: updatedVolume,
      totalKoperasiTransactionVolume: SHU_BASELINE_EXAMPLE.totalKoperasiTransactionVolume,
      shuNetPool: SHU_BASELINE_EXAMPLE.shuNetPool,
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: recordedAmount > 0 ? "SCAN_KTA_QR_RECORD_TX" : "SCAN_KTA_QR_VERIFY",
      entityType: "MemberProfile",
      entityId: profile.id,
      after: {
        verifiedMemberNo: profile.memberNumber,
        status: profile.status,
        tier: tier.code,
        recordedAmount,
      },
    });

    return NextResponse.json({
      ok: true,
      verification: {
        memberName: profile.user.fullName,
        memberNumber: profile.memberNumber,
        status: profile.status,
        forceMajeureActive: profile.forceMajeureActive,
        tierCode: tier.code,
        tierName: tier.name,
        regionalUnitName: profile.regionalUnit.name,
        storeName: profile.regionalUnit.storeName,
        eligibleForMemberPromo: profile.status === "ACTIVE",
        recordedAmount,
        annualTransactionVolume: updatedVolume,
        estimatedShu: shuPreview.totalEstimatedSHU,
        verifiedBy: session.user.fullName,
        verifiedAt: new Date().toISOString(),
        privacyNote: "Data dibuka lewat server terautentikasi berdasarkan token acak non-PII (UU PDP No. 27/2022).",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memverifikasi QR KTA." },
      { status: 500 }
    );
  }
}
