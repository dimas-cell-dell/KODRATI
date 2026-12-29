import React from "react";
import { prisma } from "@/lib/prisma";
import { canAccessPortal, getSessionUser } from "@/lib/auth";
import { LogisticsPortalClient } from "@/components/LogisticsPortalClient";
import { PortalAccessGate } from "@/components/PortalAccessGate";

export const dynamic = "force-dynamic";

export default async function LogistikPage() {
  const session = await getSessionUser();
  if (!session) return null;

  if (!canAccessPortal(session.roleCodes, "logistik")) {
    return (
      <PortalAccessGate
        portalName="Portal Mitra Logistik & Distributor (Kelompok C)"
        requiredRole="Mitra Logistik (Kelompok C) / Pengurus Pusat"
        demoEmail="logistik.nusantara@kodrati.id"
        demoLabel="Masuk Demo sebagai Budi Santoso (Mitra Logistik Nusantara)"
        targetPortal="logistik"
        targetHref="/logistik"
      />
    );
  }

  const orders = await prisma.order.findMany({
    include: {
      regionalUnit: { select: { name: true } },
      items: { include: { product: { select: { name: true, unit: true } } } },
      stageControls: {
        include: { actor: { select: { fullName: true } } },
        orderBy: { completedAt: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <LogisticsPortalClient
      partnerName={session.user.fullName}
      shipments={orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        waybillNumber: o.waybillNumber || `SJ-${o.orderNumber}`,
        buyerLabel: o.buyerLabel,
        shippingAddress: o.shippingAddress,
        regionalUnitName: o.regionalUnit.name,
        currentStage: o.currentStage,
        shipmentStatus: o.shipmentStatus,
        podReceiverName: o.podReceiverName,
        podNotes: o.podNotes,
        podDeliveredAt: o.podDeliveredAt?.toISOString() ?? null,
        podSignatureCode: o.podSignatureCode,
        podPhotoUrl: o.podPhotoUrl,
        podPhotoName: o.podPhotoName,
        totalAmount: o.totalAmount,
        items: o.items.map((i) => ({
          name: i.product.name,
          unit: i.product.unit,
          quantity: i.quantity,
        })),
        stageLogs: o.stageControls.map((sc) => ({
          id: sc.id,
          stage: sc.stage,
          actorName: sc.actor.fullName,
          actorRole: sc.actorRole,
          notes: sc.notes,
          evidenceType: sc.evidenceType,
          evidenceRef: sc.evidenceRef,
          evidencePhotoUrl: sc.evidencePhotoUrl,
          evidencePhotoName: sc.evidencePhotoName,
          completedAt: sc.completedAt.toISOString(),
        })),
      }))}
    />
  );
}
