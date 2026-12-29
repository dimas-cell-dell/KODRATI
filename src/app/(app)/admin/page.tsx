import React from "react";
import { prisma } from "@/lib/prisma";
import { canAccessPortal, getSessionUser } from "@/lib/auth";
import { AdminPortalClient } from "@/components/AdminPortalClient";
import { PortalAccessGate } from "@/components/PortalAccessGate";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSessionUser();
  if (!session) return null;

  if (!canAccessPortal(session.roleCodes, "admin")) {
    return (
      <PortalAccessGate
        portalName="Portal Admin, Pengurus & 8 Direktorat"
        requiredRole="Pengurus Pusat / Kepala Direktorat / Unit Daerah"
        demoEmail="engeline.kawilarang@kodrati.id"
        demoLabel="Masuk Demo sebagai Engeline Kawilarang (Ketua Pengurus Pusat)"
        targetPortal="admin"
        targetHref="/admin"
      />
    );
  }

  const [orders, capitalInstruments, units, members, openFindings] = await Promise.all([
    prisma.order.findMany({
      include: {
        regionalUnit: { select: { name: true, code: true } },
        stageControls: {
          include: { actor: { select: { fullName: true } } },
          orderBy: { completedAt: "asc" },
        },
        items: { include: { product: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.capitalInstrument.findMany({ orderBy: { instrumentType: "asc" } }),
    prisma.regionalUnit.findMany({
      include: { _count: { select: { members: true, products: true, orders: true } } },
      orderBy: { isHeadquarters: "desc" },
    }),
    prisma.memberProfile.findMany({ select: { stakeholderGroup: true, status: true } }),
    prisma.auditFinding.count({ where: { status: { not: "SELESAI" } } }),
  ]);

  const now = Date.now();
  let aging0to30 = 0;
  let aging31to60 = 0;
  let agingOver60 = 0;

  for (const o of orders) {
    if (o.paymentStatus !== "LUNAS") {
      const daysOver = Math.floor((now - o.dueDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysOver <= 30) aging0to30 += o.totalAmount;
      else if (daysOver <= 60) aging31to60 += o.totalAmount;
      else agingOver60 += o.totalAmount;
    }
  }

  const tradingRevenue = orders
    .filter((o) => o.revenueModel === "TRADING_MARGIN")
    .reduce((s, o) => s + o.subtotal, 0);
  const tradingMargin = orders
    .filter((o) => o.revenueModel === "TRADING_MARGIN")
    .reduce((s, o) => s + o.marginAmount, 0);
  const commissionRevenue = orders
    .filter((o) => o.revenueModel === "MARKETING_COMMISSION")
    .reduce((s, o) => s + o.subtotal, 0);
  const commissionMargin = orders
    .filter((o) => o.revenueModel === "MARKETING_COMMISSION")
    .reduce((s, o) => s + o.marginAmount, 0);

  const stakeholderCountsMap: Record<string, number> = {
    PRODUSEN: 0,
    PEMASOK_PEDAGANG: 0,
    DISTRIBUTOR_JASA: 0,
    PENGOLAH_UMKM: 0,
    PENGEMBANGAN_USAHA: 0,
  };
  for (const m of members) {
    if (m.stakeholderGroup in stakeholderCountsMap) {
      stakeholderCountsMap[m.stakeholderGroup] += 1;
    }
  }

  return (
    <AdminPortalClient
      actorName={session.user.fullName}
      stakeholderCounts={stakeholderCountsMap}
      kpis={{
        activeMembers: members.filter((m) => m.status === "ACTIVE").length,
        tradingRevenue,
        tradingMargin,
        commissionRevenue,
        commissionMargin,
        otifRate: 96.4,
        returnRate: 0.8,
        aging0to30,
        aging31to60,
        agingOver60,
        openFindings,
      }}
      orders={orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        buyerLabel: o.buyerLabel,
        channel: o.channel,
        revenueModel: o.revenueModel,
        regionalUnitName: o.regionalUnit.name,
        subtotal: o.subtotal,
        hppTotal: o.hppTotal,
        distributionCost: o.distributionCost,
        marginAmount: o.marginAmount,
        totalAmount: o.totalAmount,
        currentStage: o.currentStage,
        paymentStatus: o.paymentStatus,
        waybillNumber: o.waybillNumber,
        shipmentStatus: o.shipmentStatus,
        podReceiverName: o.podReceiverName,
        podSignatureCode: o.podSignatureCode,
        podPhotoUrl: o.podPhotoUrl,
        dueDate: o.dueDate.toISOString(),
        totalItemQty: o.items.reduce((sum, i) => sum + i.quantity, 0),
        itemSummary: o.items.map((i) => `${i.product.name} (×${i.quantity})`).join(", "),
        stageLogs: o.stageControls.map((sc) => ({
          id: sc.id,
          stage: sc.stage,
          actorName: sc.actor.fullName,
          actorRole: sc.actorRole,
          notes: sc.notes,
          qcPassedQty: sc.qcPassedQty,
          qcRejectedQty: sc.qcRejectedQty,
          evidenceType: sc.evidenceType,
          evidenceRef: sc.evidenceRef,
          evidencePhotoUrl: sc.evidencePhotoUrl,
          evidencePhotoName: sc.evidencePhotoName,
          completedAt: sc.completedAt.toISOString(),
        })),
      }))}
      capitalInstruments={capitalInstruments.map((c) => ({
        id: c.id,
        instrumentType: c.instrumentType,
        name: c.name,
        counterparty: c.counterparty,
        amount: c.amount,
        schemeDetail: c.schemeDetail,
        maturityDate: c.maturityDate?.toISOString() ?? null,
        status: c.status,
      }))}
      units={units.map((u) => ({
        id: u.id,
        code: u.code,
        name: u.name,
        province: u.province,
        membersCount: u._count.members,
        productsCount: u._count.products,
        ordersCount: u._count.orders,
      }))}
    />
  );
}
