import React from "react";
import { getSessionUser } from "@/lib/auth";
import { STAKEHOLDER_GROUPS, StakeholderGroupKey } from "@/lib/domain";
import { KartuClient } from "@/components/KartuClient";

export const dynamic = "force-dynamic";

export default async function KartuPage() {
  const session = await getSessionUser();
  if (!session || !session.user.memberProfile) return null;

  const profile = session.user.memberProfile;
  const gKey = profile.stakeholderGroup as StakeholderGroupKey;
  const gInfo = STAKEHOLDER_GROUPS[gKey] ?? STAKEHOLDER_GROUPS.PENGOLAH_UMKM;

  return (
    <KartuClient
      member={{
        fullName: session.user.fullName,
        memberNumber: profile.memberNumber,
        joinedAt: profile.joinedAt.toISOString(),
        stakeholderLabel: gInfo.label,
        regionalUnitName: profile.regionalUnit.name,
        status: profile.status,
        tierLevel: profile.tierLevel,
        qrOpaqueToken: profile.qrOpaqueToken,
        cardValidUntil: profile.cardValidUntil.toISOString(),
        forceMajeureActive: profile.forceMajeureActive,
        collateralPlacementAmount: profile.collateralPlacementAmount,
      }}
    />
  );
}
