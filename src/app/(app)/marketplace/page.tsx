import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { MarketplaceClient } from "@/components/MarketplaceClient";

export const dynamic = "force-dynamic";

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; promo?: string }>;
}) {
  const session = await getSessionUser();
  if (!session) return null;
  const resolvedParams = await searchParams;
  const initialSearch = typeof resolvedParams.q === "string" ? resolvedParams.q : "";
  const initialPromoOnly =
    resolvedParams.promo === "1" || resolvedParams.promo === "true";

  const [products, units, myOrders] = await Promise.all([
    prisma.product.findMany({
      include: {
        producer: { select: { fullName: true } },
        regionalUnit: { select: { name: true, province: true } },
      },
      orderBy: [{ isPromo: "desc" }, { soldCount: "desc" }],
    }),
    prisma.regionalUnit.findMany({ orderBy: { isHeadquarters: "desc" } }),
    prisma.order.findMany({
      where: { buyerId: session.user.id },
      include: {
        items: { include: { product: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  return (
    <MarketplaceClient
      currentUserId={session.user.id}
      initialSearch={initialSearch}
      initialPromoOnly={initialPromoOnly}
      units={units.map((u) => ({ id: u.id, name: u.name, province: u.province }))}
      products={products.map((p) => ({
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
        qcStatus: p.qcStatus,
        revenueModel: p.revenueModel,
        producerId: p.producerId,
        producerName: p.producer.fullName,
        regionalUnitId: p.regionalUnitId,
        regionalUnitName: p.regionalUnit.name,
        imageUrl: p.imageUrl,
        discountPercent: p.discountPercent,
        isPromo: p.isPromo,
        rating: p.rating,
        soldCount: p.soldCount,
      }))}
      myOrders={myOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        totalAmount: o.totalAmount,
        currentStage: o.currentStage,
        shipmentStatus: o.shipmentStatus,
        waybillNumber: o.waybillNumber,
        createdAt: o.createdAt.toISOString(),
        itemSummary: o.items.map((i) => `${i.product.name} (×${i.quantity})`).join(", "),
      }))}
    />
  );
}
