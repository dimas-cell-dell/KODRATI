import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getDemoOverlay } from "@/lib/demo-overlay";
import { SHU_BASELINE_EXAMPLE } from "@/lib/domain";
import { ShuClient } from "@/components/ShuClient";

export const dynamic = "force-dynamic";

export default async function ShuPage() {
  const session = await getSessionUser();
  if (!session) return null;

  const [accounts, dbOrders, overlay] = await Promise.all([
    prisma.savingsAccount.findMany({
      where: { userId: session.user.id, capitalBucket: "MODAL_SENDIRI" },
    }),
    prisma.order.findMany({
      where: { buyerId: session.user.id },
      select: { orderNumber: true },
    }),
    getDemoOverlay(session.user.id),
  ]);

  const dbCodes = new Set(dbOrders.map((o) => o.orderNumber));
  const extraVolume = overlay.orders
    .filter((o) => !dbCodes.has(o.code))
    .reduce((sum, o) => sum + (o.subtotal || 0), 0);

  const memberModalSendiri =
    accounts.reduce((sum, a) => sum + a.balance, 0) ||
    SHU_BASELINE_EXAMPLE.defaultMemberModalSendiri;
  const memberTransactionVolume =
    (session.user.memberProfile?.annualTransactionVolume ??
      SHU_BASELINE_EXAMPLE.defaultMemberTransactionVolume) + extraVolume;

  return (
    <ShuClient
      memberName={session.user.fullName}
      memberModalSendiri={memberModalSendiri}
      initialTransactionVolume={memberTransactionVolume}
    />
  );
}
