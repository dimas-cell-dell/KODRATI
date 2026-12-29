import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { TransaksiClient } from "@/components/TransaksiClient";

export const dynamic = "force-dynamic";

export default async function TransaksiPage() {
  const session = await getSessionUser();
  if (!session) return null;

  const txs = await prisma.savingsTransaction.findMany({
    where: { userId: session.user.id },
    include: { account: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <TransaksiClient
      memberName={session.user.fullName}
      memberNumber={session.user.memberProfile?.memberNumber ?? "KK-2026-000123"}
      transactions={txs.map((t) => ({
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
    />
  );
}
