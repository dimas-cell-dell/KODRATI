"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  FileText,
  X,
  Loader2,
} from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/format";
import {
  AD_ART_DRAFT_NOTE,
  ADMIN_CARD_FEE_AMOUNT,
  evaluateArrearsStatus,
  FORCE_MAJEURE_CATEGORIES,
} from "@/lib/domain";
import { QuickActionDrawer, DrawerAccountOption } from "./QuickActionDrawer";
import { ReceiptTransaction } from "./ReceiptDrawer";
import { PortalOverlay } from "./spatial/PortalOverlay";
import { EvidencePhotoField } from "./EvidencePhotoField";
import { useToast } from "./ToastProvider";

interface SimpananClientProps {
  showNonBankNotice?: boolean;
  simpananPokok: { id: string; balance: number; status: string };
  simpananWajib: { id: string; balance: number; status: string; autoDebitDay: number };
  memberStatus: {
    arrearsMonths: number;
    forceMajeureActive: boolean;
    adminCardFeePaid: boolean;
  };
  accounts: DrawerAccountOption[];
  transactions: ReceiptTransaction[];
  myClaims: {
    id: string;
    claimType: string;
    documentType: string;
    documentRef: string;
    proposedRelief: string;
    status: string;
    reviewNotes: string | null;
    createdAt: string;
  }[];
}

