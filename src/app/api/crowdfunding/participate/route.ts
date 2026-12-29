import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { computeTierProgress, validateDoubleEntry } from "@/lib/domain";

const participateSchema = z.object({
  idempotencyKey: z.string().min(6),
  projectId: z.string().min(1),
  accountId: z.string().min(1),
  amount: z.number().positive(),
  acceptedAgreement: z.literal(true, {
    errorMap: () => ({
      message: "Anda wajib menyetujui Perjanjian Modal Penyertaan & Profil Risiko PP No. 33/1998.",
    }),
  }),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = participateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data partisipasi tidak valid." },
        { status: 400 }
      );
    }

    const amount = Math.round(parsed.data.amount);

    // Idempotency deduplication
    const existingTx = await prisma.savingsTransaction.findUnique({
      where: { idempotencyKey: parsed.data.idempotencyKey },
    });
    if (existingTx) {
      return NextResponse.json({
        ok: true,
        agreementCode: existingTx.referenceCode,
        pointsAwarded: existingTx.pointsDelta,
        deduplicated: true,
      });
    }

    const [project, account] = await Promise.all([
      prisma.crowdfundingProject.findUnique({ where: { id: parsed.data.projectId } }),
      prisma.savingsAccount.findFirst({
        where: { id: parsed.data.accountId, userId: session.user.id },
      }),
    ]);

    if (!project) {
      return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
    }
    if (project.status !== "OPEN") {
      return NextResponse.json(
        { error: "Pendanaan proyek ini sudah ditutup atau telah terpenuhi." },
        { status: 400 }
      );
    }
    if (new Date() > project.deadline) {
      return NextResponse.json(
        { error: "Batas waktu partisipasi proyek ini telah berakhir." },
        { status: 400 }
      );
    }
    const remainingTarget = Math.max(0, project.targetAmount - project.collectedAmount);
    if (amount > remainingTarget) {
      return NextResponse.json(
        {
          error: `Nominal melebihi sisa kebutuhan dana proyek (sisa Rp ${new Intl.NumberFormat("id-ID").format(remainingTarget)}).`,
        },
        { status: 400 }
      );
    }
    if (amount < project.minParticipation) {
      return NextResponse.json(
        {
          error: `Partisipasi minimal proyek ini adalah Rp ${new Intl.NumberFormat("id-ID").format(project.minParticipation)}.`,
        },
        { status: 400 }
      );
    }
    if (!account) {
      return NextResponse.json({ error: "Rekening sumber dana tidak ditemukan." }, { status: 404 });
    }
    if (account.accountType === "SIMPANAN_POKOK" || account.accountType === "SIMPANAN_WAJIB") {
      return NextResponse.json(
        { error: "Modal Penyertaan harus bersumber dari pos simpanan sukarela, bukan Simpanan Pokok/Wajib." },
        { status: 400 }
      );
    }
    if (account.balance < amount) {
      return NextResponse.json(
        {
          error: `Saldo pada ${account.name} tidak mencukupi (tersedia Rp ${new Intl.NumberFormat("id-ID").format(account.balance)}).`,
        },
        { status: 400 }
      );
    }

    const agreementCode = `MP-2026-${randomUUID().slice(0, 6).toUpperCase()}`;
    const pointsAwarded = Math.min(500, Math.floor(amount / 5000));
    const txGroupId = `JRN-MP-${randomUUID().slice(0, 8).toUpperCase()}`;

    const ledgerEntries = [
      {
        accountCode: "2102",
        accountName: account.name,
        capitalInstrument: "MODAL_PENYERTAAN" as const,
        debit: amount,
        credit: 0,
        memo: `${agreementCode} — Partisipasi ${project.title}`,
      },
      {
        accountCode: "3301",
        accountName: `Modal Penyertaan — ${project.title}`,
        capitalInstrument: "MODAL_PENYERTAAN" as const,
        debit: 0,
        credit: amount,
        memo: `${agreementCode} — Partisipasi ${project.title}`,
      },
    ];
    const check = validateDoubleEntry(ledgerEntries);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 500 });
    }

    // Single atomic transaction: debit account, record transaction, double-entry ledger, participation, project progress, capital instrument, points, and audit log
    await prisma.$transaction(async (tx) => {
      const balanceBefore = account.balance;
      const balanceAfter = balanceBefore - amount;

      await tx.savingsAccount.update({
        where: { id: account.id },
        data: { balance: balanceAfter },
      });

      await tx.savingsTransaction.create({
        data: {
          idempotencyKey: parsed.data.idempotencyKey,
          userId: session.user.id,
          accountId: account.id,
          txType: "CROWDFUNDING",
          direction: "DEBIT",
          amount,
          pointsDelta: pointsAwarded,
          balanceBefore,
          balanceAfter,
          paymentChannel: "INTERNAL_POS",
          referenceCode: agreementCode,
          status: "BERHASIL",
          title: `Partisipasi Crowdfunding — ${project.title}`,
          description: `Modal Penyertaan PP No. 33/1998 (${agreementCode}). Bagi hasil berbasis kinerja usaha (non-fixed).`,
        },
      });

      await tx.ledgerEntry.createMany({
        data: ledgerEntries.map((e) => ({ ...e, txGroupId })),
      });

      await tx.projectParticipation.create({
        data: {
          projectId: project.id,
          userId: session.user.id,
          amount,
          agreementCode,
          status: "TERCATAT",
        },
      });

      const nextCollected = project.collectedAmount + amount;
      await tx.crowdfundingProject.update({
        where: { id: project.id },
        data: {
          collectedAmount: nextCollected,
          status: nextCollected >= project.targetAmount ? "FUNDED" : "OPEN",
        },
      });

      // Keep CapitalInstrument book (MODAL_PENYERTAAN) synchronized
      const mpInstrument = await tx.capitalInstrument.findFirst({
        where: { instrumentType: "MODAL_PENYERTAAN" },
      });
      if (mpInstrument) {
        await tx.capitalInstrument.update({
          where: { id: mpInstrument.id },
          data: { amount: { increment: amount } },
        });
      }

      const profile = await tx.memberProfile.findUnique({ where: { userId: session.user.id } });
      if (profile && pointsAwarded > 0) {
        const nextPoints = profile.pointsBalance + pointsAwarded;
        const tier = computeTierProgress(nextPoints);
        await tx.memberProfile.update({
          where: { userId: session.user.id },
          data: { pointsBalance: nextPoints, tierLevel: tier.currentTier },
        });
      }

      await tx.auditLog.create({
        data: {
          actorId: session.user.id,
          actorName: session.user.fullName,
          actorRole: session.roleCodes[0] ?? "ANGGOTA",
          action: "MODAL_PENYERTAAN_PARTICIPATE",
          entityType: "CrowdfundingProject",
          entityId: project.id,
          beforeJson: JSON.stringify({ collectedAmount: project.collectedAmount }),
          afterJson: JSON.stringify({
            agreementCode,
            amount,
            collectedAmount: nextCollected,
            txGroupId,
          }),
        },
      });
    });

    return NextResponse.json({
      ok: true,
      agreementCode,
      pointsAwarded,
      deduplicated: false,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Partisipasi gagal diproses." },
      { status: 400 }
    );
  }
}
