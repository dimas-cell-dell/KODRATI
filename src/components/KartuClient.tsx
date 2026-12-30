"use client";

import React, { useState } from "react";
import {
  CreditCard,
  ShieldCheck,
  AlertTriangle,
  QrCode,
  CheckCircle2,
  Loader2,
  Lock,
  Info,
} from "lucide-react";
import { MemberEKtaCard } from "./MemberEKtaCard";
import { MEMBER_TIER_LIST, MemberTierCode } from "@/lib/domain";
import { formatRupiah } from "@/lib/format";
import { useToast } from "./ToastProvider";

interface KartuClientProps {
  member: {
    fullName: string;
    memberNumber: string;
    joinedAt: string;
    stakeholderLabel: string;
    regionalUnitName: string;
    status: string;
    tierLevel: string;
    qrOpaqueToken: string;
    cardValidUntil: string;
    forceMajeureActive: boolean;
    collateralPlacementAmount: number;
  };
}

const QR_SCAN_STEPS = [
  { step: "1", title: "Tunjukkan", desc: "Anggota membuka sisi belakang e-KTA di aplikasi" },
  { step: "2", title: "Pindai", desc: "Petugas toko memindai QR token acak non-PII" },
  { step: "3", title: "Periksa Status", desc: "Server mengembalikan status aktif & tier anggota" },
  { step: "4", title: "Catat Transaksi", desc: "Belanja/jasa dicatat langsung atas nama anggota" },
  { step: "5", title: "Masuk Jasa Usaha", desc: "Otomatis menambah perhitungan SHU tahun berjalan" },
];

