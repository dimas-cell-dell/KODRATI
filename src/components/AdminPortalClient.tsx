"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Building2,
  Users,
  TrendingUp,
  Truck,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  SlidersHorizontal,
  ArrowRight,
  Loader2,
  AlertCircle,
  PieChart,
  Camera,
  FileCheck2,
  X,
  Circle,
} from "lucide-react";
import {
  calculateMarginSensitivity,
  DIRECTORATES,
  ORDER_STAGES,
  OrderStageKey,
  STAGE_EVIDENCE_CONFIG,
  validateStageEvidence,
} from "@/lib/domain";
import { formatDateID, formatRupiah } from "@/lib/format";
import { useToast } from "./ToastProvider";
import { SpotlightBorder } from "./spatial/SpotlightBorder";
import { AnimatedNumber } from "./spatial/AnimatedNumber";
import { useSpatialCapabilities } from "./spatial/useSpatialCapabilities";
import { useDrawerDepth } from "./spatial/useDrawerDepth";
import { PortalOverlay } from "./spatial/PortalOverlay";
import {
  EvidencePhotoField,
  EvidencePhotoPreviewModal,
  EvidencePreviewItem,
} from "./EvidencePhotoField";
import { ExtrudedBar3DChart, ExtrudedBarDatum } from "./charts3d/ExtrudedBar3DChart";
import { ExtrudedDonut3DChart, DonutSlice3D } from "./charts3d/ExtrudedDonut3DChart";
import { Waterfall3DChart, WaterfallStep3D } from "./charts3d/Waterfall3DChart";
import {
  ForceMajeureClaimRow,
  FounderDecisionRow,
  RegionalManagementPanel,
  RegionalProductRow,
  RegionalServiceOrderRow,
  RegionalServiceRow,
} from "./RegionalManagementPanel";

interface AdminPortalProps {
  actorName: string;
  actorRoles: string[];
  defaultRegionalLevel: "kota" | "provinsi" | "nasional";
  initialTab?: "wilayah" | "tatakelola" | "kpi" | "workflow" | "modal" | "simulator" | "direktorat";
  stakeholderCounts?: Record<string, number>;
  activeStoreOrdersCount: { kota: number; provinsi: number; nasional: number };
  regionalProducts: RegionalProductRow[];
  regionalServices: RegionalServiceRow[];
  regionalServiceOrders: RegionalServiceOrderRow[];
  forceMajeureClaims: ForceMajeureClaimRow[];
  founderDecision: FounderDecisionRow;
  kpis: {
    activeMembers: number;
    tradingRevenue: number;
    tradingMargin: number;
    commissionRevenue: number;
    commissionMargin: number;
    otifRate: number;
    returnRate: number;
    aging0to30: number;
    aging31to60: number;
    agingOver60: number;
    openFindings: number;
  };
  orders: {
    id: string;
    orderNumber: string;
    buyerLabel: string;
    channel: string;
    revenueModel: string;
    regionalUnitName: string;
    subtotal: number;
    hppTotal: number;
    distributionCost: number;
    marginAmount: number;
    totalAmount: number;
    currentStage: string;
    paymentStatus: string;
    waybillNumber: string | null;
    shipmentStatus: string;
    podReceiverName: string | null;
    podSignatureCode: string | null;
    podPhotoUrl: string | null;
    dueDate: string;
    totalItemQty: number;
    itemSummary: string;
    stageLogs: {
      id: string;
      stage: string;
      actorName: string;
      actorRole: string;
      notes: string;
      qcPassedQty: number | null;
      qcRejectedQty: number | null;
      evidenceType: string | null;
      evidenceRef: string | null;
      evidencePhotoUrl: string | null;
      evidencePhotoName: string | null;
      completedAt: string;
    }[];
  }[];
  capitalInstruments: {
    id: string;
    instrumentType: string;
    name: string;
    counterparty: string;
    amount: number;
    schemeDetail: string;
    maturityDate: string | null;
    status: string;
  }[];
  units: {
    id: string;
    code: string;
    name: string;
    province: string;
    membersCount: number;
    productsCount: number;
    ordersCount: number;
  }[];
}

const NEXT_STAGE_MAP: Record<string, OrderStageKey | null> = {
  PO: "QC_RECEIPT",
  QC_RECEIPT: "SHIPMENT_POD",
  SHIPMENT_POD: "INVOICE_AGING",
  INVOICE_AGING: "RECONCILIATION",
  RECONCILIATION: null,
};

