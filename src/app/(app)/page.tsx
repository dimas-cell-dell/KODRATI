import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getDemoOverlay } from "@/lib/demo-overlay";
import {
  calculateSHUEstimate,
  SHU_BASELINE_EXAMPLE,
  STAKEHOLDER_GROUPS,
  StakeholderGroupKey,
} from "@/lib/domain";
import { HomeDashboardClient } from "@/components/HomeDashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSessionUser();
  if (!session) {
    return (
      <div className="kodrati-card p-8 text-center">
        <p className="text-sm font-bold text-slate-900">Data belum diinisialisasi.</p>
      </div>
    );
  }

  const [accounts, storeOrders, serviceOrders, agendas, featuredProject, overlay] = await Promise.all([
    prisma.savingsAccount.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.order.findMany({
      where: { buyerId: session.user.id },
      include: { items: { include: { product: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.serviceOrder.findMany({
      where: { buyerId: session.user.id },
      include: { service: { select: { title: true, storeTier: true } } },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.programEvent.findMany({
      orderBy: { eventDate: "asc" },
      take: 4,
    }),
    prisma.crowdfundingProject.findFirst({
      where: { slug: "panel-surya-desa" },
    }),
    getDemoOverlay(session.user.id),
  ]);

  const simpananPokok = accounts.find((a) => a.accountType === "SIMPANAN_POKOK")?.balance ?? 25000;
  const simpananWajib = accounts.find((a) => a.accountType === "SIMPANAN_WAJIB")?.balance ?? 120000;
  const totalSimpanan = simpananPokok + simpananWajib;

  const profile = session.user.memberProfile;
  const groupKey = (profile?.stakeholderGroup || "PENGOLAH_UMKM") as StakeholderGroupKey;
  const groupInfo = STAKEHOLDER_GROUPS[groupKey] ?? STAKEHOLDER_GROUPS.PENGOLAH_UMKM;
  const firstName = session.user.fullName.split(" ")[0] || session.user.fullName;

  // Deduplicate serverless overlay orders that aren't in this Lambda's /tmp DB yet
  const dbOrderCodes = new Set([
    ...storeOrders.map((o) => o.orderNumber),
    ...serviceOrders.map((s) => s.orderCode),
  ]);
  const extraOverlayOrders = overlay.orders.filter((o) => !dbOrderCodes.has(o.code));
  const extraVolume = extraOverlayOrders.reduce((sum, o) => sum + (o.subtotal || 0), 0);

  const annualVolume =
    (profile?.annualTransactionVolume ?? SHU_BASELINE_EXAMPLE.defaultMemberTransactionVolume) +
    extraVolume;

  const shuCalc = calculateSHUEstimate({
    memberModalSendiri: totalSimpanan,
    totalKoperasiModalSendiri: SHU_BASELINE_EXAMPLE.totalKoperasiModalSendiri,
    memberTransactionVolume: annualVolume,
    totalKoperasiTransactionVolume: SHU_BASELINE_EXAMPLE.totalKoperasiTransactionVolume,
    shuNetPool: SHU_BASELINE_EXAMPLE.shuNetPool,
  });

  const combinedOrders = [
    ...extraOverlayOrders.map((o) => ({
      id: o.id,
      code: o.code,
      kind: o.kind,
      title: o.title,
      compactMeta: o.compactMeta,
      amount: o.amount,
      statusLabel: o.statusLabel,
      storeTier: o.storeTier,
      createdAt: o.createdAt,
    })),
    ...storeOrders.map((o) => {
      const totalQty = o.items.reduce((acc, i) => acc + i.quantity, 0);
      return {
        id: o.id,
        code: o.orderNumber,
        kind: "TOKO" as const,
        title: o.items.map((i) => `${i.product.name} (×${i.quantity})`).join(", "),
        compactMeta: `${totalQty} barang, Toko ${o.storeTier.charAt(0) + o.storeTier.slice(1).toLowerCase()}`,
        amount: o.totalAmount,
        statusLabel: o.currentStage === "PO" ? "Pesanan" : o.currentStage.replaceAll("_", " "),
        storeTier: o.storeTier,
        createdAt: o.createdAt.toISOString(),
      };
    }),
    ...serviceOrders.map((s) => ({
      id: s.id,
      code: s.orderCode,
      kind: "JASA" as const,
      title: s.service.title,
      compactMeta: s.service.title,
      amount: s.amount,
      statusLabel: s.isInquiryOnly ? "Minta Info" : s.status.replaceAll("_", " "),
      storeTier: s.service.storeTier,
      createdAt: s.createdAt.toISOString(),
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <HomeDashboardClient
      member={{
        firstName,
        fullName: session.user.fullName,
        memberNumber: profile?.memberNumber ?? "KK-2027-000001",
        joinedAt: (profile?.joinedAt ?? new Date()).toISOString(),
        stakeholderLabel: groupInfo.label,
        regionalUnitName: profile?.regionalUnit?.name ?? "Cabang Kota Jakarta Selatan",
        status: profile?.status ?? "ACTIVE",
        tierLevel: profile?.tierLevel ?? "CLASSIC",
        qrOpaqueToken: profile?.qrOpaqueToken ?? "KDRQ-9f4a2c8e1b7d40a1e63f8c29b50d7e12",
        cardValidUntil: (profile?.cardValidUntil ?? new Date("2028-12-31")).toISOString(),
        arrearsMonths: profile?.arrearsMonths ?? 0,
        forceMajeureActive: profile?.forceMajeureActive ?? false,
        annualTransactionVolume: annualVolume,
      }}
      summary={{
        simpananPokok,
        simpananWajib,
        totalSimpanan,
        estimatedShu: shuCalc.totalEstimatedSHU,
        shuJasaUsaha: shuCalc.memberJasaUsaha,
        shuJasaModal: shuCalc.memberJasaModal,
      }}
      myOrders={combinedOrders}
      agendas={agendas.map((a) => ({
        id: a.id,
        title: a.title,
        category: a.category,
        dateLabel: a.dateLabel,
        location: a.location,
        imageUrl: a.imageUrl,
      }))}
      featuredProject={
        featuredProject
          ? {
              id: featuredProject.id,
              title: featuredProject.title,
              targetAmount: featuredProject.targetAmount,
              collectedAmount: featuredProject.collectedAmount,
            }
          : null
      }
    />
  );
}
