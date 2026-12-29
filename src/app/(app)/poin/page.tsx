import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { PoinClient } from "@/components/PoinClient";

export const dynamic = "force-dynamic";

export default async function PoinPage() {
  const session = await getSessionUser();
  if (!session || !session.user.memberProfile) return null;

  const pointTxs = await prisma.savingsTransaction.findMany({
    where: {
      userId: session.user.id,
      pointsDelta: { not: 0 },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <PoinClient
      pointsBalance={session.user.memberProfile.pointsBalance}
      koinMerahPutih={session.user.memberProfile.koinMerahPutih}
      tierLevel={session.user.memberProfile.tierLevel}
      history={pointTxs.map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        pointsDelta: t.pointsDelta,
        referenceCode: t.referenceCode,
        createdAt: t.createdAt.toISOString(),
      }))}
    />
  );
}
