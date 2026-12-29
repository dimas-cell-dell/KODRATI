import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { TabunganClient } from "@/components/TabunganClient";

export const dynamic = "force-dynamic";

export default async function TabunganPage() {
  const session = await getSessionUser();
  if (!session) return null;

  const accounts = await prisma.savingsAccount.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "asc" },
  });

  const voluntary = accounts.filter((a) => a.capitalBucket === "ALOKASI_SUKARELA_ANGGOTA");

  return (
    <TabunganClient
      allAccounts={accounts.map((a) => ({
        id: a.id,
        name: a.name,
        accountType: a.accountType,
        capitalBucket: a.capitalBucket,
        balance: a.balance,
      }))}
      voluntaryAccounts={voluntary.map((a) => ({
        id: a.id,
        name: a.name,
        accountType: a.accountType,
        balance: a.balance,
        targetAmount: a.targetAmount,
        autoDebitDay: a.autoDebitDay,
      }))}
    />
  );
}
