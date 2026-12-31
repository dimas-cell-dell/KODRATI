import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getDemoOverlay } from "@/lib/demo-overlay";
import { STAKEHOLDER_GROUPS, StakeholderGroupKey } from "@/lib/domain";
import { MarketplaceClient } from "@/components/MarketplaceClient";

export const dynamic = "force-dynamic";

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tab?: string; tier?: string }>;
}) {
  const session = await getSessionUser();
  if (!session) return null;
  const resolved = await searchParams;
  const initialSearch = typeof resolved.q === "string" ? resolved.q : "";
  const initialTab =
    resolved.tab === "titip" || resolved.tab === "pesanan" ? resolved.tab : "belanja";
  const initialTier =
    resolved.tier === "PROVINSI" || resolved.tier === "NASIONAL" ? resolved.tier : "KOTA";

  const [products, myOrders, overlay] = await Promise.all([
    prisma.product.findMany({
      include: {
        producer: {
          select: {
            fullName: true,
            memberProfile: { select: { stakeholderGroup: true } },
          },
        },
        regionalUnit: { select: { name: true, city: true, level: true } },
      },
      orderBy: [{ soldCount: "desc" }, { createdAt: "desc" }],
    }),
    prisma.order.findMany({
      where: { buyerId: session.user.id },
      include: {
        items: { include: { product: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    getDemoOverlay(session.user.id),
  ]);

  const dbOrderCodes = new Set(myOrders.map((o) => o.orderNumber));
  const extraStoreOrders = overlay.orders
    .filter((o) => o.kind === "TOKO" && !dbOrderCodes.has(o.code))
    .map((o) => ({
      id: o.id,
      orderNumber: o.code,
      storeTier: o.storeTier,
      cooperationScheme: "TITIP_JUAL",
      totalAmount: o.amount,
      currentStage: "PO",
      shipmentStatus: "MENUNGGU_JEMPUT",
      waybillNumber: null,
      createdAt: o.createdAt,
      itemSummary: o.title,
    }));

  return (
    <MarketplaceClient
      currentUserId={session.user.id}
      initialSearch={initialSearch}
      initialTab={initialTab}
      initialTier={initialTier}
      products={products.map((p) => {
        const gKey = (p.producer.memberProfile?.stakeholderGroup || "PENGOLAH_UMKM") as StakeholderGroupKey;
        const gInfo = STAKEHOLDER_GROUPS[gKey] ?? STAKEHOLDER_GROUPS.PENGOLAH_UMKM;
        return {
          id: p.id,
          sku: p.sku,
          name: p.name,
          category: p.category,
          description: p.description,
          unit: p.unit,
          retailPrice: p.retailPrice,
          wholesalePrice: p.wholesalePrice,
          minWholesaleQty: p.minWholesaleQty,
          stock: p.stock,
          storeTier: p.storeTier,
          curationStatus: p.curationStatus,
          curationFeedback: p.curationFeedback,
          cooperationScheme: p.cooperationScheme,
          isMemberProduct: p.isMemberProduct,
          originCityLabel: p.originCityLabel,
          producerId: p.producerId,
          producerName: p.producer.fullName,
          producerGroupCode: gInfo.code,
          regionalUnitName: p.regionalUnit.name,
          imageUrl: p.imageUrl,
          discountPercent: p.discountPercent,
          rating: p.rating,
          soldCount: p.soldCount,
        };
      })}
      myOrders={[
        ...extraStoreOrders,
        ...myOrders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          storeTier: o.storeTier,
          cooperationScheme: o.cooperationScheme,
          totalAmount: o.totalAmount,
          currentStage: o.currentStage,
          shipmentStatus: o.shipmentStatus,
          waybillNumber: o.waybillNumber,
          createdAt: o.createdAt.toISOString(),
          itemSummary: o.items.map((i) => `${i.product.name} (×${i.quantity})`).join(", "),
        })),
      ]}
    />
  );
}
