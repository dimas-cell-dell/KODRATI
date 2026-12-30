import React from "react";
import { prisma } from "@/lib/prisma";
import { canAccessPortal, getRegionalManagerLevel, getSessionUser } from "@/lib/auth";
import { AdminPortalClient } from "@/components/AdminPortalClient";
import { PortalAccessGate } from "@/components/PortalAccessGate";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ level?: string; tab?: string }>;
}) {
  const session = await getSessionUser();
  if (!session) return null;
  const resolved = await searchParams;

  if (!canAccessPortal(session.roleCodes, "admin")) {
    return (
      <PortalAccessGate
        portalName="Portal Pengelola Wilayah (Kota • Provinsi • Nasional) & 8 Direktorat"
        requiredRole="Pengelola Kota / Provinsi / Nasional / Pengurus Pusat"
        demoEmail="kota.jaksel@kodrati.id"
        demoLabel="Masuk Demo sebagai Rina Wulandari (Pengelola Kota Jakarta Selatan)"
        targetPortal="admin"
        targetHref="/admin?level=kota"
      />
    );
  }

  const defaultLevel: "kota" | "provinsi" | "nasional" =
    resolved.level === "kota" || resolved.level === "provinsi" || resolved.level === "nasional"
      ? resolved.level
      : getRegionalManagerLevel(session.roleCodes);

  const [
    orders,
    capitalInstruments,
    units,
    members,
    openFindings,
    products,
    services,
    serviceOrders,
    claims,
    founderDecision,
  ] = await Promise.all([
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
    prisma.product.findMany({
      include: { producer: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.memberService.findMany({
      include: { provider: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.serviceOrder.findMany({
      include: {
        service: { select: { title: true, category: true, storeTier: true } },
        buyer: { select: { fullName: true } },
        provider: { select: { fullName: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.forceMajeureClaim.findMany({
      include: {
        user: { select: { fullName: true, memberProfile: { select: { memberNumber: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.founderDecisionState.findUnique({
      where: { id: "singleton-founder-decisions" },
    }),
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

  const activeStoreOrdersCount = {
    kota: orders.filter((o) => o.storeTier === "KOTA" && o.currentStage !== "RECONCILIATION").length,
    provinsi: orders.filter((o) => o.storeTier === "PROVINSI" && o.currentStage !== "RECONCILIATION").length,
    nasional: orders.filter((o) => o.storeTier === "NASIONAL" && o.currentStage !== "RECONCILIATION").length,
  };

  return (
    <AdminPortalClient
      actorName={session.user.fullName}
      actorRoles={session.roleCodes}
      defaultRegionalLevel={defaultLevel}
      initialTab={resolved.level ? "wilayah" : undefined}
      stakeholderCounts={stakeholderCountsMap}
      activeStoreOrdersCount={activeStoreOrdersCount}
      regionalProducts={products.map((p) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        retailPrice: p.retailPrice,
        stock: p.stock,
        storeTier: p.storeTier,
        curationStatus: p.curationStatus,
        curationFeedback: p.curationFeedback,
        cooperationScheme: p.cooperationScheme,
        originCityLabel: p.originCityLabel,
        producerName: p.producer.fullName,
        soldCount: p.soldCount,
      }))}
      regionalServices={services.map((s) => ({
        id: s.id,
        code: s.code,
        title: s.title,
        category: s.category,
        priceLabel: s.priceLabel,
        storeTier: s.storeTier,
        providerName: s.provider.fullName,
        licenseType: s.licenseType,
        licenseNumber: s.licenseNumber,
        isPpiuVerified: s.isPpiuVerified,
        verificationStatus: s.verificationStatus,
      }))}
      regionalServiceOrders={serviceOrders.map((so) => ({
        id: so.id,
        orderCode: so.orderCode,
        serviceTitle: so.service.title,
        serviceCategory: so.service.category,
        storeTier: so.service.storeTier,
        buyerName: so.buyer.fullName,
        providerName: so.provider.fullName,
        amount: so.amount,
        isInquiryOnly: so.isInquiryOnly,
        status: so.status,
        createdAt: so.createdAt.toISOString(),
      }))}
      forceMajeureClaims={claims.map((c) => ({
        id: c.id,
        memberName: c.user.fullName,
        memberNumber: c.user.memberProfile?.memberNumber ?? "-",
        claimType: c.claimType,
        documentType: c.documentType,
        documentRef: c.documentRef,
        description: c.description,
        proposedRelief: c.proposedRelief,
        status: c.status,
        createdAt: c.createdAt.toISOString(),
      }))}
      founderDecision={{
        financingOption: founderDecision?.financingOption ?? "BELUM_DIPUTUSKAN",
        duesAgreed: founderDecision?.duesAgreed ?? false,
        adminFeePurpose: founderDecision?.adminFeePurpose ?? "BELUM_DIPUTUSKAN",
        regionalModel: founderDecision?.regionalModel ?? "BELUM_DIPUTUSKAN",
        pilotCity: founderDecision?.pilotCity ?? "Jakarta Selatan",
        arrearsRuleOption: founderDecision?.arrearsRuleOption ?? "BELUM_DIPUTUSKAN",
        arrearsCustomNote: founderDecision?.arrearsCustomNote ?? "",
        meetingDate: founderDecision?.meetingDate ?? "Desember 2026",
        meetingPlace: founderDecision?.meetingPlace ?? "Kantor Pusat KODRATI Jakarta Selatan",
        chairperson: founderDecision?.chairperson ?? "Engeline Kawilarang",
      }}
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