export function AdminPortalClient({
  actorName,
  actorRoles,
  defaultRegionalLevel,
  initialTab,
  stakeholderCounts,
  activeStoreOrdersCount,
  regionalProducts,
  regionalServices,
  regionalServiceOrders,
  forceMajeureClaims,
  founderDecision,
  kpis,
  orders,
  capitalInstruments,
  units,
}: AdminPortalProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const { reducedMotion } = useSpatialCapabilities();

  const [tab, setTab] = useState<
    "wilayah" | "tatakelola" | "kpi" | "workflow" | "modal" | "simulator" | "direktorat"
  >(initialTab || "wilayah");
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [previewEvidence, setPreviewEvidence] = useState<EvidencePreviewItem | null>(null);

  // Evidence Verification Drawer State (Strict mandatory proof + photo!)
  const [advanceTarget, setAdvanceTarget] = useState<{
    order: AdminPortalProps["orders"][number];
    nextStage: Exclude<OrderStageKey, "PO">;
  } | null>(null);
  const [evidenceRef, setEvidenceRef] = useState("");
  const [evidenceNotes, setEvidenceNotes] = useState("");
  const [evidencePhotoUrl, setEvidencePhotoUrl] = useState("");
  const [evidencePhotoName, setEvidencePhotoName] = useState("");
  const [qcPassedQty, setQcPassedQty] = useState<number>(1);
  const [qcRejectedQty, setQcRejectedQty] = useState<number>(0);
  const [podReceiverName, setPodReceiverName] = useState("");

  useDrawerDepth(Boolean(advanceTarget));

  // Margin Sensitivity Simulator State (defaults aligned with KODRATI Grafik 2: Rp 120 jt)
  const [simModel, setSimModel] = useState<"TRADING_MARGIN" | "MARKETING_COMMISSION">("TRADING_MARGIN");
  const [simRevenue, setSimRevenue] = useState(120_000_000);
  const [simHppDelta, setSimHppDelta] = useState(0);
  const [simLogDelta, setSimLogDelta] = useState(0);

  const simResult = calculateMarginSensitivity({
    revenue: simRevenue,
    baseHpp: Math.round(simRevenue * 0.833333), // 100jt on 120jt base
    baseLogistics: Math.round(simRevenue * 0.066667), // 8jt on 120jt base -> 12jt (10%) net
    hppDeltaPct: simHppDelta,
    logisticsDeltaPct: simLogDelta,
    revenueModel: simModel,
    commissionRate: 0.1,
  });

  const modalSendiri = capitalInstruments
    .filter((c) => c.instrumentType === "MODAL_SENDIRI")
    .reduce((s, c) => s + c.amount, 0);
  const pinjamanMitra = capitalInstruments
    .filter((c) => c.instrumentType === "PINJAMAN_MITRA")
    .reduce((s, c) => s + c.amount, 0);
  const modalPenyertaan = capitalInstruments
    .filter((c) => c.instrumentType === "MODAL_PENYERTAAN")
    .reduce((s, c) => s + c.amount, 0);

  const capital3DData = useMemo<ExtrudedBarDatum[]>(
    () => [
      {
        label: "Modal Sendiri",
        value: Math.round((modalSendiri / 1_000_000) * 10) / 10,
        frontTop: "var(--chart-navy-deep)",
        frontBottom: "var(--chart-navy-bottom)",
        topCap: "var(--chart-navy-cap)",
        sideFace: "var(--chart-navy-side)",
      },
      {
        label: "Pinjaman Mitra",
        value: Math.round((pinjamanMitra / 1_000_000) * 10) / 10,
        frontTop: "var(--chart-teal-top)",
        frontBottom: "var(--chart-teal-bottom)",
        topCap: "var(--chart-teal-cap)",
        sideFace: "var(--chart-teal-side)",
      },
      {
        label: "Modal Penyertaan",
        value: Math.round((modalPenyertaan / 1_000_000) * 10) / 10,
        frontTop: "var(--chart-amber-top)",
        frontBottom: "var(--chart-gold-bottom)",
        topCap: "var(--chart-gold-cap)",
        sideFace: "var(--chart-gold-side)",
      },
    ],
    [modalSendiri, pinjamanMitra, modalPenyertaan]
  );

  // 5 Kelompok Pihak Multi Pihak 3D Donut
  const stakeholderDonutSlices = useMemo<DonutSlice3D[]>(() => {
    const counts = stakeholderCounts ?? {
      PRODUSEN: 2,
      PEMASOK_PEDAGANG: 1,
      DISTRIBUTOR_JASA: 1,
      PENGOLAH_UMKM: 2,
      PENGEMBANGAN_USAHA: 1,
    };
    return [
      {
        id: "PRODUSEN",
        label: "A. Produsen",
        value: Math.max(counts.PRODUSEN ?? 0, 1),
        color: "var(--color-emerald)",
        depthColor: "var(--chart-teal-side)",
      },
      {
        id: "PEMASOK_PEDAGANG",
        label: "B. Pemasok & Pedagang",
        value: Math.max(counts.PEMASOK_PEDAGANG ?? 0, 1),
        color: "var(--color-kodrati-blue)",
        depthColor: "var(--chart-blue-depth)",
      },
      {
        id: "DISTRIBUTOR_JASA",
        label: "C. Distributor & Jasa",
        value: Math.max(counts.DISTRIBUTOR_JASA ?? 0, 1),
        color: "var(--color-kodrati-gold)",
        depthColor: "var(--chart-gold-side)",
      },
      {
        id: "PENGOLAH_UMKM",
        label: "D. Pengolah & UMKM",
        value: Math.max(counts.PENGOLAH_UMKM ?? 0, 1),
        color: "var(--color-kodrati-amber)",
        depthColor: "var(--chart-amber-side)",
      },
      {
        id: "PENGEMBANGAN_USAHA",
        label: "E. Pengembangan Usaha",
        value: Math.max(counts.PENGEMBANGAN_USAHA ?? 0, 1),
        color: "var(--color-kodrati-crimson)",
        depthColor: "var(--chart-rose-side)",
      },
    ];
  }, [stakeholderCounts]);

  // Aging Piutang 3D Donut
  const agingDonutSlices = useMemo<DonutSlice3D[]>(() => {
    const hasReal = kpis.aging0to30 + kpis.aging31to60 + kpis.agingOver60 > 0;
    return [
      {
        id: "aging-0-30",
        label: "0–30 Hari (Lancar)",
        value: hasReal ? kpis.aging0to30 : 12_500_000,
        color: "var(--color-emerald)",
        depthColor: "var(--chart-teal-side)",
      },
      {
        id: "aging-31-60",
        label: "31–60 Hari (Pantau)",
        value: hasReal ? kpis.aging31to60 : 3_200_000,
        color: "var(--color-gold-bright)",
        depthColor: "var(--chart-gold-bottom)",
      },
      {
        id: "aging-60",
        label: "> 60 Hari (Eskalasi)",
        value: hasReal ? kpis.agingOver60 : 0,
        color: "var(--color-kodrati-crimson)",
        depthColor: "var(--chart-crimson-bottom)",
      },
    ];
  }, [kpis.aging0to30, kpis.aging31to60, kpis.agingOver60]);

  // Live 3D Waterfall Steps for Simulator (Grafik 2 KODRATI)
  const waterfallSteps = useMemo<WaterfallStep3D[]>(() => {
    if (simModel === "TRADING_MARGIN") {
      return [
        {
          id: "rev",
          label: "Penjualan / Omzet Batch",
          shortLabel: "Penjualan",
          value: simResult.revenue,
          kind: "start",
          note: "Pendapatan kotor perdagangan B2B/B2C",
        },
        {
          id: "hpp",
          label: "Harga Pokok Komoditas (HPP)",
          shortLabel: "− HPP",
          value: -simResult.adjustedHpp,
          kind: "subtract",
          note: `Sensitivitas HPP ${simHppDelta >= 0 ? `+${simHppDelta}%` : `${simHppDelta}%`}`,
        },
        {
          id: "dist",
          label: "Distribusi, Logistik & QC",
          shortLabel: "− Distribusi/QC",
          value: -simResult.adjustedLogistics,
          kind: "subtract",
          note: `Sensitivitas logistik ${simLogDelta >= 0 ? `+${simLogDelta}%` : `${simLogDelta}%`}`,
        },
        {
          id: "net",
          label: `Kontribusi Bersih (${simResult.marginPercent}%)`,
          shortLabel: "Kontribusi Bersih",
          value: simResult.netContribution,
          kind: "total",
          note: "Margin kontribusi bersih sebelum biaya tetap pusat",
        },
      ];
    }

    const grossCommission = Math.round(simResult.revenue * 0.1);
    return [
      {
        id: "comm",
        label: "Komisi Pemasaran Kotor (10% GMV)",
        shortLabel: "Komisi 10%",
        value: grossCommission,
        kind: "start",
        note: `Dari GMV ${formatRupiah(simResult.revenue)}`,
      },
      {
        id: "qc",
        label: "Biaya Operasional QC & Promosi",
        shortLabel: "− QC/Distribusi",
        value: -Math.round(simResult.adjustedLogistics * 0.5),
        kind: "subtract",
        note: "Biaya layanan platform & verifikasi mutu",
      },
      {
        id: "net-comm",
        label: `Kontribusi Bersih (${simResult.marginPercent}%)`,
        shortLabel: "Kontribusi Bersih",
        value: simResult.netContribution,
        kind: "total",
        note: "Pendapatan bersih model komisi pemasaran digital",
      },
    ];
  }, [simModel, simResult, simHppDelta, simLogDelta]);

  function openAdvanceDrawer(
    order: AdminPortalProps["orders"][number],
    nextStage: Exclude<OrderStageKey, "PO">
  ) {
    setAdvanceTarget({ order, nextStage });
    setEvidenceRef("");
    setEvidenceNotes("");
    setEvidencePhotoUrl("");
    setEvidencePhotoName("");
    setQcPassedQty(Math.max(1, order.totalItemQty));
    setQcRejectedQty(0);
    setPodReceiverName(order.podReceiverName ?? "");
  }

  const advanceExistingPodReady = Boolean(
    advanceTarget &&
      advanceTarget.order.shipmentStatus === "TERKIRIM" &&
      advanceTarget.order.podReceiverName &&
      advanceTarget.order.podPhotoUrl
  );

  const advanceValidation = advanceTarget
    ? validateStageEvidence({
        nextStage: advanceTarget.nextStage,
        evidenceRef,
        notes: evidenceNotes,
        evidencePhotoUrl,
        qcPassedQty: advanceTarget.nextStage === "QC_RECEIPT" ? qcPassedQty : undefined,
        qcRejectedQty: advanceTarget.nextStage === "QC_RECEIPT" ? qcRejectedQty : undefined,
        podReceiverName:
          advanceTarget.nextStage === "INVOICE_AGING" ? podReceiverName : undefined,
        existingPodReady: advanceExistingPodReady,
      })
    : { valid: false, reason: "" };

  async function handleSubmitAdvance(e: React.FormEvent) {
    e.preventDefault();
    if (!advanceTarget) return;
    if (!advanceValidation.valid) {
      pushToast({
        type: "error",
        title: "Bukti & Foto Wajib Dilengkapi",
        description: advanceValidation.reason,
      });
      return;
    }

    const { order, nextStage } = advanceTarget;
    setBusyOrderId(order.id);
    try {
      const res = await fetch("/api/admin/orders/advance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          nextStage,
          evidenceRef: evidenceRef.trim(),
          notes: evidenceNotes.trim(),
          evidencePhotoUrl,
          evidencePhotoName: evidencePhotoName || undefined,
          qcPassedQty: nextStage === "QC_RECEIPT" ? qcPassedQty : undefined,
          qcRejectedQty: nextStage === "QC_RECEIPT" ? qcRejectedQty : undefined,
          podReceiverName:
            nextStage === "INVOICE_AGING" && !advanceExistingPodReady
              ? podReceiverName.trim()
              : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Transisi Ditolak", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title: `Pesanan Lanjut ke Tahap ${nextStage.replaceAll("_", " ")}`,
        description: `Bukti ${evidenceRef.trim()} & foto terverifikasi oleh ${actorName} dan dicatat di Audit Trail SPI.`,
      });
      setAdvanceTarget(null);
      router.refresh();
    } finally {
      setBusyOrderId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Portal Pengelola Wilayah (Kota • Provinsi • Nasional) &amp; 8 Direktorat
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Kurasi produk UMKM 3 tingkat, verifikasi izin jasa anggota, kontrol 5 tahap transaksi, pembukuan 3 instrumen modal, dan 4 Keputusan Rapat Pendiri.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Navigasi Portal Pengelola Wilayah dan 8 Direktorat"
          className="inline-flex flex-wrap gap-1 self-start rounded-2xl border border-slate-200 bg-white p-1 shadow-xs"
        >
          {[
            { id: "wilayah" as const, label: "Pengelola Wilayah (3 Tingkat)" },
            { id: "tatakelola" as const, label: "Tata Kelola & Rapat Pendiri" },
            { id: "kpi" as const, label: "5 KPI Eksekutif" },
            { id: "workflow" as const, label: `5 Tahap Kontrol (${orders.length})` },
            { id: "modal" as const, label: "3 Instrumen Modal" },
            { id: "simulator" as const, label: "Simulator Margin 3D" },
            { id: "direktorat" as const, label: "8 Direktorat & Unit" },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`relative min-h-[38px] whitespace-nowrap rounded-xl px-3.5 text-xs font-bold transition-colors ${
                  active ? "text-white" : "text-slate-600 hover:text-kodrati-navy"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-portal-tab-pill"
                    transition={
                      reducedMotion
                        ? { duration: 0.01 }
                        : { type: "spring", stiffness: 380, damping: 30 }
                    }
                    className="absolute inset-0 rounded-xl bg-kodrati-navy shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 0: PENGELOLA WILAYAH 3 TINGKAT (DEMO 3) */}
      {tab === "wilayah" && (
        <RegionalManagementPanel
          mode="regional"
          defaultLevel={defaultRegionalLevel}
          actorRoles={actorRoles}
          products={regionalProducts}
          services={regionalServices}
          serviceOrders={regionalServiceOrders}
          claims={forceMajeureClaims}
          founderDecision={founderDecision}
          activeStoreOrdersCount={activeStoreOrdersCount}
        />
      )}

      {/* TAB 0B: TATA KELOLA WILAYAH & 4 KEPUTUSAN RAPAT PENDIRI (SLIDE 49) */}
      {tab === "tatakelola" && (
        <RegionalManagementPanel
          mode="governance"
          defaultLevel={defaultRegionalLevel}
          actorRoles={actorRoles}
          products={regionalProducts}
          services={regionalServices}
          serviceOrders={regionalServiceOrders}
          claims={forceMajeureClaims}
          founderDecision={founderDecision}
          activeStoreOrdersCount={activeStoreOrdersCount}
        />
      )}

      {/* TAB 1: 5 KPI PEMANTAUAN + 3D EXTRUDED CHARTS */}
      {tab === "kpi" && (
        <div className="space-y-5">
          <SpotlightBorder className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <div className="kodrati-card kodrati-card-interactive spotlight-card p-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>1. Anggota Aktif</span>
                <Users className="h-4 w-4 text-kodrati-blue" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                <AnimatedNumber value={kpis.activeMembers} />{" "}
                <span className="text-xs font-semibold text-slate-500">akun demo</span>
              </p>
              <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                5 Kelompok Pihak • {units.length} Unit Wilayah
              </p>
            </div>

            <div className="kodrati-card kodrati-card-interactive spotlight-card p-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>2. Margin Perdagangan</span>
                <TrendingUp className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              </div>
              <p className="mt-2 text-xl font-extrabold text-emerald-700">
                <AnimatedNumber value={kpis.tradingMargin} format="rupiah" />
              </p>
              <p className="tabular-nums mt-1 text-[11px] text-slate-600">
                Omzet Trading: {formatRupiah(kpis.tradingRevenue)}
              </p>
            </div>

            <div className="kodrati-card kodrati-card-interactive spotlight-card p-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Komisi Pemasaran</span>
                <TrendingUp className="h-4 w-4 text-blue-600" aria-hidden="true" />
              </div>
              <p className="mt-2 text-xl font-extrabold text-kodrati-blue">
                <AnimatedNumber value={kpis.commissionMargin} format="rupiah" />
              </p>
              <p className="tabular-nums mt-1 text-[11px] text-slate-600">
                GMV Komisi: {formatRupiah(kpis.commissionRevenue)}
              </p>
            </div>

            <div className="kodrati-card kodrati-card-interactive spotlight-card p-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>3. Kualitas Layanan</span>
                <Truck className="h-4 w-4 text-teal-600" aria-hidden="true" />
              </div>
              <p className="tabular-nums mt-2 text-2xl font-extrabold text-slate-900">
                {kpis.otifRate}% <span className="text-xs font-semibold text-slate-500">OTIF</span>
              </p>
              <p className="tabular-nums mt-1 text-[11px] font-semibold text-emerald-700">
                Retur {kpis.returnRate}% • Target &lt; 2%
              </p>
            </div>

            <div className="kodrati-card kodrati-card-interactive spotlight-card p-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>5. Kepatuhan & SPI</span>
                <ShieldCheck className="h-4 w-4 text-amber-600" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                <AnimatedNumber value={kpis.openFindings} />{" "}
                <span className="text-xs font-semibold text-slate-500">Temuan Aktif</span>
              </p>
              <p className="mt-1 text-[11px] font-semibold text-amber-700">
                NIB/KBLI Aktif • Bebas USP
              </p>
            </div>
          </SpotlightBorder>

          {/* Row 2: 3D Extruded Capital Structure + 3D Aging Piutang Donut */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="kodrati-card p-5 xl:col-span-6">
              <h2 className="text-base font-extrabold text-slate-900">
                Struktur 3 Instrumen Modal Terpisah (3D Extruded Bar — Rp Juta)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Pemisahan ketat sesuai UU Perkoperasian & PP No. 33/1998
              </p>
              <div className="mt-3">
                <ExtrudedBar3DChart
                  data={capital3DData}
                  ariaLabel="Grafik batang 3D komposisi 3 instrumen modal terpisah"
                  valueLabel="Saldo Buku"
                  palette="multi"
                  height={224}
                  formatValue={(v) => `Rp ${v.toFixed(1)} Juta`}
                  yTickFormatter={(v) => `${v}jt`}
                />
              </div>
            </div>

            <div className="kodrati-card p-5 xl:col-span-6">
              <div className="flex items-center gap-2">
                <Landmark className="h-5 w-5 shrink-0 text-kodrati-navy" aria-hidden="true" />
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    4. Likuiditas & Komposisi Aging Piutang (3D Donut)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Pemantauan kolektibilitas piutang B2B/B2C koperasi
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <ExtrudedDonut3DChart
                  slices={agingDonutSlices}
                  ariaLabel="Diagram donat 3D aging piutang usaha"
                  centerTitle="Total Piutang"
                  valueFormat="rupiah"
                  size={196}
                  extrusionDepth={10}
                />
              </div>
            </div>
          </div>

          {/* Row 3: 5 Kelompok Pihak Multi Pihak 3D Extruded Donut + Economic Waterfall Preview */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="kodrati-card p-5 xl:col-span-6">
              <div className="flex items-center gap-2">
                <PieChart className="h-5 w-5 text-kodrati-blue" aria-hidden="true" />
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Sebaran 5 Kelompok Pihak Multi Pihak (3D Donut)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Proporsi keanggotaan Produsen, Pemasok, Distributor, UMKM & Pengembangan Usaha
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <ExtrudedDonut3DChart
                  slices={stakeholderDonutSlices}
                  ariaLabel="Sebaran 5 kelompok pihak anggota koperasi multi pihak"
                  centerTitle="Kelompok Pihak"
                  valueFormat="number"
                  size={196}
                  extrusionDepth={10}
                />
              </div>
            </div>

            <div className="kodrati-card p-5 xl:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Kontribusi Ekonomi Transaksi (3D Waterfall)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Alur Penjualan → HPP → Distribusi/QC → Kontribusi Bersih
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("simulator")}
                  className="inline-flex items-center gap-1 text-xs font-bold text-kodrati-blue hover:underline"
                >
                  Uji Sensitivitas
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-3">
                <Waterfall3DChart
                  steps={waterfallSteps}
                  ariaLabel="Grafik waterfall 3D simulasi kontribusi ekonomi transaksi"
                  height={212}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 5 TAHAP KONTROL TRANSAKSI PERDAGANGAN (3D ELEVATED PIPELINE STEPPER) */}
      {tab === "workflow" && (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-kodrati-navy">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-kodrati-blue" aria-hidden="true" />
            <p>
              <strong>Segregation of Duties Aktif:</strong> Setiap pesanan wajib melewati 5 tahap berurutan (PO → Penerimaan & QC → Pengiriman & POD → Penagihan Invoice → Rekonsiliasi & Pelunasan Pemasok). Tahap 5 memposting jurnal double-entry pelunasan pemasok secara otomatis.
            </p>
          </div>

          {orders.map((ord) => {
            const currentStep = ORDER_STAGES.find((s) => s.key === ord.currentStage)?.step ?? 1;
            const nextStage = NEXT_STAGE_MAP[ord.currentStage];
            return (
              <div key={ord.id} className="kodrati-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular-nums text-sm font-extrabold text-slate-900">
                        {ord.orderNumber}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                        {ord.channel.replace("_", " ")}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          ord.revenueModel === "TRADING_MARGIN"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {ord.revenueModel === "TRADING_MARGIN" ? "Margin Perdagangan" : "Komisi Pemasaran"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-slate-700">
                      {ord.buyerLabel} • {ord.regionalUnitName}
                    </p>
                    <p className="text-xs text-slate-500">{ord.itemSummary}</p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="tabular-nums text-base font-extrabold text-kodrati-navy">
                      {formatRupiah(ord.totalAmount)}
                    </p>
                    <p className="tabular-nums font-bold text-emerald-700">
                      Kontribusi: {formatRupiah(ord.marginAmount)}
                    </p>
                    <p className="tabular-nums text-[11px] text-slate-500">
                      Jatuh tempo: {formatDateID(ord.dueDate)}
                    </p>
                  </div>
                </div>

                {/* 3D-Elevated Interactive Pipeline Stepper */}
                <div className="relative mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
                  {ORDER_STAGES.map((st) => {
                    const done = st.step < currentStep || (st.step === 5 && currentStep === 5);
                    const active = st.step === currentStep && currentStep < 5;
                    return (
                      <div
                        key={st.key}
                        className={`relative rounded-xl border p-3 text-xs transition ${
                          active
                            ? "border-kodrati-blue bg-gradient-to-b from-blue-50 to-white shadow-[0_8px_18px_-6px_rgba(37,99,235,0.28),inset_0_1px_0_rgba(255,255,255,0.9)]"
                            : done
                              ? "border-emerald-200 bg-gradient-to-b from-emerald-50/90 to-white shadow-[0_4px_12px_-6px_rgba(15,118,110,0.22)]"
                              : "border-slate-200 bg-slate-50/50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-lg text-[11px] font-extrabold shadow-xs ${
                              active
                                ? "bg-kodrati-blue text-white"
                                : done
                                  ? "bg-emerald-600 text-white"
                                  : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {st.step}
                          </span>
                          <span
                            className={`text-[10px] font-bold ${
                              active
                                ? "text-kodrati-blue"
                                : done
                                  ? "text-emerald-700"
                                  : "text-slate-400"
                            }`}
                          >
                            {done ? "Selesai" : active ? "Aktif" : "Antre"}
                          </span>
                        </div>
                        <p className="mt-2 font-extrabold text-slate-900">{st.label}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Uploaded Evidence & Photo History */}
                {ord.stageLogs.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-slate-600 uppercase">
                      <FileCheck2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      Riwayat Bukti & Foto Terverifikasi ({ord.stageLogs.length})
                    </p>
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                      {ord.stageLogs.map((log) => (
                        <div
                          key={log.id}
                          className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-xs"
                        >
                          {log.evidencePhotoUrl ? (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewEvidence({
                                  title: `${ord.orderNumber} — ${log.stage.replaceAll("_", " ")}`,
                                  evidenceRef: log.evidenceRef,
                                  photoUrl: log.evidencePhotoUrl!,
                                  photoName: log.evidencePhotoName,
                                  actorName: log.actorName,
                                  actorRole: log.actorRole,
                                  notes: log.notes,
                                  completedAt: formatDateID(log.completedAt, true),
                                })
                              }
                              aria-label={`Lihat foto bukti ${log.stage.replaceAll("_", " ")}`}
                              className="group relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white"
                            >
                              <img
                                src={log.evidencePhotoUrl}
                                alt={log.evidencePhotoName || `Foto bukti ${log.stage}`}
                                className="h-full w-full object-cover transition group-hover:scale-105"
                              />
                              <span className="absolute right-0.5 bottom-0.5 rounded bg-slate-900/75 px-1 py-0.5 text-[9px] font-bold text-white">
                                Foto
                              </span>
                            </button>
                          ) : (
                            <span className="flex h-14 w-16 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[10px] font-bold text-slate-400">
                              PO
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded bg-kodrati-navy px-1.5 py-0.5 text-[10px] font-bold text-white">
                                {log.stage.replaceAll("_", " ")}
                              </span>
                              {log.evidenceRef && (
                                <span className="tabular-nums text-[10px] font-bold text-kodrati-blue">
                                  {log.evidenceRef}
                                </span>
                              )}
                              {log.qcPassedQty !== null && (
                                <span className="tabular-nums rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                  QC Lolos: {log.qcPassedQty}
                                  {log.qcRejectedQty ? ` • Tolak: ${log.qcRejectedQty}` : ""}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 line-clamp-2 text-[11px] text-slate-700">{log.notes}</p>
                            <p className="tabular-nums mt-0.5 text-[10px] text-slate-500">
                              {log.actorName} ({log.actorRole.replaceAll("_", " ")}) •{" "}
                              {formatDateID(log.completedAt, true)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Advance Action Bar (Strict Evidence + Photo Required!) */}
                {nextStage ? (
                  <div className="mt-4 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                    <div className="text-xs text-slate-600">
                      <p className="font-bold text-slate-800">
                        Wajib Bukti & Foto untuk Lanjut ke {STAGE_EVIDENCE_CONFIG[nextStage as Exclude<OrderStageKey, "PO">].title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Transisi diblokir otomatis bila nomor dokumen bukti, catatan pemeriksaan, atau foto bukti belum diunggah.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyOrderId === ord.id}
                      onClick={() => openAdvanceDrawer(ord, nextStage as Exclude<OrderStageKey, "PO">)}
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-kodrati-navy px-4 text-xs font-bold text-white transition hover:bg-kodrati-navy-hover active:scale-[0.97] disabled:opacity-60"
                    >
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      Input Bukti & Lanjut: {nextStage.replaceAll("_", " ")}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Seluruh 5 Tahap Kontrol Selesai — Pemasok Dilunasi & Jurnal Double-Entry Terbukukan.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: PEMISAHAN 3 INSTRUMEN MODAL (PP No. 33/1998) */}
      {tab === "modal" && (
        <div className="space-y-4">
          <SpotlightBorder className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="kodrati-card spotlight-card p-5">
              <p className="text-xs font-bold text-slate-500">1. Modal Sendiri (Ekuitas AD/ART)</p>
              <p className="mt-1 text-2xl font-extrabold text-kodrati-navy">
                <AnimatedNumber value={modalSendiri} format="rupiah" />
              </p>
              <p className="mt-1 text-xs text-slate-600">Simpanan Pokok, Wajib, Hibah & Dana Cadangan.</p>
            </div>
            <div className="kodrati-card spotlight-card p-5">
              <p className="text-xs font-bold text-slate-500">2. Pinjaman Mitra Lembaga</p>
              <p className="mt-1 text-2xl font-extrabold text-kodrati-blue">
                <AnimatedNumber value={pinjamanMitra} format="rupiah" />
              </p>
              <p className="mt-1 text-xs text-slate-600">Kewajiban bertenor & terjadwal dengan offtaker terikat.</p>
            </div>
            <div className="kodrati-card spotlight-card p-5">
              <p className="text-xs font-bold text-slate-500">3. Modal Penyertaan (PP No. 33/1998)</p>
              <p className="mt-1 text-2xl font-extrabold text-kodrati-amber">
                <AnimatedNumber value={modalPenyertaan} format="rupiah" />
              </p>
              <p className="mt-1 text-xs text-slate-600">Pendanaan proyek produktif terpisah (ring-fenced).</p>
            </div>
          </SpotlightBorder>

          <div className="kodrati-card overflow-hidden">
            {/* Mobile card list */}
            <div className="divide-y divide-slate-100 md:hidden">
              {capitalInstruments.map((c) => (
                <div key={c.id} className="space-y-1.5 p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-extrabold text-kodrati-navy">
                      {c.instrumentType.replaceAll("_", " ")}
                    </span>
                    <span className="tabular-nums font-extrabold text-slate-900">
                      {formatRupiah(c.amount)}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900">{c.name}</p>
                  <p className="text-[11px] text-slate-500">{c.counterparty}</p>
                  <p className="leading-relaxed text-slate-600">{c.schemeDetail}</p>
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-bold">Instrumen Pembukuan</th>
                    <th className="px-4 py-3 font-bold">Nama Pos & Pihak</th>
                    <th className="px-4 py-3 font-bold">Skema & Kepatuhan</th>
                    <th className="px-4 py-3 text-right font-bold">Saldo Buku</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {capitalInstruments.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-extrabold text-kodrati-navy">
                          {c.instrumentType.replaceAll("_", " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{c.name}</p>
                        <p className="text-[11px] text-slate-500">{c.counterparty}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{c.schemeDetail}</td>
                      <td className="tabular-nums px-4 py-3 text-right font-extrabold text-slate-900">
                        {formatRupiah(c.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SIMULATOR SENSITIVITAS MARGIN KONTRIBUSI + LIVE 3D WATERFALL */}
      {tab === "simulator" && (
        <div className="kodrati-card p-6">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <SlidersHorizontal className="h-5 w-5 text-kodrati-blue" aria-hidden="true" />
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Kalkulator Sensitivitas Ekonomi Transaksi (3D Financial Waterfall Live)
              </h2>
              <p className="text-xs text-slate-500">
                Grafik 3D Waterfall di kanan langsung bereaksi saat pengurus mengubah skenario HPP & biaya distribusi/QC.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="flex gap-2">
                {(["TRADING_MARGIN", "MARKETING_COMMISSION"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSimModel(m)}
                    className={`flex-1 rounded-xl border py-2.5 text-xs font-bold transition ${
                      simModel === m
                        ? "border-kodrati-navy bg-kodrati-navy text-white shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {m === "TRADING_MARGIN" ? "Perdagangan Langsung" : "Komisi Pemasaran (10%)"}
                  </button>
                ))}
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor="sim-rev">Nilai Transaksi / GMV Batch</label>
                  <span className="tabular-nums text-kodrati-navy">{formatRupiah(simRevenue)}</span>
                </div>
                <input
                  id="sim-rev"
                  type="range"
                  min={20_000_000}
                  max={500_000_000}
                  step={10_000_000}
                  value={simRevenue}
                  onChange={(e) => setSimRevenue(Number(e.target.value))}
                  className="mt-1.5 w-full accent-kodrati-navy"
                />
              </div>

              {simModel === "TRADING_MARGIN" && (
                <div>
                  <div className="flex justify-between text-xs font-bold">
                    <label htmlFor="sim-hpp">Perubahan Harga Pokok / HPP (%)</label>
                    <span className="tabular-nums text-kodrati-crimson">
                      {simHppDelta >= 0 ? `+${simHppDelta}%` : `${simHppDelta}%`}
                    </span>
                  </div>
                  <input
                    id="sim-hpp"
                    type="range"
                    min={-15}
                    max={25}
                    step={1}
                    value={simHppDelta}
                    onChange={(e) => setSimHppDelta(Number(e.target.value))}
                    className="mt-1.5 w-full accent-kodrati-crimson"
                  />
                </div>
              )}

              <div>
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor="sim-log">Perubahan Biaya Logistik & QC (%)</label>
                  <span className="tabular-nums text-kodrati-amber">
                    {simLogDelta >= 0 ? `+${simLogDelta}%` : `${simLogDelta}%`}
                  </span>
                </div>
                <input
                  id="sim-log"
                  type="range"
                  min={-20}
                  max={50}
                  step={5}
                  value={simLogDelta}
                  onChange={(e) => setSimLogDelta(Number(e.target.value))}
                  className="mt-1.5 w-full accent-kodrati-amber"
                />
              </div>

              <div className="rounded-2xl bg-kodrati-navy p-4 text-white">
                <p className="text-xs font-semibold text-slate-300">Kontribusi Bersih Koperasi</p>
                <p
                  className={`mt-1 text-2xl font-extrabold ${
                    simResult.netContribution >= 0 ? "text-emerald-300" : "text-red-300"
                  }`}
                >
                  <AnimatedNumber value={simResult.netContribution} format="rupiah" />
                </p>
                <p className="tabular-nums mt-1 text-xs font-bold text-kodrati-gold-light">
                  Margin Efektif: {simResult.marginPercent}%
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7">
              <p className="text-xs font-extrabold text-slate-900">
                Diagram Air Terjun 3D — Kontribusi Ekonomi Transaksi
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Ketuk atau arahkan kursor pada tiap batang 3D untuk memeriksa rincian komponen biaya
              </p>
              <div className="mt-4">
                <Waterfall3DChart
                  steps={waterfallSteps}
                  ariaLabel="Diagram waterfall 3D sensitivitas margin kontribusi transaksi"
                  height={250}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: 8 DIREKTORAT & UNIT KOPERASI DAERAH */}
      {tab === "direktorat" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DIRECTORATES.map((d) => (
              <div key={d.key} className="kodrati-card kodrati-card-interactive p-4 text-xs">
                <span className="tabular-nums rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-kodrati-blue">
                  {d.code}
                </span>
                <h3 className="mt-2 text-sm font-extrabold text-slate-900">{d.name}</h3>
                <p className="mt-1 font-bold text-kodrati-navy">Direktur: {d.head}</p>
                <p className="mt-1.5 leading-relaxed text-slate-600">{d.mandate}</p>
              </div>
            ))}
          </div>

          <div className="kodrati-card p-5">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Building2 className="h-5 w-5 text-kodrati-navy" aria-hidden="true" />
              Kantor Pusat & Unit Koperasi Daerah (Multi-Branch)
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {units.map((u) => (
                <div key={u.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                  <span className="tabular-nums font-extrabold text-kodrati-blue">{u.code}</span>
                  <p className="mt-1 text-sm font-extrabold text-slate-900">{u.name}</p>
                  <p className="text-slate-500">{u.province}</p>
                  <div className="tabular-nums mt-3 flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-700">
                    <span>{u.membersCount} Anggota</span>
                    <span>{u.productsCount} Produk</span>
                    <span>{u.ordersCount} PO</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stage Evidence & Photo Verification Drawer */}
      {advanceTarget && (
        <PortalOverlay>
          <div
            className="fixed inset-0 z-[100] flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Verifikasi Bukti dan Foto Tahap Kontrol"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-[3px]"
              onClick={() => setAdvanceTarget(null)}
            />
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { x: 40, opacity: 0.92 }}
              animate={reducedMotion ? { opacity: 1 } : { x: 0, opacity: 1 }}
              transition={
                reducedMotion ? { duration: 0.01 } : { type: "spring", stiffness: 340, damping: 32 }
              }
              className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-6 py-4">
                <div>
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-extrabold text-kodrati-blue">
                    {advanceTarget.order.orderNumber}
                  </span>
                  <h2 className="mt-1 text-base font-extrabold text-slate-900">
                    {STAGE_EVIDENCE_CONFIG[advanceTarget.nextStage].title}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {advanceTarget.order.buyerLabel} • {advanceTarget.order.itemSummary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAdvanceTarget(null)}
                  aria-label="Tutup form verifikasi bukti"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={handleSubmitAdvance} className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                  {advanceTarget.nextStage === "INVOICE_AGING" && !advanceExistingPodReady && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                      <p className="font-bold">Perhatian — POD Logistik Belum Tercatat</p>
                      <p className="mt-0.5 leading-relaxed">
                        Status pengiriman saat ini masih{" "}
                        <strong>{advanceTarget.order.shipmentStatus.replaceAll("_", " ")}</strong>.
                        Disarankan menunggu Mitra Logistik mengunggah POD di Portal Logistik, atau lengkapi nama penerima & foto bukti POD di bawah ini agar status pengiriman ikut tersinkronisasi.
                      </p>
                    </div>
                  )}

                  <div>
                    <label htmlFor="admin-ev-ref" className="block text-xs font-bold text-slate-700">
                      {STAGE_EVIDENCE_CONFIG[advanceTarget.nextStage].refLabel}
                    </label>
                    <input
                      id="admin-ev-ref"
                      required
                      value={evidenceRef}
                      onChange={(e) => setEvidenceRef(e.target.value)}
                      placeholder={STAGE_EVIDENCE_CONFIG[advanceTarget.nextStage].refPlaceholder}
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-kodrati-blue focus:outline-none"
                    />
                  </div>

                  {advanceTarget.nextStage === "QC_RECEIPT" && (
                    <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                      <div>
                        <label htmlFor="admin-qc-passed" className="block text-xs font-bold text-slate-700">
                          Jumlah Lolos QC *
                        </label>
                        <input
                          id="admin-qc-passed"
                          type="number"
                          min={1}
                          required
                          value={qcPassedQty}
                          onChange={(e) => setQcPassedQty(Math.max(0, Number(e.target.value)))}
                          className="tabular-nums mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold"
                        />
                      </div>
                      <div>
                        <label htmlFor="admin-qc-rejected" className="block text-xs font-bold text-slate-700">
                          Jumlah Ditolak / Retur
                        </label>
                        <input
                          id="admin-qc-rejected"
                          type="number"
                          min={0}
                          required
                          value={qcRejectedQty}
                          onChange={(e) => setQcRejectedQty(Math.max(0, Number(e.target.value)))}
                          className="tabular-nums mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold"
                        />
                      </div>
                    </div>
                  )}

                  {advanceTarget.nextStage === "INVOICE_AGING" && !advanceExistingPodReady && (
                    <div>
                      <label htmlFor="admin-pod-receiver" className="block text-xs font-bold text-slate-700">
                        Nama Penerima Barang (POD) *
                      </label>
                      <input
                        id="admin-pod-receiver"
                        required
                        value={podReceiverName}
                        onChange={(e) => setPodReceiverName(e.target.value)}
                        placeholder="Misal: Oza Hotama / Kepala Gudang Penerima"
                        className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-kodrati-blue focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="admin-ev-notes" className="block text-xs font-bold text-slate-700">
                      {STAGE_EVIDENCE_CONFIG[advanceTarget.nextStage].notesLabel}
                    </label>
                    <textarea
                      id="admin-ev-notes"
                      required
                      rows={3}
                      value={evidenceNotes}
                      onChange={(e) => setEvidenceNotes(e.target.value)}
                      placeholder={STAGE_EVIDENCE_CONFIG[advanceTarget.nextStage].notesPlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-xs focus:border-kodrati-blue focus:outline-none"
                    />
                  </div>

                  <EvidencePhotoField
                    label={STAGE_EVIDENCE_CONFIG[advanceTarget.nextStage].photoLabel}
                    hint={STAGE_EVIDENCE_CONFIG[advanceTarget.nextStage].photoHint}
                    photoUrl={evidencePhotoUrl}
                    photoName={evidencePhotoName}
                    onChange={({ photoUrl, photoName }) => {
                      setEvidencePhotoUrl(photoUrl);
                      setEvidencePhotoName(photoName);
                    }}
                  />

                  {/* Live Completeness Checklist */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                    <p className="font-extrabold text-slate-800">Syarat Wajib Sebelum Melanjutkan:</p>
                    <ul className="mt-2 space-y-1.5">
                      {[
                        { ok: evidenceRef.trim().length >= 4, label: "Nomor dokumen / kode bukti (min. 4 karakter)" },
                        ...(advanceTarget.nextStage === "QC_RECEIPT"
                          ? [{ ok: qcPassedQty >= 1, label: "Jumlah lolos QC minimal 1 unit" }]
                          : []),
                        ...(advanceTarget.nextStage === "INVOICE_AGING" && !advanceExistingPodReady
                          ? [{ ok: podReceiverName.trim().length >= 2, label: "Nama penerima barang (POD)" }]
                          : []),
                        { ok: evidenceNotes.trim().length >= 8, label: "Catatan verifikasi bukti (min. 8 karakter)" },
                        { ok: Boolean(evidencePhotoUrl), label: "Foto bukti terunggah (JPG / PNG / WEBP)" },
                      ].map((req) => (
                        <li
                          key={req.label}
                          className={`flex items-center gap-2 font-semibold ${
                            req.ok ? "text-emerald-700" : "text-slate-500"
                          }`}
                        >
                          {req.ok ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          )}
                          <span>{req.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex gap-2.5 border-t border-slate-200 px-6 py-4">
                  <button
                    type="button"
                    onClick={() => setAdvanceTarget(null)}
                    className="h-11 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={!advanceValidation.valid || busyOrderId === advanceTarget.order.id}
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-kodrati-navy text-xs font-bold text-white transition hover:bg-kodrati-navy-hover disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                  >
                    {busyOrderId === advanceTarget.order.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Simpan Bukti & Lanjut Tahap {STAGE_EVIDENCE_CONFIG[advanceTarget.nextStage].step}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </PortalOverlay>
      )}

      <EvidencePhotoPreviewModal item={previewEvidence} onClose={() => setPreviewEvidence(null)} />
    </div>
  );
}
