import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";
import {
  calculateKoinMerahPutihExchange,
  computeTierProgress,
  REWARD_CATALOG,
} from "@/lib/domain";

const redeemSchema = z.union([
  z.object({
    mode: z.literal("KOIN_MERAH_PUTIH"),
    koinQty: z.number().int().min(1).max(1000),
    idempotencyKey: z.string().min(6).optional(),
  }),
  z.object({
    mode: z.literal("REWARD").optional(),
    rewardId: z.string().min(1),
    idempotencyKey: z.string().min(6).optional(),
  }),
]);

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session || !session.user.memberProfile) {
    return NextResponse.json({ error: "Profil anggota tidak ditemukan." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = redeemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Permintaan penukaran poin tidak valid." },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    let pointsCost = 0;
    let koinReceived = 0;
    let title = "";
    let description = "";
    let auditAction = "REDEEM_POINTS_REWARD";
    let refPrefix = "VCR";

    if (payload.mode === "KOIN_MERAH_PUTIH") {
      const calc = calculateKoinMerahPutihExchange(payload.koinQty);
      if (!calc.valid) {
        return NextResponse.json({ error: calc.error }, { status: 400 });
      }
      pointsCost = calc.pointsCost;
      koinReceived = calc.koinQty;
      title = `Tukar Poin ke ${koinReceived} Koin Merah Putih`;
      description = `${pointsCost} Poin Investasi ditukar menjadi ${koinReceived} Koin Merah Putih (KMP) KODRATI.`;
      auditAction = "EXCHANGE_POINTS_TO_KMP";
      refPrefix = "KMP";
    } else {
      // Authoritative server-side catalog lookup (never trust client-supplied pointsCost or title)
      const rewardId = payload.rewardId;
      const reward = REWARD_CATALOG.find((r) => r.id === rewardId);
      if (!reward) {
        return NextResponse.json(
          { error: "Reward tidak ditemukan pada katalog resmi KODRATI." },
          { status: 404 }
        );
      }
      pointsCost = reward.cost;
      koinReceived = reward.koinReward;
      title = `Tukar Reward: ${reward.title}`;
      description =
        koinReceived > 0
          ? `${pointsCost} Poin ditukar menjadi ${koinReceived} Koin Merah Putih (KMP).`
          : `Penukaran reward resmi ekosistem Koperasi KODRATI.`;
      refPrefix = koinReceived > 0 ? "KMP" : "VCR";
    }

    const idemKey =
      parsed.data.idempotencyKey || `redeem-${Date.now()}-${randomUUID().slice(0, 6)}`;

    const existingTx = await prisma.savingsTransaction.findUnique({
      where: { idempotencyKey: idemKey },
    });
    if (existingTx) {
      const currentProfile = await prisma.memberProfile.findUnique({
        where: { userId: session.user.id },
      });
      return NextResponse.json({
        ok: true,
        deduplicated: true,
        voucherCode: existingTx.referenceCode,
        pointsBalance: currentProfile?.pointsBalance ?? 0,
        koinMerahPutih: currentProfile?.koinMerahPutih ?? 0,
        koinReceived,
      });
    }

    const profile = await prisma.memberProfile.findUnique({
      where: { userId: session.user.id },
    });
    if (!profile || profile.pointsBalance < pointsCost) {
      return NextResponse.json(
        {
          error: `Saldo Poin Investasi Anda belum mencukupi (butuh ${pointsCost} Poin).`,
        },
        { status: 400 }
      );
    }

    const nextBalance = profile.pointsBalance - pointsCost;
    const nextKmp = profile.koinMerahPutih + koinReceived;
    const tier = computeTierProgress(nextBalance);
    const voucherCode = `${refPrefix}-${randomUUID().slice(0, 6).toUpperCase()}`;

    await prisma.$transaction(async (tx) => {
      await tx.memberProfile.update({
        where: { userId: session.user.id },
        data: {
          pointsBalance: nextBalance,
          koinMerahPutih: nextKmp,
          tierLevel: tier.currentTier,
        },
      });

      await tx.savingsTransaction.create({
        data: {
          idempotencyKey: idemKey,
          userId: session.user.id,
          txType: "POIN_REDEEM",
          direction: "DEBIT",
          amount: 0,
          pointsDelta: -pointsCost,
          paymentChannel: "POIN_SISTEM",
          referenceCode: voucherCode,
          status: "BERHASIL",
          title,
          description: `Ref: ${voucherCode}. ${description}`,
        },
      });
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: auditAction,
      entityType: "MemberProfile",
      entityId: profile.id,
      before: { pointsBalance: profile.pointsBalance, koinMerahPutih: profile.koinMerahPutih },
      after: {
        pointsBalance: nextBalance,
        koinMerahPutih: nextKmp,
        koinReceived,
        voucherCode,
        pointsCost,
      },
    });

    return NextResponse.json({
      ok: true,
      voucherCode,
      pointsBalance: nextBalance,
      koinMerahPutih: nextKmp,
      koinReceived,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menukar poin." },
      { status: 500 }
    );
  }
}
