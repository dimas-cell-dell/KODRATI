"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  RotateCcw,
  ArrowUpRight,
  ShieldCheck,
  BriefcaseBusiness,
  AlertTriangle,
  Loader2,
  Scale,
  Users,
  Check,
  Lock,
  Layers,
  ClipboardCheck,
} from "lucide-react";
import {
  COOPERATION_SCHEMES,
  GOVERNANCE_LINES,
  getNextServiceOrderStatus,
  PRE_PRODUCTION_TASKS,
  REGIONAL_MODELS_COMPARISON,
  REGIONAL_RACI_MATRIX,
  REGIONAL_TUPOKSI,
  STORE_EVALUATION_NOTE,
} from "@/lib/domain";
import { formatDateID, formatRupiah } from "@/lib/format";
import { useToast } from "./ToastProvider";

export interface RegionalProductRow {
  id: string;
  sku: string;
  name: string;
  retailPrice: number;
  stock: number;
  storeTier: string;
  curationStatus: string;
  curationFeedback: string | null;
  cooperationScheme: string;
  originCityLabel: string;
  producerName: string;
  soldCount: number;
}

export interface RegionalServiceRow {
  id: string;
  code: string;
  title: string;
  category: string;
  priceLabel: string;
  storeTier: string;
  providerName: string;
  licenseType: string;
  licenseNumber: string;
  isPpiuVerified: boolean;
  verificationStatus: string;
}

export interface RegionalServiceOrderRow {
  id: string;
  orderCode: string;
  serviceTitle: string;
  serviceCategory: string;
  storeTier: string;
  buyerName: string;
  providerName: string;
  amount: number;
  isInquiryOnly: boolean;
  status: string;
  createdAt: string;
}

export interface ForceMajeureClaimRow {
  id: string;
  memberName: string;
  memberNumber: string;
  claimType: string;
  documentType: string;
  documentRef: string;
  description: string;
  proposedRelief: string;
  status: string;
  createdAt: string;
}

export interface FounderDecisionRow {
  financingOption: string;
  duesAgreed: boolean;
  adminFeePurpose: string;
  regionalModel: string;
  pilotCity: string;
  arrearsRuleOption: string;
  arrearsCustomNote: string;
  meetingDate: string;
  meetingPlace: string;
  chairperson: string;
}

interface RegionalManagementPanelProps {
  mode: "regional" | "governance";
  defaultLevel: "kota" | "provinsi" | "nasional";
  actorRoles: string[];
  products: RegionalProductRow[];
  services: RegionalServiceRow[];
  serviceOrders: RegionalServiceOrderRow[];
  claims: ForceMajeureClaimRow[];
  founderDecision: FounderDecisionRow;
  activeStoreOrdersCount: { kota: number; provinsi: number; nasional: number };
}

