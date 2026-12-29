"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { useDrawerDepth } from "./spatial/useDrawerDepth";
import { useSpatialCapabilities } from "./spatial/useSpatialCapabilities";
import { PortalOverlay } from "./spatial/PortalOverlay";
import {
  Truck,
  FileText,
  CheckCircle2,
  MapPin,
  Package,
  Printer,
  Loader2,
  X,
  ArrowRight,
  Camera,
  Lock,
  Clock,
  Circle,
  FileCheck2,
} from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/format";
import {
  ActionableLogisticsStepKey,
  getNextShipmentStatus,
  LOGISTICS_STEP_CONFIG,
  SHIPMENT_STATUS_FLOW,
  validateLogisticsStepTransition,
} from "@/lib/domain";
import { useToast } from "./ToastProvider";
import { BrandLogo } from "./BrandLogo";
import {
  EvidencePhotoField,
  EvidencePhotoPreviewModal,
  EvidencePreviewItem,
} from "./EvidencePhotoField";

interface ShipmentStageLog {
  id: string;
  stage: string;
  actorName: string;
  actorRole: string;
  notes: string;
  evidenceType: string | null;
  evidenceRef: string | null;
  evidencePhotoUrl: string | null;
  evidencePhotoName: string | null;
  completedAt: string;
}

interface ShipmentItem {
  id: string;
  orderNumber: string;
  waybillNumber: string;
  buyerLabel: string;
  shippingAddress: string;
  regionalUnitName: string;
  currentStage: string;
  shipmentStatus: string;
  podReceiverName: string | null;
  podNotes: string | null;
  podDeliveredAt: string | null;
  podSignatureCode: string | null;
  podPhotoUrl: string | null;
  podPhotoName: string | null;
  totalAmount: number;
  items: { name: string; unit: string; quantity: number }[];
  stageLogs: ShipmentStageLog[];
}

interface LogisticsPortalProps {
  partnerName: string;
  shipments: ShipmentItem[];
}

const LOGISTICS_STEPS: { key: ActionableLogisticsStepKey; label: string; step: number }[] = [
  { key: "DIJEMPUT", label: LOGISTICS_STEP_CONFIG.DIJEMPUT.label, step: 1 },
  { key: "DI_HUB_QC", label: LOGISTICS_STEP_CONFIG.DI_HUB_QC.label, step: 2 },
  { key: "DALAM_PENGIRIMAN", label: LOGISTICS_STEP_CONFIG.DALAM_PENGIRIMAN.label, step: 3 },
  { key: "TERKIRIM", label: LOGISTICS_STEP_CONFIG.TERKIRIM.label, step: 4 },
];

