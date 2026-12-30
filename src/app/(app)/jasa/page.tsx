import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { STAKEHOLDER_GROUPS, StakeholderGroupKey } from "@/lib/domain";
import { JasaClient } from "@/components/JasaClient";

export const dynamic = "force-dynamic";

export default async function JasaPage() {
  const session = await getSessionUser();
  if (!session) return null;

  const [services, myServiceOrders] = await Promise.all([
    prisma.memberService.findMany({
      include: {
        provider: {
          select: {
            fullName: true,
            memberProfile: { select: { stakeholderGroup: true } },
          },
        },
        regionalUnit: { select: { name: true, city: true, level: true } },
      },
      orderBy: [{ verificationStatus: "asc" }, { createdAt: "asc" }],
    }),
    prisma.serviceOrder.findMany({
      where: { buyerId: session.user.id },
      include: {
        service: { select: { title: true, category: true, storeTier: true } },
        provider: { select: { fullName: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <JasaClient
      currentUserId={session.user.id}
      services={services.map((s) => {
        const gKey = (s.provider.memberProfile?.stakeholderGroup || "DISTRIBUTOR_JASA") as StakeholderGroupKey;
        const gInfo = STAKEHOLDER_GROUPS[gKey] ?? STAKEHOLDER_GROUPS.DISTRIBUTOR_JASA;
        return {
          id: s.id,
          code: s.code,
          title: s.title,
          category: s.category,
          description: s.description,
          price: s.price,
          priceLabel: s.priceLabel,
          storeTier: s.storeTier,
          commissionRate: s.commissionRate,
          providerId: s.providerId,
          providerName: s.provider.fullName,
          providerGroupCode: gInfo.code,
          regionalUnitName: s.regionalUnit.name,
          licenseType: s.licenseType,
          licenseNumber: s.licenseNumber,
          isPpiuVerified: s.isPpiuVerified,
          verificationStatus: s.verificationStatus,
          verificationNote: s.verificationNote,
        };
      })}
      myServiceOrders={myServiceOrders.map((o) => ({
        id: o.id,
        orderCode: o.orderCode,
        serviceTitle: o.service.title,
        serviceCategory: o.service.category,
        storeTier: o.service.storeTier,
        providerName: o.provider.fullName,
        amount: o.amount,
        commissionAmount: o.commissionAmount,
        isInquiryOnly: o.isInquiryOnly,
        status: o.status,
        notes: o.notes,
        createdAt: o.createdAt.toISOString(),
      }))}
    />
  );
}
