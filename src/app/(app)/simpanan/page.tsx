import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { SimpananClient } from "@/components/SimpananClient";

export const dynamic = "force-dynamic";

export default async function SimpananPage() {
  const session = await getSessionUser();
  if (!session) return null;

  const [accounts, transactions, allModal] = await Promise.all([
    prisma.savingsAccount.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.savingsTransaction.findMany({
      where: {
        userId: session.user.id,
        txType: { in: ["SIMPANAN_POKOK", "SIMPANAN_WAJIB"] },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.capitalInstrument.findMany({
      where: { instrumentType: "MODAL_SENDIRI" },
    }),
  ]);

  const pokok = accounts.find((a) => a.accountType === "SIMPANAN_POKOK");
  const wajib = accounts.find((a) => a.accountType === "SIMPANAN_WAJIB");
  const totalKoperasiModal = allModal.reduce((s, m) => s + m.amount, 0) || 830_000_000;

  return (
    <SimpananClient
      simpananPokok={{
        id: pokok?.id ?? "",
        balance: pokok?.balance ?? 25000,
        status: pokok?.status ?? "TERCATAT",
      }}
      simpananWajib={{
        id: wajib?.id ?? "",
        balance: wajib?.balance ?? 70000,
        status: wajib?.status ?? "LANCAR",
        autoDebitDay: wajib?.autoDebitDay ?? 12,
      }}
      totalKoperasiModal={totalKoperasiModal}
      accounts={accounts.map((a) => ({
        id: a.id,
        name: a.name,
        accountType: a.accountType,
        capitalBucket: a.capitalBucket,
        balance: a.balance,
      }))}
      transactions={transactions.map((t) => ({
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
      }))}
    />
  );
}
