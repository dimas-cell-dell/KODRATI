"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Wallet,
  CalendarCheck2,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  Info,
  FileText,
  X,
  Loader2,
  Scale,
  ArrowDownLeft,
} from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/format";
import {
  AD_ART_DRAFT_NOTE,
  ADMIN_CARD_FEE_AMOUNT,
  evaluateArrearsStatus,
  FIRST_MONTH_TOTAL_ESTIMATE,
  FIRST_YEAR_OWNED_SAVINGS,
  FIRST_YEAR_TOTAL_OUTFLOW,
  FORCE_MAJEURE_CATEGORIES,
} from "@/lib/domain";
import { QuickActionDrawer, DrawerAccountOption } from "./QuickActionDrawer";
import { ReceiptTransaction } from "./ReceiptDrawer";
import { AnimatedNumber } from "./spatial/AnimatedNumber";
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

const ARREARS_STEPS = [
  "Bln 1–2: Pengingat aplikasi",
  "Bln 3–5: Surat & cicilan",
  "Bln 6: Cek Force Majeure",
  "Status Pasif / Diberhentikan",
  "Penyelesaian Simpanan",
];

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

  // Interactive 6-month Arrears & Force Majeure Simulator (Demo 4)
  const [simMonths, setSimMonths] = useState(memberStatus.arrearsMonths);
  const [simForceMajeure, setSimForceMajeure] = useState(memberStatus.forceMajeureActive);

  // Force Majeure Claim Drawer
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [claimType, setClaimType] = useState<"BENCANA_ALAM" | "SAKIT_BERAT" | "PHK_MASSAL" | "KAHAR_LAIN">(
    "BENCANA_ALAM"
  );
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
      ? "bg-emerald-100 text-emerald-800"
      : evalResult.status === "PERINGATAN"
        ? "bg-amber-100 text-amber-900"
        : evalResult.status === "AKTIF_KERINGANAN"
          ? "bg-blue-100 text-kodrati-navy"
          : "bg-rose-100 text-kodrati-crimson";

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
        description:
          "Bukti tertulis Anda diteruskan ke Pengelola Kota / Pengurus dan tercatat di Audit Log Pengawas.",
      });
      setClaimModalOpen(false);
      setDocRef("");
      setClaimDesc("");
      setClaimPhoto("");
      router.refresh();
    } finally {
      setSubmittingClaim(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Iuran, Simpanan &amp; Perlindungan Anggota
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Simpanan Pokok dan Simpanan Wajib adalah modal anggota, bukan biaya. Dikelola sesuai UU No. 25/1992.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-kodrati-blue px-5 text-sm font-bold text-white shadow-sm transition hover:bg-kodrati-blue-hover active:scale-[0.97]"
        >
          <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
          Bayar Simpanan Wajib
        </button>
      </div>

      {/* Redirect Educational Banner if arriving from retired /tabungan */}
      {showNonBankNotice && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <p className="font-extrabold">KODRATI Tidak Menggunakan Pola Tabungan Bank</p>
            <p className="mt-0.5">
              Sebagai Koperasi Pemasaran Multi Pihak (Permenkop UKM No. 8/2021 &amp; No. 8/2023), pos Tabungan Pendidikan / Hari Raya / Kesehatan / Deposito tidak dijalankan. Modal anggota dicatat melalui Simpanan Pokok dan Simpanan Wajib di halaman ini.
            </p>
          </div>
        </div>
      )}

      {/* Rincian Iuran Tahun Pertama */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="kodrati-card p-5 xl:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h2 className="text-base font-extrabold text-slate-900">
              Rincian Iuran &amp; Simpanan Tahun Pertama
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Modal Sendiri Anggota
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-kodrati-blue">
                  <Wallet className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">Simpanan Pokok</p>
                  <p className="text-xs text-slate-500">Sekali saat mendaftar • Tetap milik anggota</p>
                </div>
              </div>
              <p className="tabular-nums text-base font-extrabold text-kodrati-navy">
                <AnimatedNumber value={simpananPokok.balance} format="rupiah" />
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <CalendarCheck2 className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">Simpanan Wajib</p>
                  <p className="text-xs text-slate-500">Rp 10.000 / bulan (Rp 120.000 / 12 bulan)</p>
                </div>
              </div>
              <p className="tabular-nums text-base font-extrabold text-kodrati-navy">
                <AnimatedNumber value={simpananWajib.balance} format="rupiah" />
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <div>
                <p className="text-xs font-extrabold text-emerald-900">
                  Total Milik Anggota (Simpanan Pokok + Wajib)
                </p>
                <p className="text-[11px] text-emerald-800">
                  Simpanan Pokok dan Wajib adalah modal anggota, bukan biaya.
                </p>
              </div>
              <p className="tabular-nums text-lg font-extrabold text-emerald-800">
                <AnimatedNumber value={totalMilikAnggota} format="rupiah" />
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-extrabold text-slate-900">
                    Usulan Administrasi &amp; Kartu
                  </p>
                  <span className="rounded-full bg-kodrati-crimson px-2 py-0.5 text-[10px] font-extrabold text-white">
                    Perlu diputuskan
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600">
                  Sekali bayar — rapat pendiri memutuskan apakah masuk biaya administrasi &amp; kartu atau dana sosial.
                </p>
              </div>
              <p className="tabular-nums text-base font-extrabold text-kodrati-crimson">
                {formatRupiah(ADMIN_CARD_FEE_AMOUNT)}
              </p>
            </div>
          </div>
        </div>

        {/* Comparison Bar: Bulan Pertama Rp50rb vs Tahun Pertama Rp160rb */}
        <div className="kodrati-card flex flex-col justify-between p-5 xl:col-span-5">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Ringkasan Beban Anggota Tahun Pertama
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Dirancang ringan agar mudah diikuti seluruh lapisan pelaku UMKM dan masyarakat.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-bold text-slate-700">Bulan Pertama (Pokok + Wajib bln 1 + Admin)</span>
                  <span className="tabular-nums font-extrabold text-kodrati-blue">
                    {formatRupiah(FIRST_MONTH_TOTAL_ESTIMATE)}
                  </span>
                </div>
                <div className="mt-1.5 h-4 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[31%] rounded-full bg-kodrati-blue" />
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-bold text-slate-700">
                    Total Tahun Pertama ({formatRupiah(FIRST_YEAR_OWNED_SAVINGS)} modal + Rp 15.000 admin)
                  </span>
                  <span className="tabular-nums font-extrabold text-kodrati-navy">
                    {formatRupiah(FIRST_YEAR_TOTAL_OUTFLOW)}
                  </span>
                </div>
                <div className="mt-1.5 flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[90.6%] bg-emerald-600" title="Modal Sendiri Anggota Rp 145.000" />
                  <div className="h-full w-[9.4%] bg-kodrati-crimson" title="Usulan Admin/Kartu Rp 15.000" />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>90,6% Tetap Milik Anggota (Rp 145.000)</span>
                  <span>9,4% Usulan Admin (Rp 15.000)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
            <p className="font-bold text-kodrati-navy">Tips Tier 2 Silver:</p>
            <p className="mt-0.5">
              Membayar Simpanan Wajib 12 bulan di muka ({formatRupiah(120000)}) melalui tombol{" "}
              <strong>Bayar Simpanan Wajib</strong> memenuhi syarat awal Tier 2 Silver.
            </p>
          </div>
        </div>
      </section>

      {/* INTERACTIVE MODULE: SIMULASI TUNGGAKAN 6 BULAN & FORCE MAJEURE (DEMO 4) */}
      <section className="kodrati-card space-y-5 p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-kodrati-navy text-white">
              <Scale className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Simulasi Tunggakan 6 Bulan &amp; Perlindungan Force Majeure
              </h2>
              <p className="text-xs text-slate-500">
                Tegas pada kewajiban iuran, namun tetap melindungi simpanan anggota sesuai UU No. 25/1992.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setClaimModalOpen(true)}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-kodrati-navy bg-white px-4 text-xs font-extrabold text-kodrati-navy hover:bg-slate-50"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            Ajukan Keringanan Force Majeure
          </button>
        </div>

        {/* 5-Stage Arrears Handling Stepper */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {ARREARS_STEPS.map((label, idx) => {
            const reached = evalResult.stepIndex >= idx + 1 || (idx === 0 && simMonths >= 1);
            return (
              <div
                key={label}
                className={`rounded-xl border p-2.5 text-center text-[11px] font-bold transition ${
                  reached
                    ? "border-kodrati-navy bg-kodrati-navy text-white"
                    : "border-slate-200 bg-slate-50 text-slate-600"
                }`}
              >
                <span className="block text-[10px] opacity-80">Tahap {idx + 1}</span>
                <span className="mt-0.5 block leading-snug">{label}</span>
              </div>
            );
          })}
        </div>

        {/* Interactive Controls + Dynamic Consequence Box */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-800">
                <label htmlFor="arrears-slider">Simulasi tunggakan: {simMonths} bulan</label>
                <span className="tabular-nums rounded-full bg-white px-2.5 py-0.5 text-kodrati-navy shadow-xs">
                  {simMonths} / 6 bulan
                </span>
              </div>
              <input
                id="arrears-slider"
                type="range"
                min={0}
                max={6}
                step={1}
                value={simMonths}
                onChange={(e) => setSimMonths(Number(e.target.value))}
                className="mt-2.5 w-full accent-kodrati-crimson"
              />
              <div className="tabular-nums flex justify-between text-[11px] font-semibold text-slate-500">
                <span>0 bln</span>
                <span>2 bln</span>
                <span>4 bln</span>
                <span>6 bln</span>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs font-bold text-slate-800">
              <input
                type="checkbox"
                checked={simForceMajeure}
                onChange={(e) => setSimForceMajeure(e.target.checked)}
                className="h-4 w-4 accent-kodrati-blue"
              />
              <span>Ada bukti force majeure tertulis yang terverifikasi</span>
            </label>

            <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
              <p className="text-[11px] font-semibold text-slate-500">Status Keanggotaan Hasil Simulasi</p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold ${statusBadgeClass}`}>
                  {evalResult.statusLabel}
                </span>
              </div>
              <p className="mt-2 leading-relaxed text-slate-700">{evalResult.stageLabel}</p>
            </div>
          </div>

          {/* Akibatnya Box */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7">
            <h3 className="text-sm font-extrabold text-slate-900">Akibatnya pada Hak &amp; Simpanan Anggota</h3>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div
                className={`rounded-xl border p-3.5 text-xs ${
                  evalResult.forfeitedRights.length > 0
                    ? "border-rose-200 bg-rose-50/70"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <p className="font-extrabold text-slate-900">
                  {evalResult.forfeitedRights.length > 0
                    ? "Yang gugur pada tunggakan 6 bulan:"
                    : "Hak & Fasilitas Anggota:"}
                </p>
                {evalResult.forfeitedRights.length > 0 ? (
                  <ul className="mt-2 list-disc space-y-1 pl-4 font-semibold text-kodrati-crimson">
                    {evalResult.forfeitedRights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-emerald-700 font-semibold">
                    Tidak ada hak yang gugur. Hak SHU, hak suara RAT, dan fasilitas tier tetap utuh.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs">
                <p className="font-extrabold text-emerald-950">
                  Tetap milik anggota: {formatRupiah(evalResult.protectedSavingsAmount)}
                </p>
                <p className="mt-1.5 leading-relaxed text-emerald-900">
                  {evalResult.savingsProtectionNote}
                </p>
              </div>
            </div>

            {/* Draft AD/ART Redaction Block */}
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs leading-relaxed text-amber-950">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-extrabold">Draf Rumusan AD/ART (Perlindungan Simpanan)</p>
                <span className="rounded-full bg-kodrati-crimson px-2 py-0.5 text-[10px] font-extrabold text-white">
                  Perlu diputuskan
                </span>
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11.5px]">
                <li>
                  Anggota yang menunggak Simpanan Wajib 6 bulan berturut-turut tanpa bukti keadaan kahar tertulis menjadi <strong>Pasif</strong> dan dapat diberhentikan sesuai ART.
                </li>
                <li>
                  Anggota berstatus pasif dapat aktif kembali setelah melunasi tunggakan; anggota yang diberhentikan berhak menyampaikan keberatan.
                </li>
                <li>
                  Simpanan Pokok dan Simpanan Wajib yang telah disetor tetap dikembalikan sesuai ketentuan ART setelah kewajiban anggota diselesaikan.
                </li>
              </ul>
              <p className="mt-2 font-bold italic text-amber-900">{AD_ART_DRAFT_NOTE}</p>
            </div>
          </div>
        </div>

        {/* Tabel 4 Keadaan Force Majeure */}
        <div>
          <h3 className="text-sm font-extrabold text-slate-900">
            4 Keadaan Force Majeure (Kahar) yang Diakui dengan Bukti Tertulis
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2 font-bold">Keadaan Force Majeure</th>
                  <th className="pb-2 font-bold">Contoh Bukti Tertulis</th>
                  <th className="pb-2 font-bold">Perlakuan Keringanan yang Diusulkan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FORCE_MAJEURE_CATEGORIES.map((cat) => (
                  <tr key={cat.key}>
                    <td className="py-2.5 font-extrabold text-kodrati-navy">{cat.label}</td>
                    <td className="py-2.5 text-slate-700">{cat.exampleEvidence}</td>
                    <td className="py-2.5 text-emerald-800 font-semibold">{cat.reliefLabel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {myClaims.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-extrabold text-slate-900">Riwayat Pengajuan Force Majeure Anda</p>
            <div className="mt-2 space-y-2">
              {myClaims.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">
                      {c.claimType.replaceAll("_", " ")} — {c.documentRef}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {c.documentType} • {formatDateID(c.createdAt)}
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10.5px] font-bold text-kodrati-navy">
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Histori Setoran Iuran */}
      <section className="kodrati-card p-5">
        <h2 className="text-base font-extrabold text-slate-900">Histori Iuran &amp; Simpanan Anggota</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 font-bold">Referensi</th>
                <th className="pb-2.5 font-bold">Keterangan</th>
                <th className="pb-2.5 font-bold">Kanal Pembayaran</th>
                <th className="pb-2.5 font-bold">Status</th>
                <th className="pb-2.5 text-right font-bold">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="tabular-nums py-3 font-semibold text-slate-900">{t.referenceCode}</td>
                  <td className="py-3 font-medium text-slate-800">{t.title}</td>
                  <td className="py-3 text-slate-600">{t.paymentChannel.replaceAll("_", " ")}</td>
                  <td className="py-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      {t.status}
                    </span>
                  </td>
                  <td className="tabular-nums py-3 text-right font-extrabold text-emerald-700">
                    {formatRupiah(t.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <QuickActionDrawer
        mode={drawerOpen ? "SETOR" : null}
        accounts={accounts}
        defaultAccountId={simpananWajib.id}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Force Majeure Claim Submission Modal */}
      {claimModalOpen && (
        <PortalOverlay>
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={() => setClaimModalOpen(false)}
          >
            <div
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  <h2 className="text-base font-extrabold text-slate-900">
                    Ajukan Bukti Tertulis Force Majeure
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
                <div className="grid grid-cols-2 gap-2.5">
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

                <div className="grid grid-cols-2 gap-2.5">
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
                      placeholder="Misal: SK-KEL-2026-091"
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
                    placeholder="Jelaskan kondisi yang dialami dan perkiraan waktu pemulihan..."
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                  />
                </div>

                <EvidencePhotoField
                  label="Unggah Foto Dokumen Bukti Tertulis (Opsional)"
                  hint="Format JPG/PNG/WEBP — diperiksa oleh Pengelola & dapat diaudit Pengawas."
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
                  Kirim Pengajuan Keringanan Force Majeure
                </button>
              </form>
            </div>
          </div>
        </PortalOverlay>
      )}
    </div>
  );
}
