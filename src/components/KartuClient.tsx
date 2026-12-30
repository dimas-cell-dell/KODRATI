"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  QrCode,
  CheckCircle2,
  Loader2,
  Lock,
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
  { step: "1", title: "Tunjukkan", desc: "Buka sisi belakang e-KTA" },
  { step: "2", title: "Pindai", desc: "Petugas pindai QR non-PII" },
  { step: "3", title: "Periksa", desc: "Server cek status & tier" },
  { step: "4", title: "Catat", desc: "Transaksi atas nama anggota" },
  { step: "5", title: "SHU", desc: "Masuk hitungan Jasa Usaha" },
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
        title: "QR Token Non-PII Terverifikasi",
        description: `${data.verification.memberName} (${data.verification.tierName}) — ${data.verification.status}.`,
      });
    } finally {
      setVerifyingQr(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold tracking-tight text-kodrati-navy sm:text-2xl">
        Kartu anggota
      </h1>

      {/* Main Card + 4-Tier Selector + Spec Card (Exact Slide 46 Flow!) */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-3.5 xl:col-span-5">
          <div className="mx-auto max-w-[420px]">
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

          {/* 4-Tier Switcher (Exact Slide 46: Tier 1 | Tier 2 | Tier 3 | Tier 4) */}
          <div className="mx-auto grid max-w-[420px] grid-cols-4 gap-2">
            {MEMBER_TIER_LIST.map((t) => {
              const active = previewTier === t.code;
              return (
                <button
                  key={t.code}
                  type="button"
                  onClick={() => setPreviewTier(t.code)}
                  className={`h-10 rounded-xl text-xs font-extrabold transition ${
                    active
                      ? "bg-kodrati-navy text-white shadow-xs"
                      : "border border-slate-200 bg-white text-kodrati-navy hover:bg-slate-50"
                  }`}
                >
                  Tier {t.order}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Tier Spec Card (Exact Slide 46 Clarity!) */}
        <div className="space-y-3.5 xl:col-span-7">
          <div className="kodrati-card space-y-3 p-4 sm:p-5 text-xs sm:text-sm">
            <h2 className="text-base font-extrabold text-kodrati-navy">
              {selectedTierSpec.name}
            </h2>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-slate-500">Syarat</span>
                <span className="text-right font-extrabold text-kodrati-navy">
                  {selectedTierSpec.requirement}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-slate-500">Plafon usulan</span>
                <span className="tabular-nums font-extrabold text-kodrati-navy">
                  {formatRupiah(selectedTierSpec.proposedCeiling)}
                </span>
              </div>
              {selectedTierSpec.collateralAmount > 0 && (
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-slate-500">Penempatan jaminan</span>
                  <span className="tabular-nums font-extrabold text-kodrati-crimson">
                    {formatRupiah(selectedTierSpec.collateralAmount)} ({selectedTierSpec.coverageRatio}%)
                  </span>
                </div>
              )}
            </div>

            <p className="text-xs leading-relaxed text-slate-600">
              Pembiayaan dilayani mitra atau KSP berizin. Plafon adalah batas atas, bukan hak otomatis.
            </p>

            <div className="inline-block rounded-lg bg-amber-50 px-3 py-1.5 text-[11px] font-extrabold text-amber-900">
              {selectedTierSpec.decisionStatus}
            </div>

            {selectedTierSpec.riskWarning && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-relaxed text-rose-950">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-kodrati-crimson" />
                <p>{selectedTierSpec.riskWarning}</p>
              </div>
            )}
          </div>

          {/* Non-PII QR Security & Verification Widget */}
          <div className="kodrati-card space-y-3 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-kodrati-blue" />
                <h2 className="text-sm font-extrabold text-kodrati-navy">
                  Verifikasi QR Non-PII di Toko (UU PDP)
                </h2>
              </div>
              <button
                type="button"
                disabled={verifyingQr}
                onClick={handleSimulateQrScan}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-kodrati-navy px-3.5 text-xs font-extrabold text-white hover:bg-kodrati-navy-hover disabled:opacity-60"
              >
                {verifyingQr ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <QrCode className="h-3.5 w-3.5" />
                )}
                Simulasi Pindai QR
              </button>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {QR_SCAN_STEPS.map((s) => (
                <div key={s.step} className="rounded-xl bg-slate-50 p-2 text-center">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-kodrati-crimson text-[10px] font-extrabold text-white">
                    {s.step}
                  </span>
                  <p className="mt-1 truncate text-[10px] font-extrabold text-slate-800">{s.title}</p>
                </div>
              ))}
            </div>

            {verifyResult && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/75 p-3 text-xs text-emerald-950">
                <p className="flex items-center gap-1.5 font-extrabold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  {verifyResult.memberName} ({verifyResult.memberNumber}) — {verifyResult.status}
                </p>
                <p className="tabular-nums mt-1 text-[11px]">
                  {verifyResult.tierName} • {verifyResult.storeName} • SHU{" "}
                  {formatRupiah(verifyResult.estimatedShu)}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