export function LogisticsPortalClient({ partnerName, shipments }: LogisticsPortalProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const { reducedMotion } = useSpatialCapabilities();

  const [activeTab, setActiveTab] = useState<"aktif" | "antre_qc" | "selesai">("aktif");
  const [waybillPreview, setWaybillPreview] = useState<ShipmentItem | null>(null);
  const [previewEvidence, setPreviewEvidence] = useState<EvidencePreviewItem | null>(null);

  // Unified Step Evidence & Photo Drawer state
  const [stepTarget, setStepTarget] = useState<{
    shipment: ShipmentItem;
    nextStep: ActionableLogisticsStepKey;
  } | null>(null);
  const [evidenceRef, setEvidenceRef] = useState("");
  const [receiverName, setReceiverName] = useState("");
  const [stepNotes, setStepNotes] = useState("");
  const [evidencePhotoUrl, setEvidencePhotoUrl] = useState("");
  const [evidencePhotoName, setEvidencePhotoName] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useDrawerDepth(Boolean(stepTarget));

  const categorized = useMemo(() => {
    const aktif = shipments.filter(
      (s) => s.currentStage === "SHIPMENT_POD" && s.shipmentStatus !== "TERKIRIM"
    );
    const antreQc = shipments.filter(
      (s) => s.currentStage === "PO" || s.currentStage === "QC_RECEIPT"
    );
    const selesai = shipments.filter(
      (s) =>
        s.shipmentStatus === "TERKIRIM" ||
        s.currentStage === "INVOICE_AGING" ||
        s.currentStage === "RECONCILIATION"
    );
    return { aktif, antreQc, selesai };
  }, [shipments]);

  const visibleList =
    activeTab === "aktif"
      ? categorized.aktif
      : activeTab === "antre_qc"
        ? categorized.antreQc
        : categorized.selesai;

  function openStepDrawer(shipment: ShipmentItem, nextStep: ActionableLogisticsStepKey) {
    setStepTarget({ shipment, nextStep });
    setEvidenceRef("");
    setReceiverName("");
    setStepNotes("");
    setEvidencePhotoUrl("");
    setEvidencePhotoName("");
  }

  const stepValidation = stepTarget
    ? validateLogisticsStepTransition({
        currentOrderStage: stepTarget.shipment.currentStage,
        currentShipmentStatus: stepTarget.shipment.shipmentStatus,
        nextShipmentStatus: stepTarget.nextStep,
        evidenceRef,
        notes: stepNotes,
        evidencePhotoUrl,
        podReceiverName: stepTarget.nextStep === "TERKIRIM" ? receiverName : undefined,
      })
    : { allowed: false, reason: "" };

  async function handleSubmitStep(e: React.FormEvent) {
    e.preventDefault();
    if (!stepTarget) return;
    if (!stepValidation.allowed) {
      pushToast({
        type: "error",
        title: "Bukti & Foto Wajib Dilengkapi",
        description: stepValidation.reason,
      });
      return;
    }

    const { shipment, nextStep } = stepTarget;
    setBusyId(shipment.id);
    try {
      const res = await fetch("/api/logistics/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: shipment.id,
          shipmentStatus: nextStep,
          evidenceRef: evidenceRef.trim(),
          notes: stepNotes.trim(),
          evidencePhotoUrl,
          evidencePhotoName: evidencePhotoName || undefined,
          podReceiverName: nextStep === "TERKIRIM" ? receiverName.trim() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Pembaruan Gagal", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title:
          nextStep === "TERKIRIM"
            ? "POD & Foto Terverifikasi — Invoicing Tahap 4 Dipicu Otomatis!"
            : `Tahap Pengiriman Lanjut: ${LOGISTICS_STEP_CONFIG[nextStep].label}`,
        description: data.podSignatureCode
          ? `Kode Tanda Tangan Digital: ${data.podSignatureCode}`
          : `Bukti ${evidenceRef.trim()} & foto tersimpan di Audit Trail.`,
      });
      setStepTarget(null);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Portal Mitra Logistik & Distributor (Kelompok C)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Armada aktif: <strong>{partnerName}</strong> • Jalankan tahapan pengiriman secara berurutan (Dijemput → Di Hub QC → Dalam Pengiriman → Terkirim/POD) dengan lampiran <strong>nomor bukti & foto wajib</strong> di setiap tahap.
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter daftar pengiriman logistik"
        className="inline-flex flex-wrap gap-1 rounded-2xl border border-slate-200 bg-white p-1 shadow-xs"
      >
        {[
          { id: "aktif" as const, label: `Perlu Diproses (${categorized.aktif.length})` },
          { id: "antre_qc" as const, label: `Menunggu QC / Surat Jalan (${categorized.antreQc.length})` },
          { id: "selesai" as const, label: `Selesai & POD (${categorized.selesai.length})` },
        ].map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(t.id)}
              className={`relative min-h-[38px] whitespace-nowrap rounded-xl px-3.5 text-xs font-bold transition-colors ${
                active ? "text-white" : "text-slate-600 hover:text-kodrati-navy"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="logistics-tab-pill"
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

      {/* Shipments List */}
      {visibleList.length === 0 ? (
        <div className="kodrati-card p-8 text-center">
          <Truck className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
          <p className="mt-3 text-sm font-bold text-slate-800">
            {activeTab === "aktif"
              ? "Tidak ada pengiriman aktif yang menunggu proses armada saat ini."
              : activeTab === "antre_qc"
                ? "Tidak ada pesanan yang sedang menunggu verifikasi QC / Surat Jalan."
                : "Belum ada riwayat pengiriman selesai."}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {activeTab === "aktif"
              ? "Pesanan akan muncul otomatis di sini setelah Pengurus menerbitkan Surat Jalan (Tahap 3)."
              : "Gunakan tab di atas untuk memantau status pesanan lainnya."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleList.map((s) => {
            const isActionable =
              s.currentStage === "SHIPMENT_POD" && s.shipmentStatus !== "TERKIRIM";
            const isWaitingQc = s.currentStage === "PO" || s.currentStage === "QC_RECEIPT";
            const nextStep = isActionable ? getNextShipmentStatus(s.shipmentStatus) : null;
            const currentFlowIdx = SHIPMENT_STATUS_FLOW.indexOf(
              s.shipmentStatus as (typeof SHIPMENT_STATUS_FLOW)[number]
            );

            return (
              <div key={s.id} className="kodrati-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-kodrati-navy px-2.5 py-0.5 text-[11px] font-bold text-white">
                        <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                        {s.waybillNumber}
                      </span>
                      <span className="tabular-nums text-xs font-bold text-slate-600">
                        {s.orderNumber}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          s.shipmentStatus === "TERKIRIM"
                            ? "bg-emerald-50 text-emerald-700"
                            : isWaitingQc
                              ? "bg-amber-50 text-amber-800"
                              : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {isWaitingQc
                          ? `Tahap Admin: ${s.currentStage.replaceAll("_", " ")}`
                          : s.shipmentStatus.replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-extrabold text-slate-900">{s.buyerLabel}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                      {s.shippingAddress}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setWaybillPreview(s)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                    >
                      <FileText className="h-4 w-4 text-kodrati-navy" aria-hidden="true" />
                      Surat Jalan Digital
                    </button>
                    {nextStep && (
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => openStepDrawer(s, nextStep)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.97] disabled:opacity-60"
                      >
                        <Camera className="h-4 w-4" aria-hidden="true" />
                        Lanjut Tahap {LOGISTICS_STEP_CONFIG[nextStep].step}:{" "}
                        {LOGISTICS_STEP_CONFIG[nextStep].shortLabel}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Cargo Summary */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <div className="flex flex-wrap items-center gap-2">
                    <Package className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {s.items.map((it, i) => (
                      <span
                        key={i}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-800"
                      >
                        {it.name} — {it.quantity} {it.unit}
                      </span>
                    ))}
                  </div>
                  <span className="tabular-nums font-bold text-slate-800">
                    Nilai Muatan: {formatRupiah(s.totalAmount)}
                  </span>
                </div>

                {/* Sequential 4-Step Logistics Pipeline */}
                {isActionable ? (
                  <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-4">
                    {LOGISTICS_STEPS.map((st) => {
                      const stepFlowIdx = SHIPMENT_STATUS_FLOW.indexOf(st.key);
                      const isDone = currentFlowIdx >= stepFlowIdx;
                      const isNext = nextStep === st.key;
                      const isLocked = stepFlowIdx > currentFlowIdx + 1;

                      return (
                        <button
                          key={st.key}
                          type="button"
                          disabled={!isNext || busyId === s.id}
                          onClick={() => {
                            if (isNext) openStepDrawer(s, st.key);
                          }}
                          title={
                            isLocked
                              ? "Selesaikan tahap sebelumnya terlebih dahulu"
                              : isNext
                                ? `Klik untuk input bukti & foto ${st.label}`
                                : undefined
                          }
                          className={`flex min-h-[58px] flex-col items-start justify-center rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition ${
                            isNext
                              ? "cursor-pointer border-kodrati-blue bg-gradient-to-b from-blue-50 to-white text-kodrati-navy shadow-[0_8px_18px_-6px_rgba(37,99,235,0.28)] hover:border-kodrati-navy active:scale-[0.98]"
                              : isDone
                                ? "cursor-default border-emerald-200 bg-gradient-to-b from-emerald-50/85 to-white text-emerald-800"
                                : "cursor-not-allowed border-slate-200 bg-slate-50/70 text-slate-400"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-1 text-[10px] font-extrabold">
                            <span>Tahap {st.step}</span>
                            {isDone ? (
                              <span className="text-emerald-700">Selesai ✓</span>
                            ) : isNext ? (
                              <span className="rounded bg-kodrati-blue px-1.5 py-0.5 text-white">
                                Lanjut →
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 text-slate-400">
                                <Lock className="h-3 w-3" aria-hidden="true" />
                                Terkunci
                              </span>
                            )}
                          </div>
                          <span className="mt-1 leading-snug">{st.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : isWaitingQc ? (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                    <p>
                      <strong>Menunggu Verifikasi Gudang & Surat Jalan:</strong> Pesanan masih berada di{" "}
                      <strong>{s.currentStage.replaceAll("_", " ")}</strong>. Tahapan logistik akan otomatis terbuka setelah Pengurus / Direktorat Usaha mengunggah bukti QC & menerbitkan Surat Jalan (Tahap 3).
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
                    <div className="flex items-center gap-2.5">
                      {s.podPhotoUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewEvidence({
                              title: `Bukti POD — ${s.waybillNumber}`,
                              evidenceRef: s.podSignatureCode,
                              photoUrl: s.podPhotoUrl!,
                              photoName: s.podPhotoName,
                              actorName: s.podReceiverName ?? partnerName,
                              actorRole: "PENERIMA_POD",
                              notes: s.podNotes ?? undefined,
                              completedAt: s.podDeliveredAt
                                ? formatDateID(s.podDeliveredAt, true)
                                : undefined,
                            })
                          }
                          aria-label={`Lihat foto POD ${s.waybillNumber}`}
                          className="h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-emerald-300 bg-white"
                        >
                          <img
                            src={s.podPhotoUrl}
                            alt={`Foto POD ${s.waybillNumber}`}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      )}
                      <div>
                        <p className="flex items-center gap-1.5 font-bold">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                          POD Diterima oleh: {s.podReceiverName || "Tercatat"} (
                          {s.podSignatureCode || "TERVERIFIKASI"})
                        </p>
                        {s.podNotes && <p className="mt-0.5 text-[11px]">{s.podNotes}</p>}
                      </div>
                    </div>
                    {s.podDeliveredAt && (
                      <span className="tabular-nums font-semibold">
                        {formatDateID(s.podDeliveredAt, true)}
                      </span>
                    )}
                  </div>
                )}

                {/* Uploaded Evidence & Photo Timeline */}
                {s.stageLogs.some((l) => l.evidencePhotoUrl) && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-slate-600 uppercase">
                      <FileCheck2 className="h-3.5 w-3.5 text-kodrati-blue" aria-hidden="true" />
                      Bukti & Foto Tahapan Tercatat
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {s.stageLogs
                        .filter((l) => l.evidencePhotoUrl)
                        .map((log) => (
                          <button
                            key={log.id}
                            type="button"
                            onClick={() =>
                              setPreviewEvidence({
                                title: `${s.waybillNumber} — ${(log.evidenceType || log.stage).replaceAll("_", " ")}`,
                                evidenceRef: log.evidenceRef,
                                photoUrl: log.evidencePhotoUrl!,
                                photoName: log.evidencePhotoName,
                                actorName: log.actorName,
                                actorRole: log.actorRole,
                                notes: log.notes,
                                completedAt: formatDateID(log.completedAt, true),
                              })
                            }
                            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-1.5 pr-3 text-left text-[11px] transition hover:border-kodrati-blue hover:bg-white"
                          >
                            <img
                              src={log.evidencePhotoUrl!}
                              alt={log.evidencePhotoName || log.stage}
                              className="h-10 w-12 rounded-lg border border-slate-200 object-cover"
                            />
                            <div>
                              <p className="font-bold text-slate-900">
                                {(log.evidenceType || log.stage).replaceAll("_", " ")}
                              </p>
                              <p className="tabular-nums text-[10px] font-semibold text-kodrati-blue">
                                {log.evidenceRef || "Lihat Foto"}
                              </p>
                            </div>
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Digital Waybill (Surat Jalan) Dialog */}
      {waybillPreview && (
        <PortalOverlay>
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Surat Jalan Digital KODRATI"
            onClick={() => setWaybillPreview(null)}
          >
            <div
              className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-3">
                  <BrandLogo variant="compact" size="sm" />
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">SURAT JALAN DIGITAL</h2>
                    <p className="tabular-nums text-xs font-bold text-kodrati-blue">
                      {waybillPreview.waybillNumber}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setWaybillPreview(null)}
                  aria-label="Tutup Surat Jalan"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-4 flex items-start justify-between gap-4 text-xs">
                <div className="space-y-1.5">
                  <p>
                    <strong>No. Pesanan (PO):</strong> {waybillPreview.orderNumber}
                  </p>
                  <p>
                    <strong>Unit Asal:</strong> {waybillPreview.regionalUnitName}
                  </p>
                  <p>
                    <strong>Penerima:</strong> {waybillPreview.buyerLabel}
                  </p>
                  <p>
                    <strong>Tujuan:</strong> {waybillPreview.shippingAddress}
                  </p>
                  <p>
                    <strong>Mitra Logistik:</strong> {partnerName}
                  </p>
                </div>
                <div className="shrink-0 rounded-xl border border-slate-200 p-2">
                  <QRCodeSVG
                    value={`KODRATI-SJ|${waybillPreview.waybillNumber}|${waybillPreview.orderNumber}`}
                    size={86}
                    fgColor="var(--color-kodrati-navy)"
                  />
                </div>
              </div>
              <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs">
                <p className="font-bold text-slate-900">Daftar Muatan Terverifikasi QC:</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-700">
                  {waybillPreview.items.map((it, idx) => (
                    <li key={idx}>
                      {it.name} —{" "}
                      <strong>
                        {it.quantity} {it.unit}
                      </strong>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-kodrati-navy text-xs font-bold text-white"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" /> Cetak Surat Jalan
                </button>
                <button
                  type="button"
                  onClick={() => setWaybillPreview(null)}
                  className="h-11 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </PortalOverlay>
      )}

      {/* Unified Logistics Step Evidence & Photo Drawer */}
      {stepTarget && (
        <PortalOverlay>
          <div
            className="fixed inset-0 z-[100] flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Input Bukti dan Foto Tahapan Pengiriman"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-[3px]"
              onClick={() => setStepTarget(null)}
            />
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { x: 40, opacity: 0.92 }}
              animate={reducedMotion ? { opacity: 1 } : { x: 0, opacity: 1 }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : { type: "spring", stiffness: 340, damping: 32 }
              }
              className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
                <div>
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-extrabold text-kodrati-blue">
                    Tahap {LOGISTICS_STEP_CONFIG[stepTarget.nextStep].step} dari 4
                  </span>
                  <h2 className="mt-1 text-base font-extrabold text-slate-900">
                    {LOGISTICS_STEP_CONFIG[stepTarget.nextStep].label}
                  </h2>
                  <p className="tabular-nums text-xs text-slate-500">
                    {stepTarget.shipment.waybillNumber} • {stepTarget.shipment.orderNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStepTarget(null)}
                  aria-label="Tutup form bukti pengiriman"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={handleSubmitStep} className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                  <div>
                    <label htmlFor="log-ev-ref" className="block text-xs font-bold text-slate-700">
                      {LOGISTICS_STEP_CONFIG[stepTarget.nextStep].refLabel}
                    </label>
                    <input
                      id="log-ev-ref"
                      required
                      value={evidenceRef}
                      onChange={(e) => setEvidenceRef(e.target.value)}
                      placeholder={LOGISTICS_STEP_CONFIG[stepTarget.nextStep].refPlaceholder}
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-kodrati-blue focus:outline-none"
                    />
                  </div>

                  {stepTarget.nextStep === "TERKIRIM" && (
                    <div>
                      <label
                        htmlFor="pod-receiver"
                        className="block text-xs font-bold text-slate-700"
                      >
                        Nama Penerima Barang *
                      </label>
                      <input
                        id="pod-receiver"
                        required
                        value={receiverName}
                        onChange={(e) => setReceiverName(e.target.value)}
                        placeholder="Misal: Oza Hotama / Kepala Gudang Penerima"
                        className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-kodrati-blue focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="log-ev-notes" className="block text-xs font-bold text-slate-700">
                      {LOGISTICS_STEP_CONFIG[stepTarget.nextStep].notesLabel}
                    </label>
                    <textarea
                      id="log-ev-notes"
                      required
                      rows={3}
                      value={stepNotes}
                      onChange={(e) => setStepNotes(e.target.value)}
                      placeholder={LOGISTICS_STEP_CONFIG[stepTarget.nextStep].notesPlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-xs focus:border-kodrati-blue focus:outline-none"
                    />
                  </div>

                  <EvidencePhotoField
                    label={LOGISTICS_STEP_CONFIG[stepTarget.nextStep].photoLabel}
                    hint={LOGISTICS_STEP_CONFIG[stepTarget.nextStep].photoHint}
                    photoUrl={evidencePhotoUrl}
                    photoName={evidencePhotoName}
                    onChange={({ photoUrl, photoName }) => {
                      setEvidencePhotoUrl(photoUrl);
                      setEvidencePhotoName(photoName);
                    }}
                  />

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                    <p className="font-extrabold text-slate-800">Syarat Wajib Tahap Pengiriman:</p>
                    <ul className="mt-2 space-y-1.5">
                      {[
                        {
                          ok: evidenceRef.trim().length >= 4,
                          label: "Nomor manifest / resi bukti (min. 4 karakter)",
                        },
                        ...(stepTarget.nextStep === "TERKIRIM"
                          ? [{ ok: receiverName.trim().length >= 2, label: "Nama penerima barang (POD)" }]
                          : []),
                        {
                          ok: stepNotes.trim().length >= 8,
                          label: "Catatan kondisi muatan (min. 8 karakter)",
                        },
                        {
                          ok: Boolean(evidencePhotoUrl),
                          label: "Foto bukti tahapan terunggah (JPG / PNG / WEBP)",
                        },
                      ].map((req) => (
                        <li
                          key={req.label}
                          className={`flex items-center gap-2 font-semibold ${
                            req.ok ? "text-emerald-700" : "text-slate-500"
                          }`}
                        >
                          {req.ok ? (
                            <CheckCircle2
                              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          )}
                          <span>{req.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {stepTarget.nextStep === "TERKIRIM" && (
                    <p className="rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
                      Mengonfirmasi POD + Foto akan menghasilkan kode tanda tangan digital dan{" "}
                      <strong>memicu Tahap 4 Penagihan (Invoicing)</strong> di Portal Pengurus Pusat secara otomatis.
                    </p>
                  )}
                </div>

                <div className="flex gap-2.5 border-t border-slate-200 px-6 py-4">
                  <button
                    type="button"
                    onClick={() => setStepTarget(null)}
                    className="h-11 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={!stepValidation.allowed || busyId === stepTarget.shipment.id}
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                  >
                    {busyId === stepTarget.shipment.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : stepTarget.nextStep === "TERKIRIM" ? (
                      "Konfirmasi POD & Picu Invoicing"
                    ) : (
                      `Simpan Bukti & Lanjut Tahap ${LOGISTICS_STEP_CONFIG[stepTarget.nextStep].step}`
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