export function KartuClient({ member }: KartuClientProps) {
  const { pushToast } = useToast();
  const [previewTier, setPreviewTier] = useState<MemberTierCode>(
    (member.tierLevel as MemberTierCode) || "CLASSIC"
  );
  const [verifyingQr, setVerifyingQr] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{
    memberName: string;
    memberNumber: string;
    status: string;
    tierName: string;
    storeName: string;
    estimatedShu: number;
    privacyNote: string;
  } | null>(null);

  const selectedTierSpec =
    MEMBER_TIER_LIST.find((t) => t.code === previewTier) ?? MEMBER_TIER_LIST[0];

  async function handleSimulateQrScan() {
    setVerifyingQr(true);
    try {
      const res = await fetch("/api/kta/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          qrOpaqueToken: member.qrOpaqueToken,
          selfPreview: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Verifikasi QR Gagal", description: data.error });
        return;
      }
      setVerifyResult(data.verification);
      pushToast({
        type: "success",
        title: "QR Token Non-PII Terverifikasi Server",
        description: `${data.verification.memberName} (${data.verification.tierName}) — Status ${data.verification.status}.`,
      });
    } finally {
      setVerifyingQr(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Kartu Anggota Digital (e-KTA) &amp; 4 Tier
            </h1>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
              Skema Pembiayaan: Menunggu keputusan rapat
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            4 warna kartu resmi sesuai tier, sisi belakang ber-QR token acak non-PII (UU PDP), dan ruang logo mitra e-money kelak.
          </p>
        </div>
      </div>

      {/* Main Card Showcase + 4-Tier Preview Switcher (Demo 4) */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="kodrati-card space-y-4 p-5 xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-slate-900">
              Pratinjau 4 Warna KTA Resmi
            </h2>
            <span className="text-[11px] font-bold text-slate-500">
              Tier Anda: {member.tierLevel}
            </span>
          </div>

          {/* 4-Tier Preview Switcher */}
          <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-slate-100 p-1">
            {MEMBER_TIER_LIST.map((t) => {
              const active = previewTier === t.code;
              return (
                <button
                  key={t.code}
                  type="button"
                  onClick={() => setPreviewTier(t.code)}
                  className={`rounded-lg py-2 text-[11px] font-extrabold transition ${
                    active
                      ? "bg-kodrati-navy text-white shadow-xs"
                      : "text-slate-700 hover:bg-white/80"
                  }`}
                >
                  Tier {t.order}
                  <span className="block text-[9.5px] font-semibold opacity-85">{t.shortName}</span>
                </button>
              );
            })}
          </div>

          <div className="mx-auto max-w-[400px]">
            <MemberEKtaCard
              fullName={member.fullName}
              memberNumber={member.memberNumber}
              joinedAt={member.joinedAt}
              stakeholderLabel={member.stakeholderLabel}
              regionalUnitName={member.regionalUnitName}
              status={member.status}
              tierLevel={previewTier}
              qrOpaqueToken={member.qrOpaqueToken}
              cardValidUntil={member.cardValidUntil}
              forceMajeureActive={member.forceMajeureActive}
              showFlipToggleBar
            />
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-xs text-slate-700">
            <p className="flex items-center gap-1.5 font-extrabold text-kodrati-navy">
              <Lock className="h-3.5 w-3.5 text-kodrati-blue" />
              Privasi QR e-KTA (UU PDP No. 27/2022)
            </p>
            <p className="mt-0.5 text-[11.5px] leading-relaxed">
              QR di sisi belakang <strong>tidak menyimpan nama, NIK, atau status secara plaintext</strong>. QR hanya memuat token acak; data anggota dibuka lewat server berdasarkan hak akses petugas.
            </p>
          </div>
        </div>

        {/* Selected Tier Spec + Risk & Non-KSP Disclosure */}
        <div className="kodrati-card flex flex-col justify-between space-y-5 p-6 xl:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-kodrati-navy text-white">
                  <CreditCard className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {selectedTierSpec.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Gaya kartu resmi: {selectedTierSpec.cardStyle.replaceAll("-", " ")}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-kodrati-crimson px-3 py-1 text-[11px] font-extrabold text-white">
                {selectedTierSpec.decisionStatus}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold text-slate-500">Syarat Tier</p>
                <p className="mt-1 text-xs font-extrabold text-slate-900">
                  {selectedTierSpec.requirement}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold text-slate-500">
                  Usulan Batas Atas Plafon Pembiayaan Mitra
                </p>
                <p className="tabular-nums mt-1 text-base font-extrabold text-kodrati-navy">
                  {formatRupiah(selectedTierSpec.proposedCeiling)}
                </p>
                <p className="mt-0.5 text-[10.5px] font-semibold text-slate-600">
                  Batas atas, bukan hak otomatis
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold text-slate-500">Penempatan Jaminan</p>
                <p className="tabular-nums mt-1 text-sm font-extrabold text-slate-900">
                  {selectedTierSpec.collateralAmount > 0
                    ? `${formatRupiah(selectedTierSpec.collateralAmount)} (${selectedTierSpec.coverageRatio}% dari plafon)`
                    : "Tidak disyaratkan"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold text-slate-500">Keterangan Penilaian</p>
                <p className="mt-1 text-xs font-bold text-emerald-800">
                  {selectedTierSpec.note}
                </p>
              </div>
            </div>

            {/* Risk Warning for Gold (2%) & Platinum (5%) */}
            {selectedTierSpec.riskWarning && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs leading-relaxed text-rose-950">
                <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-kodrati-crimson" />
                <div>
                  <p className="font-extrabold">Peringatan Risiko Cakupan Jaminan 2–5%</p>
                  <p className="mt-0.5">{selectedTierSpec.riskWarning}</p>
                </div>
              </div>
            )}

            {/* Non-KSP Mandatory Guardrail Box */}
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/75 p-4 text-xs leading-relaxed text-amber-950">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-extrabold">
                  Pembiayaan Dilayani Mitra atau KSP Berizin (Tidak Disetujui di Aplikasi KODRATI)
                </p>
                <p>
                  KODRATI adalah <strong>Koperasi Pemasaran Multi Pihak</strong>, bukan KSP dan bukan bank. Plafon tier adalah <strong>batas atas, bukan hak otomatis</strong>; setiap pengajuan tetap dinilai kelayakan oleh mitra lembaga pembiayaan atau KSP berizin. Istilah resmi yang digunakan adalah <strong>penempatan jaminan</strong> (bukan deposito).
                </p>
              </div>
            </div>
          </div>

          {/* 4-Tier Comparison Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2 font-bold">Tier</th>
                  <th className="pb-2 font-bold">Syarat Utama</th>
                  <th className="pb-2 text-right font-bold">Usulan Plafon</th>
                  <th className="pb-2 text-right font-bold">Penempatan Jaminan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MEMBER_TIER_LIST.map((t) => (
                  <tr
                    key={t.code}
                    onClick={() => setPreviewTier(t.code)}
                    className={`cursor-pointer transition hover:bg-slate-50 ${
                      previewTier === t.code ? "bg-blue-50/60" : ""
                    }`}
                  >
                    <td className="py-2.5 font-extrabold text-kodrati-navy">{t.name}</td>
                    <td className="py-2.5 text-slate-700">{t.requirement}</td>
                    <td className="tabular-nums py-2.5 text-right font-bold text-slate-900">
                      {formatRupiah(t.proposedCeiling)}
                    </td>
                    <td className="tabular-nums py-2.5 text-right font-semibold text-slate-700">
                      {t.collateralAmount > 0
                        ? `${formatRupiah(t.collateralAmount)} (${t.coverageRatio}%)`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5-Step QR Scan Flow + Live Server Verification Widget */}
      <section className="kodrati-card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <QrCode className="h-5 w-5 text-kodrati-navy" aria-hidden="true" />
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Alur 5 Langkah Pindai QR KTA di Toko &amp; Jasa Anggota
              </h2>
              <p className="text-xs text-slate-500">
                Menguji verifikasi token acak non-PII langsung ke endpoint server terautentikasi.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={verifyingQr}
            onClick={handleSimulateQrScan}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-kodrati-navy px-4 text-xs font-extrabold text-white hover:bg-kodrati-navy-hover disabled:opacity-60"
          >
            {verifyingQr ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <QrCode className="h-4 w-4" />
            )}
            Simulasi Verifikasi QR Toko
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
          {QR_SCAN_STEPS.map((s) => (
            <div key={s.step} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-kodrati-crimson text-[11px] font-extrabold text-white">
                {s.step}
              </span>
              <p className="mt-2 font-extrabold text-slate-900">{s.title}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-600">{s.desc}</p>
            </div>
          ))}
        </div>

        {verifyResult && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4 text-xs text-emerald-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 font-extrabold">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                Hasil Verifikasi Server QR Non-PII
              </p>
              <span className="tabular-nums rounded-full bg-white px-2.5 py-0.5 font-bold text-emerald-800">
                {verifyResult.memberNumber}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div>
                <p className="text-[10.5px] text-emerald-800">Anggota</p>
                <p className="font-extrabold">{verifyResult.memberName}</p>
              </div>
              <div>
                <p className="text-[10.5px] text-emerald-800">Status &amp; Tier</p>
                <p className="font-extrabold">
                  {verifyResult.status} • {verifyResult.tierName}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] text-emerald-800">Toko Cabang</p>
                <p className="font-extrabold">{verifyResult.storeName}</p>
              </div>
              <div>
                <p className="text-[10.5px] text-emerald-800">Perkiraan SHU</p>
                <p className="tabular-nums font-extrabold">
                  {formatRupiah(verifyResult.estimatedShu)}
                </p>
              </div>
            </div>
            <p className="mt-2 flex items-center gap-1 text-[11px] text-emerald-900">
              <Info className="h-3.5 w-3.5 shrink-0" />
              {verifyResult.privacyNote}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
