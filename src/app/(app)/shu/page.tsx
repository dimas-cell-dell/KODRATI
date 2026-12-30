import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { SHU_BASELINE_EXAMPLE } from "@/lib/domain";
import { ShuClient } from "@/components/ShuClient";

export const dynamic = "force-dynamic";

export default async function ShuPage() {
  const session = await getSessionUser();
  if (!session) return null;

  const accounts = await prisma.savingsAccount.findMany({
    where: { userId: session.user.id, capitalBucket: "MODAL_SENDIRI" },
  });

  const memberModalSendiri =
    accounts.reduce((sum, a) => sum + a.balance, 0) ||
    SHU_BASELINE_EXAMPLE.defaultMemberModalSendiri;
  const memberTransactionVolume =
    session.user.memberProfile?.annualTransactionVolume ??
    SHU_BASELINE_EXAMPLE.defaultMemberTransactionVolume;

  return (
    <ShuClient
      memberName={session.user.fullName}
      memberModalSendiri={memberModalSendiri}
      initialTransactionVolume={memberTransactionVolume}
    />
  );
}
