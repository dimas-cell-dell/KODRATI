import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";

const voteSchema = z.object({
  proposalId: z.string().min(1),
  choice: z.enum(["SETUJU", "TIDAK_SETUJU", "ABSTAIN"]),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session || !session.user.memberProfile) {
    return NextResponse.json({ error: "Sesi anggota tidak ditemukan." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = voteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Pilihan suara tidak valid." }, { status: 400 });
    }

    const proposal = await prisma.governanceProposal.findUnique({
      where: { id: parsed.data.proposalId },
    });
    if (!proposal) {
      return NextResponse.json({ error: "Agenda pemungutan suara tidak ditemukan." }, { status: 404 });
    }
    if (proposal.status !== "AKTIF" || new Date() > proposal.closesAt) {
      return NextResponse.json(
        { error: "Periode pemungutan suara untuk agenda ini telah ditutup." },
        { status: 400 }
      );
    }

    const existing = await prisma.governanceVote.findUnique({
      where: {
        proposalId_userId: { proposalId: parsed.data.proposalId, userId: session.user.id },
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Suara Anda untuk agenda ini sudah tercatat dan tidak dapat digandakan." },
        { status: 400 }
      );
    }

    const vote = await prisma.governanceVote.create({
      data: {
        proposalId: parsed.data.proposalId,
        userId: session.user.id,
        stakeholderGroup: session.user.memberProfile.stakeholderGroup,
        choice: parsed.data.choice,
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: "GOVERNANCE_E_VOTE",
      entityType: "GovernanceProposal",
      entityId: parsed.data.proposalId,
      after: { choice: parsed.data.choice, stakeholderGroup: vote.stakeholderGroup },
    });

    return NextResponse.json({ ok: true, vote });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mencatat suara." },
      { status: 500 }
    );
  }
}