export function SimpananClient({
  showNonBankNotice = false,
  simpananPokok,
  simpananWajib,
  memberStatus,
  accounts,
  transactions,
  myClaims,
}: SimpananClientProps) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [drawerOpen, setDrawerOpen] = useState(false);

  // Interactive 6-month Arrears & Force Majeure Simulator (Slide 46)
  const [simMonths, setSimMonths] = useState(memberStatus.arrearsMonths);
  const [simForceMajeure, setSimForceMajeure] = useState(memberStatus.forceMajeureActive);

  // Force Majeure Claim Drawer
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [claimType, setClaimType] = useState<
    "BENCANA_ALAM" | "SAKIT_BERAT" | "PHK_MASSAL" | "KAHAR_LAIN"
  >("BENCANA_ALAM");
  const [docType, setDocType] = useState("Surat Keterangan Kelurahan / BPBD");
  const [docRef, setDocRef] = useState("");
  const [proposedRelief, setProposedRelief] = useState<
    "JADWAL_ULANG" | "PENUNDAAN_PULIH" | "CICILAN_RINGAN" | "KEPUTUSAN_PENGURUS"
  >("JADWAL_ULANG");
  const [claimDesc, setClaimDesc] = useState("");
  const [claimPhoto, setClaimPhoto] = useState("");
  const [claimPhotoName, setClaimPhotoName] = useState("");
  const [submittingClaim, setSubmittingClaim] = useState(false);

  const totalMilikAnggota = simpananPokok.balance + simpananWajib.balance;
  const evalResult = evaluateArrearsStatus(simMonths, simForceMajeure, totalMilikAnggota);

  const statusBadgeClass =
    evalResult.status === "AKTIF"
      ? "bg-emerald-50 text-emerald-700"
      : evalResult.status === "PERINGATAN"
        ? "bg-amber-50 text-amber-800"
        : evalResult.status === "AKTIF_KERINGANAN"
          ? "bg-blue-50 text-kodrati-navy"
          : "bg-rose-50 text-kodrati-crimson";

  async function handleSubmitClaim(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingClaim(true);
    try {
      const res = await fetch("/api/force-majeure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "SUBMIT",
          claimType,
          documentType: docType,
          documentRef: docRef,
          documentPhotoUrl: claimPhoto || null,
          description: claimDesc,
          proposedRelief,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Pengajuan Gagal", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title: "Pengajuan Force Majeure Tercatat",
        description: "Bukti tertulis diteruskan ke Pengelola dan dicatat di Audit Log.",
      });
      setClaimModalOpen(false);
      setDocRef("");
      setClaimDesc("");
      setClaimPhoto("");
      setClaimPhotoName("");
      router.refresh();
    } finally {
      setSubmittingClaim(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold tracking-tight text-kodrati-navy sm:text-2xl">
        Iuran dan status
      </h1>

      {showNonBankNotice && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>
            <strong>KODRATI bukan bank dan bukan KSP.</strong> Pos tabungan bebas tarik tidak digunakan; modal anggota dicatat melalui Simpanan Pokok &amp; Simpanan Wajib.
          </p>
        </div>
      )}

      {/* Primary Layout: Exact Slide 46 Clean Single-Column on Mobile / 2-Column on Desktop */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-3.5 lg:col-span-6">
          {/* Card 1: Rincian Simpanan (Exact Slide 46!) */}
          <div className="kodrati-card space-y-2.5 p-4 sm:p-5 text-xs sm:text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Simpanan pokok</span>
              <span className="tabular-nums font-extrabold text-kodrati-navy">
                {formatRupiah(simpananPokok.balance)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Simpanan wajib (12 bulan)</span>
              <span className="tabular-nums font-extrabold text-kodrati-navy">
                {formatRupiah(simpananWajib.balance)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
              <span className="font-extrabold text-kodrati-navy">Milik saya</span>
              <span className="tabular-nums font-extrabold text-kodrati-navy">
                {formatRupiah(totalMilikAnggota)}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11.5px]">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-700">Usulan administrasi &amp; kartu</span>
                <span className="rounded-full bg-kodrati-crimson px-2 py-0.5 text-[9.5px] font-extrabold text-white">
                  Perlu diputuskan
                </span>
              </div>
              <span className="tabular-nums font-bold text-slate-800">
                {formatRupiah(ADMIN_CARD_FEE_AMOUNT)}
              </span>
            </div>
          </div>

          {/* Card 2: Simulasi tunggakan 0-6 bulan (Exact Slide 46!) */}
          <div className="kodrati-card space-y-3 p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <label htmlFor="arrears-slider" className="font-extrabold text-kodrati-navy">
                Simulasi tunggakan: {simMonths} bulan
              </label>
              <span className="tabular-nums text-xs font-bold text-slate-500">{simMonths}/6</span>
            </div>

            <input
              id="arrears-slider"
              type="range"
              min={0}
              max={6}
              step={1}
              value={simMonths}
              onChange={(e) => setSimMonths(Number(e.target.value))}
              className="w-full accent-kodrati-crimson"
            />

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={simForceMajeure}
                onChange={(e) => setSimForceMajeure(e.target.checked)}
                className="h-4 w-4 accent-kodrati-navy"
              />
              <span>Ada bukti force majeure</span>
            </label>

            <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
              <span className="font-bold text-slate-700">Status</span>
              <span className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${statusBadgeClass}`}>
                {evalResult.statusLabel}
              </span>
            </div>
          </div>

          {/* Card 3: Akibatnya (Exact Slide 46!) */}
          <div className="kodrati-card space-y-2 p-4 sm:p-5 text-xs">
            <p className="font-extrabold text-kodrati-navy">Akibatnya</p>
            {evalResult.forfeitedRights.length > 0 ? (
              <p className="leading-relaxed text-slate-600">
                Gugur: SHU tahun berjalan, hak suara, fasilitas tier, dan biaya administrasi Rp15.000.
              </p>
            ) : (
              <p className="leading-relaxed text-emerald-700 font-semibold">
                {evalResult.stageLabel}
              </p>
            )}
            <p className="leading-relaxed text-slate-700">
              <strong className="text-kodrati-navy">
                Tetap milik anggota: {formatRupiah(evalResult.protectedSavingsAmount)}
              </strong>
              , dikembalikan setelah kewajiban selesai.
            </p>
          </div>

          {/* Primary Crimson CTA + Force Majeure Trigger (Exact Slide 46!) */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-11 w-full items-center justify-center rounded-xl bg-kodrati-crimson text-xs font-extrabold text-white shadow-xs transition hover:bg-kodrati-crimson-hover active:scale-[0.98]"
            >
              Bayar simpanan wajib
            </button>
            <button
              type="button"
              onClick={() => setClaimModalOpen(true)}
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-kodrati-navy hover:bg-slate-50"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Ajukan bukti tertulis force majeure
            </button>
          </div>
        </div>

        {/* Right / Below: 4 Keadaan Force Majeure + Draft AD/ART + History */}
        <div className="space-y-4 lg:col-span-6">
          <section className="kodrati-card space-y-3 p-4 sm:p-5">
            <h2 className="text-sm font-extrabold text-kodrati-navy">
              4 Keadaan Force Majeure (Bukti Tertulis)
            </h2>
            <div className="space-y-2">
              {FORCE_MAJEURE_CATEGORIES.map((cat) => (
                <div key={cat.key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                  <p className="font-extrabold text-kodrati-navy">{cat.label}</p>
                  <p className="mt-0.5 text-[11px] text-slate-600">{cat.exampleEvidence}</p>
                  <p className="mt-1 text-[11px] font-semibold text-emerald-700">{cat.reliefLabel}</p>
                </div>
              ))}
            </div>

            {myClaims.length > 0 && (
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 text-xs">
                <p className="font-extrabold text-kodrati-navy">Pengajuan Force Majeure Anda</p>
                <div className="mt-2 space-y-1.5">
                  {myClaims.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-2 rounded-lg bg-white p-2">
                      <span className="truncate font-bold text-slate-800">{c.documentRef}</span>
                      <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-kodrati-navy">
                        {c.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="kodrati-card space-y-2 border-amber-200 bg-amber-50/50 p-4 text-xs text-amber-950">
            <div className="flex items-center justify-between gap-2">
              <p className="font-extrabold">Draf Rumusan AD/ART</p>
              <span className="rounded-full bg-kodrati-crimson px-2 py-0.5 text-[9.5px] font-extrabold text-white">
                Perlu diputuskan
              </span>
            </div>
            <p className="leading-relaxed text-[11.5px]">
              Anggota pasif dapat aktif kembali setelah melunasi tunggakan; anggota diberhentikan berhak menyampaikan keberatan. Simpanan Pokok &amp; Wajib yang sudah disetor tetap dikembalikan sesuai ART setelah kewajiban selesai.
            </p>
            <p className="font-bold italic text-amber-900">{AD_ART_DRAFT_NOTE}</p>
          </section>

          {/* Histori Iuran (Clean responsive cards on mobile — zero horizontal scroll!) */}
          <section className="kodrati-card p-4 sm:p-5">
            <h2 className="text-sm font-extrabold text-kodrati-navy">Histori Iuran Anggota</h2>
            <div className="mt-3 divide-y divide-slate-100">
              {transactions.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{t.title}</p>
                    <p className="tabular-nums text-[11px] text-slate-500">
                      {t.referenceCode} • {formatDateID(t.createdAt)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="tabular-nums font-extrabold text-emerald-700">
                      {formatRupiah(t.amount)}
                    </p>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      {t.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <QuickActionDrawer
        mode={drawerOpen ? "SETOR" : null}
        accounts={accounts}
        defaultAccountId={simpananWajib.id}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Force Majeure Claim Modal */}
      {claimModalOpen && (
        <PortalOverlay>
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={() => setClaimModalOpen(false)}
          >
            <div
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  <h2 className="text-base font-extrabold text-slate-900">
                    Ajukan Bukti Force Majeure
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setClaimModalOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitClaim} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fm-type" className="block text-xs font-bold text-slate-700">
                      Jenis Keadaan Kahar *
                    </label>
                    <select
                      id="fm-type"
                      value={claimType}
                      onChange={(e) => setClaimType(e.target.value as typeof claimType)}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                    >
                      {FORCE_MAJEURE_CATEGORIES.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="fm-relief" className="block text-xs font-bold text-slate-700">
                      Usulan Keringanan
                    </label>
                    <select
                      id="fm-relief"
                      value={proposedRelief}
                      onChange={(e) => setProposedRelief(e.target.value as typeof proposedRelief)}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                    >
                      <option value="JADWAL_ULANG">Jadwal ulang Simpanan Wajib</option>
                      <option value="PENUNDAAN_PULIH">Penundaan sampai pulih</option>
                      <option value="CICILAN_RINGAN">Cicilan ringan bertahap</option>
                      <option value="KEPUTUSAN_PENGURUS">Keputusan Pengurus</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fm-doc-type" className="block text-xs font-bold text-slate-700">
                      Jenis Dokumen Bukti *
                    </label>
                    <input
                      id="fm-doc-type"
                      required
                      value={docType}
                      onChange={(e) => setDocType(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="fm-doc-ref" className="block text-xs font-bold text-slate-700">
                      Nomor Surat Resmi *
                    </label>
                    <input
                      id="fm-doc-ref"
                      required
                      value={docRef}
                      onChange={(e) => setDocRef(e.target.value)}
                      placeholder="SK-KEL-2026-091"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="fm-desc" className="block text-xs font-bold text-slate-700">
                    Kronologi Keadaan Kahar *
                  </label>
                  <textarea
                    id="fm-desc"
                    rows={3}
                    required
                    value={claimDesc}
                    onChange={(e) => setClaimDesc(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                  />
                </div>

                <EvidencePhotoField
                  label="Unggah Foto Dokumen Bukti (Opsional)"
                  hint="Format JPG/PNG/WEBP."
                  photoUrl={claimPhoto}
                  photoName={claimPhotoName}
                  onChange={({ photoUrl, photoName }) => {
                    setClaimPhoto(photoUrl);
                    setClaimPhotoName(photoName);
                  }}
                />

                <button
                  type="submit"
                  disabled={submittingClaim}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-kodrati-navy text-xs font-extrabold text-white hover:bg-kodrati-navy-hover disabled:opacity-60"
                >
                  {submittingClaim ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Kirim Pengajuan Force Majeure
                </button>
              </form>
            </div>
          </div>
        </PortalOverlay>
      )}
    </div>
  );
}
