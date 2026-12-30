import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { STAKEHOLDER_GROUPS, StakeholderGroupKey } from "@/lib/domain";
import { ProfilClient } from "@/components/ProfilClient";

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const session = await getSessionUser();
  if (!session || !session.user.memberProfile) return null;

  const [units, privacyRequests] = await Promise.all([
    prisma.regionalUnit.findMany({ orderBy: { isHeadquarters: "desc" } }),
    prisma.privacyRequest.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const profile = session.user.memberProfile;
  const groupKey = profile.stakeholderGroup as StakeholderGroupKey;
  const groupInfo = STAKEHOLDER_GROUPS[groupKey] ?? STAKEHOLDER_GROUPS.PENGOLAH_UMKM;

  return (
    <ProfilClient
      member={{
        fullName: session.user.fullName,
        email: session.user.email,
        phone: session.user.phone,
        memberNumber: profile.memberNumber,
        status: profile.status,
        tierLevel: profile.tierLevel,
        qrOpaqueToken: profile.qrOpaqueToken,
        cardValidUntil: profile.cardValidUntil.toISOString(),
        forceMajeureActive: profile.forceMajeureActive,
        joinedAt: profile.joinedAt.toISOString(),
        stakeholderLabel: groupInfo.label,
        stakeholderDescription: groupInfo.description,
        regionalUnitName: profile.regionalUnit.name,
        nikMasked: profile.nikMasked,
        npwpMasked: profile.npwpMasked ?? "-",
        bankName: profile.bankName,
        bankAccountMasked: profile.bankAccountMasked,
        pdpConsentAt: profile.pdpConsentAt?.toISOString() ?? null,
        pdpMarketingOptIn: profile.pdpMarketingOptIn,
      }}
      units={units.map((u) => ({
        id: u.id,
        code: u.code,
        name: u.name,
        province: u.province,
        city: u.city,
        address: u.address,
        isHeadquarters: u.isHeadquarters,
      }))}
      privacyRequests={privacyRequests.map((r) => ({
        id: r.id,
        requestType: r.requestType,
        details: r.details,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
      }))}
    />
  );
}
