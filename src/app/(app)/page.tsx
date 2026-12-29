import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { STAKEHOLDER_GROUPS, StakeholderGroupKey } from "@/lib/domain";
import { HomeDashboardClient } from "@/components/HomeDashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSessionUser();
  if (!session) {
    return (
      <div className="kodrati-card p-8 text-center">
        <p className="text-sm font-bold text-slate-900">Data belum diinisialisasi.</p>
      </div>
    );
  }

  const [accounts, recentTxs, featuredProject, featuredProgram] = await Promise.all([
    prisma.savingsAccount.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.savingsTransaction.findMany({
      where: { userId: session.user.id },
      include: { account: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.crowdfundingProject.findFirst({
      where: { slug: "panel-surya-desa" },
    }),
    prisma.programEvent.findFirst({
      where: { category: "PELATIHAN" },
      orderBy: { eventDate: "asc" },
    }),
  ]);

  const simpananPokok = accounts.find((a) => a.accountType === "SIMPANAN_POKOK")?.balance ?? 0;
  const simpananWajib = accounts.find((a) => a.accountType === "SIMPANAN_WAJIB")?.balance ?? 0;
  const voluntaryAccounts = accounts.filter((a) => a.capitalBucket === "ALOKASI_SUKARELA_ANGGOTA");
  const totalTabungan = voluntaryAccounts.reduce((sum, a) => sum + a.balance, 0);

  const profile = session.user.memberProfile;
  const groupKey = (profile?.stakeholderGroup || "PENGOLAH_UMKM") as StakeholderGroupKey;
  const groupInfo = STAKEHOLDER_GROUPS[groupKey] ?? STAKEHOLDER_GROUPS.PENGOLAH_UMKM;
  const firstName = session.user.fullName.split(" ")[0] || session.user.fullName;

  return (
    <HomeDashboardClient
      member={{
        firstName,
        fullName: session.user.fullName,
        memberNumber: profile?.memberNumber ?? "KK-2026-000123",
        joinedAt: (profile?.joinedAt ?? new Date()).toISOString(),
        stakeholderLabel: groupInfo.label,
        regionalUnitName: profile?.regionalUnit?.name ?? "Kantor Pusat KODRATI",
        status: profile?.status ?? "ACTIVE",
        pointsBalance: profile?.pointsBalance ?? 0,
        koinMerahPutih: profile?.koinMerahPutih ?? 0,
        tierLevel: profile?.tierLevel ?? "SILVER",
      }}
      summary={{
        simpananPokok,
        simpananWajib,
        totalTabungan,
        tabunganCount: voluntaryAccounts.length,
      }}
      accounts={accounts.map((a) => ({
        id: a.id,
        name: a.name,
        accountType: a.accountType,
        capitalBucket: a.capitalBucket,
        balance: a.balance,
      }))}
      voluntaryAccounts={voluntaryAccounts.map((a) => ({
        id: a.id,
        name: a.name,
        accountType: a.accountType,
        balance: a.balance,
        targetAmount: a.targetAmount,
      }))}
      recentTransactions={recentTxs.map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        txType: t.txType,
        direction: t.direction,
        amount: t.amount,
        pointsDelta: t.pointsDelta,
        paymentChannel: t.paymentChannel,
        referenceCode: t.referenceCode,
        status: t.status,
        createdAt: t.createdAt.toISOString(),
        accountName: t.account?.name ?? null,
      }))}
      featuredProject={
        featuredProject
          ? {
              id: featuredProject.id,
              title: featuredProject.title,
              targetAmount: featuredProject.targetAmount,
              collectedAmount: featuredProject.collectedAmount,
              imageUrl: featuredProject.imageUrl,
            }
          : null
      }
      featuredProgram={
        featuredProgram
          ? {
              id: featuredProgram.id,
              title: featuredProgram.title,
              dateLabel: featuredProgram.dateLabel,
              imageUrl: featuredProgram.imageUrl,
            }
          : null
      }
    />
  );
}
