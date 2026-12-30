import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { validateDoubleEntry } from "@/lib/domain";

const participateSchema = z.object({
  idempotencyKey: z.string().min(6),
  projectId: z.string().min(1),
  paymentChannel: z.enum(["VA_MANDIRI", "VA_BCA", "VA_BRI", "QRIS"]).default("VA_MANDIRI"),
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

    const project = await prisma.crowdfundingProject.findUnique({
      where: { id: parsed.data.projectId },
    });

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

    const agreementCode = `MP-2027-${randomUUID().slice(0, 6).toUpperCase()}`;
    const pointsAwarded = Math.min(500, Math.floor(amount / 5000));
    const txGroupId = `JRN-MP-${randomUUID().slice(0, 8).toUpperCase()}`;

    const ledgerEntries = [
      {
        accountCode: "1101",
        accountName: `Kas Escrow Modal Penyertaan (${parsed.data.paymentChannel})`,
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

    await prisma.$transaction(async (tx) => {
      await tx.savingsTransaction.create({
        data: {
          idempotencyKey: parsed.data.idempotencyKey,
          userId: session.user.id,
          accountId: null,
          txType: "CROWDFUNDING",
          direction: "DEBIT",
          amount,
          pointsDelta: pointsAwarded,
          balanceBefore: 0,
          balanceAfter: 0,
          paymentChannel: parsed.data.paymentChannel,
          referenceCode: agreementCode,
          status: "BERHASIL",
          title: `Modal Penyertaan — ${project.title}`,
          description: `Perjanjian PP No. 33/1998 (${agreementCode}). Bagi hasil berbasis kinerja usaha nyata (bukan imbal hasil tetap).`,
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

      const mpInstrument = await tx.capitalInstrument.findFirst({
        where: { instrumentType: "MODAL_PENYERTAAN" },
      });
      if (mpInstrument) {
        await tx.capitalInstrument.update({
          where: { id: mpInstrument.id },
          data: { amount: { increment: amount } },
        });
      }

      if (pointsAwarded > 0) {
        await tx.memberProfile.update({
          where: { userId: session.user.id },
          data: { pointsBalance: { increment: pointsAwarded } },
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