export function RegionalManagementPanel({
  mode,
  defaultLevel,
  actorRoles,
  products,
  services,
  serviceOrders,
  claims,
  founderDecision,
  activeStoreOrdersCount,
}: RegionalManagementPanelProps) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [level, setLevel] = useState<"kota" | "provinsi" | "nasional">(defaultLevel);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedbackProductId, setFeedbackProductId] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState("");
  const [reviewClaimId, setReviewClaimId] = useState<string | null>(null);
  const [reviewNotes, setReviewNotes] = useState("Bukti tertulis keadaan kahar terverifikasi; disetujui penjadwalan ulang.");

  // Founder Decisions interactive state (Slide 49)
  const [fd, setFd] = useState<FounderDecisionRow>(founderDecision);
  const [savingFd, setSavingFd] = useState(false);

  const canSaveFounderDecisions = actorRoles.some((r) =>
    ["PENGURUS_PUSAT", "PENGELOLA_NASIONAL"].includes(r)
  );

  // Filtered queues per regional tier
  const pendingCuration = products.filter((p) =>
    ["MENUNGGU_KURASI", "PERLU_PERBAIKAN"].includes(p.curationStatus)
  );
  const kotaProducts = products.filter((p) => p.curationStatus === "LOLOS_KOTA");
  const provinsiProducts = products.filter((p) => p.curationStatus === "TAMPIL_PROVINSI");
  const nasionalProducts = products.filter((p) => p.curationStatus === "TAMPIL_NASIONAL");

  const pendingServices = services.filter((s) => s.verificationStatus !== "TERVERIFIKASI");
  const pendingClaims = claims.filter((c) => c.status === "DIAJUKAN");

  async function handleCurate(
    productId: string,
    action: "APPROVE_KOTA" | "RETURN_FOR_REVISION" | "PROMOTE_PROVINSI" | "PROMOTE_NASIONAL",
    feedback?: string
  ) {
    setBusyId(productId);
    try {
      const res = await fetch("/api/regional/curate-product", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, action, feedback }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Kurasi Ditolak", description: data.error });
        return;
      }
      const msgMap: Record<typeof action, string> = {
        APPROVE_KOTA: "Produk lolos kurasi dan langsung tampil di Toko Kota!",
        RETURN_FOR_REVISION: "Produk dikembalikan ke anggota dengan catatan perbaikan.",
        PROMOTE_PROVINSI: "Produk berhasil dinaikkan dan kini tampil di Toko Provinsi!",
        PROMOTE_NASIONAL: "Produk berhasil dinaikkan dan kini tampil di Toko Nasional!",
      };
      pushToast({ type: "success", title: "Kurasi Berhasil", description: msgMap[action] });
      setFeedbackProductId(null);
      setFeedbackText("");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleVerifyService(
    service: RegionalServiceRow,
    decision: "APPROVE" | "REQUEST_REVISION"
  ) {
    setBusyId(service.id);
    try {
      const res = await fetch("/api/services/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          decision,
          isPpiuVerified: service.category === "UMROH" ? true : false,
          note:
            decision === "APPROVE"
              ? "Izin usaha jasa diperiksa & disetujui tayang di katalog anggota."
              : "Mohon lengkapi nomor izin usaha aktif dan foto bukti izin sebelum tayang.",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Verifikasi Jasa Ditolak", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title: decision === "APPROVE" ? "Izin Jasa Disetujui" : "Catatan Perbaikan Dikirim",
        description: `${service.title} diperbarui (${data.service.verificationStatus.replaceAll("_", " ")}).`,
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleAdvanceServiceOrder(serviceOrderId: string) {
    setBusyId(serviceOrderId);
    try {
      const res = await fetch("/api/services/orders/advance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceOrderId }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Gagal Memajukan Pesanan Jasa", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title: `Pesanan ${data.serviceOrder.orderCode} Lanjut ke ${data.serviceOrder.status.replaceAll("_", " ")}`,
        description: "Status pesanan jasa diperbarui dan dicatat di Audit Trail.",
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleReviewClaim(claimId: string, decision: "DISETUJUI" | "DITOLAK") {
    setBusyId(claimId);
    try {
      const res = await fetch("/api/force-majeure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "REVIEW",
          claimId,
          decision,
          reviewNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Gagal Memproses Klaim", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title: `Klaim Force Majeure ${decision}`,
        description: "Keputusan tercatat di AuditLog untuk pemeriksaan Pengawas & SPI.",
      });
      setReviewClaimId(null);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveFounderDecisions(e: React.FormEvent) {
    e.preventDefault();
    setSavingFd(true);
    try {
      const res = await fetch("/api/governance/founder-decisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fd),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Gagal Menyimpan Keputusan", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title: "Lembar 4 Keputusan Rapat Pendiri Disimpan",
        description: "Seluruh perubahan dicatat secara permanen ke database & Audit Log.",
      });
      router.refresh();
    } finally {
      setSavingFd(false);
    }
  }

  if (mode === "governance") {
    return (
      <div className="space-y-6">
        {/* Garis Komando Koperasi vs Garis Mitra Pembina (DPP/DPD/DPC) */}
        <section className="kodrati-card space-y-4 p-6">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Pemisahan Garis Komando Koperasi vs Garis Mitra Pembina (DPP / DPD / DPC)
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Keanggotaan bersifat sukarela dan tidak mensyaratkan afiliasi politik. Pemisahan tegas menjamin akuntabilitas rekening dan aset koperasi.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border-2 border-kodrati-navy bg-blue-50/40 p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-kodrati-navy" />
                <h3 className="text-sm font-extrabold text-kodrati-navy">
                  {GOVERNANCE_LINES.cooperativeCommand.title}
                </h3>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {GOVERNANCE_LINES.cooperativeCommand.levels.map((lv) => (
                  <span key={lv} className="rounded-full bg-kodrati-navy px-2.5 py-1 text-[10.5px] font-bold text-white">
                    {lv}
                  </span>
                ))}
              </div>
              <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
                {GOVERNANCE_LINES.cooperativeCommand.authorities.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-300 bg-amber-50/50 p-4">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-amber-700" />
                <h3 className="text-sm font-extrabold text-amber-950">
                  {GOVERNANCE_LINES.partnerGuidance.title}
                </h3>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {GOVERNANCE_LINES.partnerGuidance.levels.map((lv) => (
                  <span key={lv} className="rounded-full bg-amber-200 px-2.5 py-1 text-[10.5px] font-bold text-amber-950">
                    {lv}
                  </span>
                ))}
              </div>
              <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-amber-950">
                {GOVERNANCE_LINES.partnerGuidance.authorities.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
              <p className="mt-3 rounded-xl border border-rose-200 bg-white p-2.5 text-[11px] font-extrabold text-kodrati-crimson">
                <Lock className="mr-1 inline h-3.5 w-3.5" />
                {GOVERNANCE_LINES.partnerGuidance.prohibition}
              </p>
            </div>
          </div>
        </section>

        {/* Tupoksi 3 Tingkat & Matriks RACI */}
        <section className="kodrati-card space-y-5 p-6">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Tupoksi Pengelola Wilayah 3 Tingkat &amp; Matriks Penanggung Jawab Utama (RACI)
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Pembagian peran operasional yang jelas antara Kantor Pusat (Nasional), Koordinator Wilayah (Provinsi), dan Cabang (Kota/Kabupaten).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {REGIONAL_TUPOKSI.map((t) => (
              <div key={t.level} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-kodrati-navy px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                    {t.level}
                  </span>
                  <span className="text-[10.5px] font-bold text-slate-500">{t.partnerLiaison}</span>
                </div>
                <p className="mt-2 text-sm font-extrabold text-slate-900">{t.unitTitle}</p>
                <p className="mt-1 leading-relaxed text-slate-700">{t.tugasPokok}</p>
                <ul className="mt-2.5 list-disc space-y-1 pl-4 text-[11px] text-slate-600">
                  {t.fungsi.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <div className="mt-3 space-y-1 border-t border-slate-200 pt-2 text-[11px]">
                  <p>
                    <strong>Toko &amp; Jasa:</strong> {t.tokoDanJasa}
                  </p>
                  <p>
                    <strong>Ritme Laporan:</strong> {t.ritmePelaporan}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2.5 font-bold">Pekerjaan Utama</th>
                  <th className="pb-2.5 font-bold">Pengelola Kota</th>
                  <th className="pb-2.5 font-bold">Pengelola Provinsi</th>
                  <th className="pb-2.5 font-bold">Pengelola Nasional</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {REGIONAL_RACI_MATRIX.map((row) => (
                  <tr key={row.work}>
                    <td className="py-2.5 font-extrabold text-slate-900">{row.work}</td>
                    <td className="py-2.5 text-slate-700">{row.kota}</td>
                    <td className="py-2.5 text-slate-700">{row.provinsi}</td>
                    <td className="py-2.5 font-semibold text-kodrati-navy">{row.nasional}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 3 Skema Kerja Sama */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {COOPERATION_SCHEMES.map((s) => (
              <div key={s.code} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
                <p className="font-extrabold text-kodrati-navy">{s.label}</p>
                <p className="mt-1 text-[11px] font-semibold text-emerald-700">{s.recommendedStage}</p>
                <p className="mt-1 text-[11px] text-slate-600">{s.accountingTreatment}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Perbandingan Model Wilayah + 5 Pekerjaan Sebelum Produksi */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="kodrati-card space-y-3 p-5 lg:col-span-6">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-kodrati-navy" />
              <h2 className="text-base font-extrabold text-slate-900">
                Model 1 (Primer Nasional) vs Model 2 (Berjenjang)
              </h2>
            </div>
            {REGIONAL_MODELS_COMPARISON.map((m) => (
              <div key={m.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <p className="font-extrabold text-kodrati-navy">{m.name}</p>
                <p className="mt-1 text-slate-700">{m.legalForm}</p>
                <p className="mt-1.5 text-[11px] text-emerald-800">
                  <strong>Kelebihan:</strong> {m.pros}
                </p>
                <p className="mt-0.5 text-[11px] text-amber-900">
                  <strong>Catatan:</strong> {m.cons}
                </p>
              </div>
            ))}
            <p className="rounded-xl bg-blue-50/70 p-3 text-[11.5px] text-kodrati-navy">
              <strong>Evaluasi Jenis Koperasi (Slide 6):</strong> {STORE_EVALUATION_NOTE}
            </p>
          </div>

          <div className="kodrati-card space-y-3 p-5 lg:col-span-6">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-kodrati-crimson" />
              <h2 className="text-base font-extrabold text-slate-900">
                5 Pekerjaan Sebelum Produksi (Go-Live Readiness)
              </h2>
            </div>
            <div className="space-y-2.5">
              {PRE_PRODUCTION_TASKS.map((t) => (
                <div key={t.step} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 text-xs">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-kodrati-crimson text-[11px] font-extrabold text-white">
                    {t.step}
                  </span>
                  <div>
                    <p className="font-extrabold text-slate-900">{t.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-600">{t.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LEMBAR INTERAKTIF 4 KEPUTUSAN RAPAT PENDIRI (SLIDE 49) */}
        <section className="kodrati-card border-2 border-kodrati-navy/20 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <Scale className="h-5 w-5 text-kodrati-crimson" />
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Lembar 4 Keputusan Rapat Pendiri (Slide 49 — Persisten ke Database)
                </h2>
                <p className="text-xs text-slate-500">
                  Simulasi pengesahan 4 keputusan terbuka yang menentukan aturan final AD/ART &amp; peluncuran pilot.
                </p>
              </div>
            </div>
            {!canSaveFounderDecisions && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-900">
                Hanya Pengurus Pusat / Pengelola Nasional yang dapat menyimpan
              </span>
            )}
          </div>

          <form onSubmit={handleSaveFounderDecisions} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Decision 1: Skema Pembiayaan Tier */}
            <div className="rounded-xl border border-slate-200 p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="fd-fin" className="font-extrabold text-kodrati-navy">
                  1. Skema Pembiayaan 4 Tier Anggota
                </label>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    fd.financingOption === "BELUM_DIPUTUSKAN"
                      ? "bg-kodrati-crimson text-white"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {fd.financingOption === "BELUM_DIPUTUSKAN" ? "Perlu diputuskan" : "Diputuskan"}
                </span>
              </div>
              <select
                id="fd-fin"
                disabled={!canSaveFounderDecisions}
                value={fd.financingOption}
                onChange={(e) => setFd({ ...fd, financingOption: e.target.value })}
                className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold"
              >
                <option value="BELUM_DIPUTUSKAN">Menunggu keputusan rapat</option>
                <option value="A_KSP_MITRA">Opsi A — Dilayani Mitra Lembaga / KSP Berizin (Direkomendasikan)</option>
                <option value="B_KREDIT_DAGANG">Opsi B — Kredit Dagang / Tempo Pasokan B2B Terbatas</option>
                <option value="C_UBAH_KSP">Opsi C — Mendirikan KSP Terpisah Berizin Penuh</option>
              </select>
            </div>

            {/* Decision 2: Alokasi Biaya Rp15.000 & Iuran */}
            <div className="rounded-xl border border-slate-200 p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="fd-fee" className="font-extrabold text-kodrati-navy">
                  2. Alokasi Usulan Rp 15.000 &amp; Persetujuan Iuran
                </label>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    fd.adminFeePurpose === "BELUM_DIPUTUSKAN"
                      ? "bg-kodrati-crimson text-white"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {fd.adminFeePurpose === "BELUM_DIPUTUSKAN" ? "Perlu diputuskan" : "Diputuskan"}
                </span>
              </div>
              <select
                id="fd-fee"
                disabled={!canSaveFounderDecisions}
                value={fd.adminFeePurpose}
                onChange={(e) => setFd({ ...fd, adminFeePurpose: e.target.value })}
                className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold"
              >
                <option value="BELUM_DIPUTUSKAN">Menunggu keputusan rapat</option>
                <option value="ADMIN_KARTU">Biaya Administrasi &amp; Cetak Kartu Anggota</option>
                <option value="DANA_SOSIAL">Dialokasikan ke Dana Sosial Anggota</option>
              </select>
              <label className="mt-2 flex items-center gap-2 text-[11.5px] font-semibold text-slate-700">
                <input
                  type="checkbox"
                  disabled={!canSaveFounderDecisions}
                  checked={fd.duesAgreed}
                  onChange={(e) => setFd({ ...fd, duesAgreed: e.target.checked })}
                  className="h-4 w-4 accent-kodrati-navy"
                />
                Sepakati Simpanan Pokok Rp25.000 &amp; Wajib Rp10.000/bulan
              </label>
            </div>

            {/* Decision 3: Model Wilayah & Kota Pilot */}
            <div className="rounded-xl border border-slate-200 p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="fd-reg" className="font-extrabold text-kodrati-navy">
                  3. Model Struktur Wilayah &amp; Kota Pilot
                </label>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    fd.regionalModel === "BELUM_DIPUTUSKAN"
                      ? "bg-kodrati-crimson text-white"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {fd.regionalModel === "BELUM_DIPUTUSKAN" ? "Perlu diputuskan" : "Diputuskan"}
                </span>
              </div>
              <select
                id="fd-reg"
                disabled={!canSaveFounderDecisions}
                value={fd.regionalModel}
                onChange={(e) => setFd({ ...fd, regionalModel: e.target.value })}
                className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold"
              >
                <option value="BELUM_DIPUTUSKAN">Menunggu keputusan rapat</option>
                <option value="MODEL_1_PRIMER_NASIONAL">Model 1 — Primer Nasional dengan Cabang Kota</option>
                <option value="MODEL_2_BERJENJANG">Model 2 — Koperasi Berjenjang (Primer Kota + Sekunder)</option>
              </select>
              <input
                type="text"
                disabled={!canSaveFounderDecisions}
                value={fd.pilotCity}
                onChange={(e) => setFd({ ...fd, pilotCity: e.target.value })}
                placeholder="Nama Kota Pilot (mis. Jakarta Selatan)"
                className="mt-2 h-9 w-full rounded-xl border border-slate-200 px-3 text-xs"
              />
            </div>

            {/* Decision 4: Redaksi Akhir Sanksi 6 Bulan */}
            <div className="rounded-xl border border-slate-200 p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="fd-arr" className="font-extrabold text-kodrati-navy">
                  4. Redaksi Akhir Aturan Tunggakan 6 Bulan
                </label>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    fd.arrearsRuleOption === "BELUM_DIPUTUSKAN"
                      ? "bg-kodrati-crimson text-white"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {fd.arrearsRuleOption === "BELUM_DIPUTUSKAN" ? "Perlu diputuskan" : "Diputuskan"}
                </span>
              </div>
              <select
                id="fd-arr"
                disabled={!canSaveFounderDecisions}
                value={fd.arrearsRuleOption}
                onChange={(e) => setFd({ ...fd, arrearsRuleOption: e.target.value })}
                className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold"
              >
                <option value="BELUM_DIPUTUSKAN">Menunggu keputusan rapat</option>
                <option value="HAK_GUGUR_SIMPANAN_KEMBALI">
                  Hak SHU/Suara/Tier Gugur; Simpanan Pokok &amp; Wajib Tetap Dikembalikan (UU 25/1992)
                </option>
                <option value="RUMUSAN_LAIN">Rumusan Lain Bersama Notaris</option>
              </select>
              <input
                type="text"
                disabled={!canSaveFounderDecisions}
                value={fd.arrearsCustomNote}
                onChange={(e) => setFd({ ...fd, arrearsCustomNote: e.target.value })}
                placeholder="Catatan tambahan notaris / rapat pendiri..."
                className="mt-2 h-9 w-full rounded-xl border border-slate-200 px-3 text-xs"
              />
            </div>

            {canSaveFounderDecisions && (
              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={savingFd}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-kodrati-navy px-6 text-xs font-extrabold text-white hover:bg-kodrati-navy-hover disabled:opacity-60"
                >
                  {savingFd ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  Simpan Lembar 4 Keputusan Rapat Pendiri
                </button>
              </div>
            )}
          </form>
        </section>
      </div>
    );
  }

  // ============================================================================
  // MODE: PENGELOLA WILAYAH 3 TINGKAT (DEMO 3: KOTA -> PROVINSI -> NASIONAL)
  // ============================================================================
  return (
    <div className="space-y-6">
      {/* 3-Tier Regional Manager Level Switcher */}
      <div className="kodrati-card p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-extrabold text-kodrati-navy">
              Mode Operasional Pengelola Wilayah 3 Tingkat (Garis Komando Koperasi)
            </p>
            <p className="text-[11.5px] text-slate-600">
              Kurasi produk UMKM naik bertahap: Kota (loloskan / kembalikan + catatan) → Provinsi → Nasional.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
            {[
              { id: "kota" as const, label: "Pengelola Kota" },
              { id: "provinsi" as const, label: "Pengelola Provinsi" },
              { id: "nasional" as const, label: "Pengelola Nasional" },
            ].map((lv) => (
              <button
                key={lv.id}
                type="button"
                onClick={() => setLevel(lv.id)}
                className={`rounded-lg px-3 py-2 text-xs font-extrabold transition ${
                  level === lv.id
                    ? "bg-kodrati-navy text-white shadow-xs"
                    : "text-slate-700 hover:bg-white/80"
                }`}
              >
                {lv.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ================= PENGELOLA KOTA ================= */}
      {level === "kota" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="kodrati-card p-4">
              <p className="text-xs font-semibold text-slate-500">Produk di Toko Kota</p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-kodrati-navy">
                {kotaProducts.length}
              </p>
            </div>
            <div className="kodrati-card p-4">
              <p className="text-xs font-semibold text-slate-500">Pesanan Berjalan (Kota)</p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-kodrati-blue">
                {activeStoreOrdersCount.kota}
              </p>
            </div>
            <div className="kodrati-card p-4">
              <p className="text-xs font-semibold text-slate-500">Menunggu Kurasi UMKM</p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-kodrati-crimson">
                {pendingCuration.length}
              </p>
            </div>
            <div className="kodrati-card p-4">
              <p className="text-xs font-semibold text-slate-500">Jasa Menunggu Verifikasi Izin</p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-amber-600">
                {pendingServices.length}
              </p>
            </div>
          </div>

          {/* Panel: Menunggu Kurasi */}
          <section className="kodrati-card p-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Menunggu Kurasi Produk UMKM — Cabang Kota Jakarta Selatan ({pendingCuration.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Produk yang lolos langsung tampil di Toko Kota; produk belum lolos wajib diberi catatan perbaikan.
                </p>
              </div>
            </div>

            {pendingCuration.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                Seluruh produk titipan anggota telah selesai dikurasi!
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {pendingCuration.map((p) => (
                  <div key={p.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="tabular-nums text-[11px] font-bold text-slate-500">{p.sku}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              p.curationStatus === "PERLU_PERBAIKAN"
                                ? "bg-rose-100 text-kodrati-crimson"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {p.curationStatus.replaceAll("_", " ")}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                            {p.cooperationScheme === "TITIP_JUAL" ? "Titip Jual" : "Beli Putus"}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-extrabold text-slate-900">{p.name}</p>
                        <p className="tabular-nums text-xs text-slate-600">
                          {p.producerName} ({p.originCityLabel}) • {formatRupiah(p.retailPrice)} • Stok {p.stock}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === p.id}
                          onClick={() => handleCurate(p.id, "APPROVE_KOTA")}
                          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                          {busyId === p.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          Loloskan
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFeedbackProductId(feedbackProductId === p.id ? null : p.id);
                            setFeedbackText(
                              p.curationFeedback ||
                                "Mohon perjelas label tanggal kedaluwarsa dan nomor P-IRT pada kemasan depan."
                            );
                          }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-kodrati-crimson hover:bg-rose-100"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Kembalikan + Catatan
                        </button>
                      </div>
                    </div>

                    {feedbackProductId === p.id && (
                      <div className="mt-3 space-y-2 rounded-xl border border-rose-200 bg-rose-50/50 p-3">
                        <label className="block text-xs font-bold text-rose-900">
                          Catatan Perbaikan untuk Anggota UMKM (wajib ≥ 10 karakter):
                        </label>
                        <textarea
                          rows={2}
                          value={feedbackText}
                          onChange={(e) => setFeedbackText(e.target.value)}
                          className="w-full rounded-lg border border-rose-200 bg-white p-2 text-xs"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setFeedbackProductId(null)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => handleCurate(p.id, "RETURN_FOR_REVISION", feedbackText)}
                            className="rounded-lg bg-kodrati-crimson px-3 py-1.5 text-xs font-extrabold text-white"
                          >
                            Kirim Catatan Perbaikan
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Panel: Verifikasi Izin Jasa Anggota + Force Majeure Claims */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <section className="kodrati-card p-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <BriefcaseBusiness className="h-4.5 w-4.5 text-kodrati-blue" />
                <h2 className="text-sm font-extrabold text-slate-900">
                  Verifikasi Izin Jasa Anggota ({pendingServices.length})
                </h2>
              </div>
              {pendingServices.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  Semua jasa anggota yang terdaftar sudah diverifikasi izinnya.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {pendingServices.map((s) => (
                    <div key={s.id} className="rounded-xl border border-slate-200 p-3.5 text-xs">
                      <p className="font-extrabold text-slate-900">
                        {s.code} — {s.title}
                      </p>
                      <p className="mt-0.5 text-slate-600">
                        {s.providerName} • {s.category} • {s.priceLabel}
                      </p>
                      <p className="mt-1 font-semibold text-kodrati-navy">
                        Izin: {s.licenseType} ({s.licenseNumber})
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          disabled={busyId === s.id}
                          onClick={() => handleVerifyService(s, "APPROVE")}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          Setujui Tampil
                        </button>
                        <button
                          type="button"
                          disabled={busyId === s.id}
                          onClick={() => handleVerifyService(s, "REQUEST_REVISION")}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-kodrati-crimson"
                        >
                          Minta Perbaikan Izin
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="kodrati-card p-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <AlertTriangle className="h-4.5 w-4.5 text-amber-600" />
                <h2 className="text-sm font-extrabold text-slate-900">
                  Pengajuan Force Majeure Anggota ({pendingClaims.length})
                </h2>
              </div>
              {pendingClaims.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  Tidak ada pengajuan keringanan force majeure yang menunggu keputusan.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {pendingClaims.map((c) => (
                    <div key={c.id} className="rounded-xl border border-slate-200 p-3.5 text-xs">
                      <p className="font-extrabold text-slate-900">
                        {c.memberName} ({c.memberNumber})
                      </p>
                      <p className="mt-0.5 font-semibold text-amber-800">
                        {c.claimType.replaceAll("_", " ")} • {c.documentRef}
                      </p>
                      <p className="mt-1 text-slate-600">{c.description}</p>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setReviewClaimId(reviewClaimId === c.id ? null : c.id)}
                          className="rounded-lg bg-kodrati-navy px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Tinjau &amp; Putuskan
                        </button>
                      </div>
                      {reviewClaimId === c.id && (
                        <div className="mt-2.5 space-y-2 rounded-lg bg-slate-50 p-2.5">
                          <textarea
                            rows={2}
                            value={reviewNotes}
                            onChange={(e) => setReviewNotes(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={busyId === c.id}
                              onClick={() => handleReviewClaim(c.id, "DISETUJUI")}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                            >
                              Setujui Keringanan
                            </button>
                            <button
                              type="button"
                              disabled={busyId === c.id}
                              onClick={() => handleReviewClaim(c.id, "DITOLAK")}
                              className="rounded-lg bg-kodrati-crimson px-3 py-1.5 text-xs font-bold text-white"
                            >
                              Tolak
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* ================= PENGELOLA PROVINSI ================= */}
      {level === "provinsi" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="kodrati-card p-4">
              <p className="text-xs font-semibold text-slate-500">Produk di Toko Provinsi</p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-kodrati-navy">
                {provinsiProducts.length}
              </p>
            </div>
            <div className="kodrati-card p-4">
              <p className="text-xs font-semibold text-slate-500">Pesanan Berjalan (Provinsi)</p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-kodrati-blue">
                {activeStoreOrdersCount.provinsi}
              </p>
            </div>
            <div className="kodrati-card p-4">
              <p className="text-xs font-semibold text-slate-500">Usulan Naik Kelas dari Toko Kota</p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-emerald-700">
                {kotaProducts.length}
              </p>
            </div>
          </div>

          <section className="kodrati-card p-5">
            <h2 className="text-base font-extrabold text-slate-900">
              Usulan Produk dari Toko Kota → Naik ke Toko Provinsi ({kotaProducts.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Pilih produk UMKM yang laris dan stoknya siap untuk distribusi antar-kota dan gudang wilayah Provinsi.
            </p>
            <div className="mt-4 space-y-3">
              {kotaProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{p.name}</p>
                    <p className="tabular-nums text-xs text-slate-600">
                      {p.originCityLabel} • {p.producerName} • {formatRupiah(p.retailPrice)} • Stok {p.stock} • Terjual {p.soldCount}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => handleCurate(p.id, "PROMOTE_PROVINSI")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-kodrati-blue px-4 text-xs font-extrabold text-white hover:bg-kodrati-blue-hover disabled:opacity-60"
                  >
                    {busyId === p.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    )}
                    Tampilkan di Toko Provinsi
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ================= PENGELOLA NASIONAL ================= */}
      {level === "nasional" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="kodrati-card p-4">
              <p className="text-xs font-semibold text-slate-500">Produk di Toko Nasional</p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-kodrati-navy">
                {nasionalProducts.length}
              </p>
            </div>
            <div className="kodrati-card p-4">
              <p className="text-xs font-semibold text-slate-500">Pesanan Berjalan (Nasional)</p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-kodrati-blue">
                {activeStoreOrdersCount.nasional}
              </p>
            </div>
            <div className="kodrati-card p-4">
              <p className="text-xs font-semibold text-slate-500">Usulan dari Toko Provinsi</p>
              <p className="tabular-nums mt-1 text-2xl font-extrabold text-kodrati-crimson">
                {provinsiProducts.length}
              </p>
            </div>
          </div>

          <section className="kodrati-card p-5">
            <h2 className="text-base font-extrabold text-slate-900">
              Usulan Produk dari Toko Provinsi → Naik ke Toko Nasional ({provinsiProducts.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Produk berkapasitas pasok terbukti dinaikkan ke katalog digital Toko Nasional &amp; pembeli B2B.
            </p>
            <div className="mt-4 space-y-3">
              {provinsiProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{p.name}</p>
                    <p className="tabular-nums text-xs text-slate-600">
                      {p.originCityLabel} • {p.producerName} • {formatRupiah(p.retailPrice)} • Stok {p.stock} • Terjual {p.soldCount}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => handleCurate(p.id, "PROMOTE_NASIONAL")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-kodrati-navy px-4 text-xs font-extrabold text-white hover:bg-kodrati-navy-hover disabled:opacity-60"
                  >
                    {busyId === p.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Building2 className="h-3.5 w-3.5" />
                    )}
                    Tampilkan di Toko Nasional
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Pesanan Jasa Berjalan (All Regional Tiers can advance step-by-step!) */}
      <section className="kodrati-card p-5">
        <h2 className="text-base font-extrabold text-slate-900">
          Kontrol Pesanan Jasa Anggota ({serviceOrders.length})
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Majukan status pesanan jasa bertahap: Pesanan → Konfirmasi → Dikerjakan → Selesai → Bagi Hasil SHU.
        </p>

        <div className="mt-4 space-y-2.5">
          {serviceOrders.map((so) => {
            const nextStatus = getNextServiceOrderStatus(so.status);
            return (
              <div
                key={so.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 text-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="tabular-nums font-extrabold text-kodrati-navy">{so.orderCode}</span>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-kodrati-blue">
                      {so.storeTier}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      Status: {so.status.replaceAll("_", " ")}
                    </span>
                  </div>
                  <p className="mt-1 font-bold text-slate-900">{so.serviceTitle}</p>
                  <p className="text-[11px] text-slate-500">
                    Pemesan: {so.buyerName} • Penyedia: {so.providerName} • {formatDateID(so.createdAt)}
                  </p>
                </div>

                {nextStatus ? (
                  <button
                    type="button"
                    disabled={busyId === so.id}
                    onClick={() => handleAdvanceServiceOrder(so.id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-kodrati-crimson px-3.5 text-xs font-extrabold text-white hover:bg-kodrati-crimson-hover disabled:opacity-60"
                  >
                    {busyId === so.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    Lanjut: {nextStatus.replaceAll("_", " ")}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-extrabold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Selesai &amp; Bagi Hasil SHU
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
