import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { CrowdfundingClient } from "@/components/CrowdfundingClient";

export const dynamic = "force-dynamic";

export default async function CrowdfundingPage() {
  const session = await getSessionUser();
  if (!session) return null;

  const [projects, accounts, myParticipations] = await Promise.all([
    prisma.crowdfundingProject.findMany({
      include: {
        regionalUnit: { select: { name: true, province: true } },
        _count: { select: { participations: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.savingsAccount.findMany({
      where: {
        userId: session.user.id,
        capitalBucket: "ALOKASI_SUKARELA_ANGGOTA",
      },
      orderBy: { balance: "desc" },
    }),
    prisma.projectParticipation.findMany({
      where: { userId: session.user.id },
      include: { project: { select: { title: true, sector: true } } },
      orderBy: { agreedAt: "desc" },
    }),
  ]);

  return (
    <CrowdfundingClient
      projects={projects.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        sector: p.sector,
        regionalUnitName: p.regionalUnit.name,
        targetAmount: p.targetAmount,
        collectedAmount: p.collectedAmount,
        minParticipation: p.minParticipation,
        tenorMonths: p.tenorMonths,
        projectedYieldNote: p.projectedYieldNote,
        riskLevel: p.riskLevel,
        feasibilitySummary: p.feasibilitySummary,
        progressNote: p.progressNote,
        status: p.status,
        imageUrl: p.imageUrl,
        deadline: p.deadline.toISOString(),
        supportersCount: p._count.participations + 42,
      }))}
      voluntaryAccounts={accounts.map((a) => ({
        id: a.id,
        name: a.name,
        balance: a.balance,
      }))}
      myParticipations={myParticipations.map((mp) => ({
        id: mp.id,
        projectTitle: mp.project.title,
        sector: mp.project.sector,
        amount: mp.amount,
        agreementCode: mp.agreementCode,
        agreedAt: mp.agreedAt.toISOString(),
        status: mp.status,
      }))}
    />
  );
}
