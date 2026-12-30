import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { SimpananClient } from "@/components/SimpananClient";

export const dynamic = "force-dynamic";

export default async function SimpananPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const session = await getSessionUser();
  if (!session) return null;
  const resolved = await searchParams;
  const showNonBankNotice = resolved.notice === "non-bank";

  const [accounts, transactions, claims] = await Promise.all([
    prisma.savingsAccount.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.savingsTransaction.findMany({
      where: {
        userId: session.user.id,
        txType: {
          in: ["SIMPANAN_POKOK", "SIMPANAN_WAJIB", "BIAYA_ADMIN_KARTU", "PENEMPATAN_JAMINAN"],
        },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.forceMajeureClaim.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const pokok = accounts.find((a) => a.accountType === "SIMPANAN_POKOK");
  const wajib = accounts.find((a) => a.accountType === "SIMPANAN_WAJIB");
  const profile = session.user.memberProfile;

  return (
    <SimpananClient
      showNonBankNotice={showNonBankNotice}
      simpananPokok={{
        id: pokok?.id ?? "",
        balance: pokok?.balance ?? 25000,
        status: pokok?.status ?? "TERCATAT",
      }}
      simpananWajib={{
        id: wajib?.id ?? "",
        balance: wajib?.balance ?? 120000,
        status: wajib?.status ?? "LANCAR",
        autoDebitDay: wajib?.autoDebitDay ?? 12,
      }}
      memberStatus={{
        arrearsMonths: profile?.arrearsMonths ?? 0,
        forceMajeureActive: profile?.forceMajeureActive ?? false,
        adminCardFeePaid: profile?.adminCardFeePaid ?? true,
      }}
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
      myClaims={claims.map((c) => ({
        id: c.id,
        claimType: c.claimType,
        documentType: c.documentType,
        documentRef: c.documentRef,
        proposedRelief: c.proposedRelief,
        status: c.status,
        reviewNotes: c.reviewNotes,
        createdAt: c.createdAt.toISOString(),
      }))}
    />
  );
}
