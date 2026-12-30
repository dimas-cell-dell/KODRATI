"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Building2,
  Lock,
  FileDown,
  Users,
  CheckCircle2,
  Loader2,
  MapPin,
} from "lucide-react";
import { MemberEKtaCard } from "./MemberEKtaCard";
import { SpatialCard3D } from "./spatial/SpatialCard3D";
import { DIRECTORATES, ORGANIZATION_LEADERSHIP, STAKEHOLDER_GROUPS } from "@/lib/domain";
import { formatDateID } from "@/lib/format";
import { useToast } from "./ToastProvider";

interface ProfilClientProps {
  member: {
    fullName: string;
    email: string;
    phone: string;
    memberNumber: string;
    status: string;
    tierLevel?: string;
    qrOpaqueToken: string;
    cardValidUntil: string;
    forceMajeureActive?: boolean;
    joinedAt: string;
    stakeholderLabel: string;
    stakeholderDescription: string;
    regionalUnitName: string;
    nikMasked: string;
    npwpMasked: string;
    bankName: string;
    bankAccountMasked: string;
    pdpConsentAt: string | null;
    pdpMarketingOptIn: boolean;
  };
  units: {
    id: string;
    code: string;
    name: string;
    province: string;
    city: string;
    address: string;
    isHeadquarters: boolean;
  }[];
  privacyRequests: {
    id: string;
    requestType: string;
    details: string;
    status: string;
    createdAt: string;
  }[];
}

export function ProfilClient({ member, units, privacyRequests }: ProfilClientProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [marketingOptIn, setMarketingOptIn] = useState(member.pdpMarketingOptIn);
  const [requestType, setRequestType] = useState<"UNDUH_DATA" | "KOREKSI_DATA" | "PENGADUAN_PDP">("UNDUH_DATA");
  const [requestDetails, setRequestDetails] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleToggleMarketing(nextVal: boolean) {
    setMarketingOptIn(nextVal);
    const res = await fetch("/api/privacy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "TOGGLE_MARKETING", marketingOptIn: nextVal }),
    });
    if (res.ok) {
      pushToast({
        type: "success",
        title: "Preferensi Privasi UU PDP Diperbarui",
        description: nextVal
          ? "Anda menyetujui informasi promo & pelatihan UMKM."
          : "Persetujuan komunikasi promosi dicabut.",
      });
      router.refresh();
    }
  }

  async function handlePrivacyRequest(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/privacy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SUBMIT_REQUEST",
          requestType,
          details: requestDetails,
        }),
      });
      if (res.ok) {
        pushToast({
          type: "success",
          title: "Permintaan Hak Subjek Data UU PDP Tercatat",
          description: "Petugas Pelindungan Data Pribadi (DPO) Direktorat Teknologi akan memproses maksimal 3x24 jam.",
        });
        setRequestDetails("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Profil Anggota, Privasi UU PDP & Struktur Lembaga
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Identitas keanggotaan Multi Pihak, pengelolaan hak data pribadi (UU No. 27/2022), serta bagan tata kelola resmi Koperasi KODRATI.
        </p>
      </div>

      {/* Top Grid: e-KTA + KYC Info */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <MemberEKtaCard
            fullName={member.fullName}
            memberNumber={member.memberNumber}
            joinedAt={member.joinedAt}
            stakeholderLabel={member.stakeholderLabel}
            regionalUnitName={member.regionalUnitName}
            status={member.status}
            tierLevel={member.tierLevel}
            qrOpaqueToken={member.qrOpaqueToken}
            cardValidUntil={member.cardValidUntil}
            forceMajeureActive={member.forceMajeureActive}
          />
        </div>

        <div className="kodrati-card p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-extrabold text-slate-900">Data Keanggotaan & Verifikasi KYC</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              KYC Terverifikasi
            </span>
          </div>
          <dl className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-slate-500">Nama Lengkap</dt>
              <dd className="mt-0.5 text-sm font-bold text-slate-900">{member.fullName}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-slate-500">Nomor Anggota & Unit</dt>
              <dd className="tabular-nums mt-0.5 text-sm font-bold text-slate-900">
                {member.memberNumber} • {member.regionalUnitName}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-slate-500">Kelompok Pihak Multi Pihak</dt>
              <dd className="mt-0.5 font-bold text-kodrati-navy">{member.stakeholderLabel}</dd>
              <p className="mt-0.5 text-[11px] text-slate-500">{member.stakeholderDescription}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-slate-500">NIK & NPWP (Terenkripsi / Masked)</dt>
              <dd className="tabular-nums mt-0.5 font-bold text-slate-900">
                NIK: {member.nikMasked} • NPWP: {member.npwpMasked}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-slate-500">Rekening Bank Terdaftar</dt>
              <dd className="tabular-nums mt-0.5 font-bold text-slate-900">
                {member.bankName} ({member.bankAccountMasked})
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-slate-500">Kontak Resmi</dt>
              <dd className="mt-0.5 font-bold text-slate-900">
                {member.email} • {member.phone}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Pusat Privasi UU PDP No. 27/2022 */}
      <section className="kodrati-card p-6">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Pusat Privasi & Pelindungan Data Pribadi (UU No. 27 Tahun 2022)
            </h2>
            <p className="text-xs text-slate-500">
              Persetujuan pemrosesan data tercatat sejak {member.pdpConsentAt ? formatDateID(member.pdpConsentAt, true) : "-"}.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
              <div>
                <p className="text-sm font-bold text-slate-900">Persetujuan Informasi Promo & Pelatihan</p>
                <p className="text-xs text-slate-600">
                  Anda dapat menarik persetujuan komunikasi promosi kapan saja tanpa memengaruhi hak keanggotaan.
                </p>
              </div>
              <input
                type="checkbox"
                aria-label="Toggle persetujuan komunikasi promosi"
                checked={marketingOptIn}
                onChange={(e) => handleToggleMarketing(e.target.checked)}
                className="h-5 w-5 shrink-0 accent-kodrati-blue"
              />
            </div>

            {privacyRequests.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">Riwayat Permintaan Hak Subjek Data Anda</p>
                {privacyRequests.map((r) => (
                  <div key={r.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="font-bold text-slate-900">{r.requestType.replaceAll("_", " ")}</span>
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                        {r.status}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">{r.details}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handlePrivacyRequest} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 lg:col-span-6">
            <p className="text-xs font-extrabold text-slate-900">Ajukan Permintaan Hak Data Pribadi / Pengaduan PDP</p>
            <select
              aria-label="Jenis permintaan PDP"
              value={requestType}
              onChange={(e) => setRequestType(e.target.value as typeof requestType)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold"
            >
              <option value="UNDUH_DATA">Unduh Salinan Data Pribadi (Portabilitas)</option>
              <option value="KOREKSI_DATA">Ajukan Koreksi / Pembaruan Data KYC</option>
              <option value="PENGADUAN_PDP">Kanal Pengaduan Pelindungan Data Pribadi</option>
            </select>
            <textarea
              rows={2}
              value={requestDetails}
              onChange={(e) => setRequestDetails(e.target.value)}
              placeholder="Tuliskan rincian permintaan atau koreksi data Anda..."
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-kodrati-navy px-4 text-xs font-bold text-white hover:bg-kodrati-navy-hover"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
              Kirim Permintaan UU PDP
            </button>
          </form>
        </div>
      </section>

      {/* Tentang KODRATI & Struktur Organisasi Pusat + 8 Direktorat + Unit Daerah */}
      <section className="kodrati-card p-6">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-kodrati-navy text-white">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Tentang Lembaga & Struktur Organisasi Resmi KODRATI
            </h2>
            <p className="text-xs text-slate-500">
              {ORGANIZATION_LEADERSHIP.legalName} — {ORGANIZATION_LEADERSHIP.address}
            </p>
          </div>
        </div>

        {/* 5 Kelompok Pihak */}
        <div className="mt-5">
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
            <Users className="h-4 w-4 text-kodrati-blue" />
            Model Keanggotaan Multi Pihak (5 Kelompok Pihak — Sukarela & Non-Politik)
          </h3>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {Object.values(STAKEHOLDER_GROUPS).map((g) => (
              <div key={g.code} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                <p className="font-extrabold text-kodrati-navy">{g.label}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{g.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive 3D Organizational Hierarchy Tree (Pusat + 8 Direktorat + 1 SPI + Unit Daerah) */}
        <div className="mt-6 space-y-4">
          {/* Top Governance Tier: RAT Paripurna */}
          <div className="flex flex-col items-center">
            <div className="w-full max-w-md rounded-2xl border border-kodrati-navy/30 bg-gradient-to-r from-kodrati-navy to-kodrati-navy-light px-5 py-3.5 text-center text-white shadow-[0_12px_26px_-10px_rgba(10,34,64,0.42)]">
              <p className="text-xs font-extrabold tracking-wide text-kodrati-gold-light">
                OTORITAS TERTINGGI LEMBAGA
              </p>
              <p className="mt-0.5 text-sm font-extrabold">
                Rapat Anggota Paripurna (RAT) & 5 Kelompok Pihak
              </p>
            </div>
            <div className="h-5 w-0.5 bg-slate-300" aria-hidden="true" />
          </div>

          {/* Tier 2: Pembina | Pengawas & SPI | Pengurus Eksekutif Inti */}
          <div className="relative grid grid-cols-1 gap-4 lg:grid-cols-3">
            <SpatialCard3D
              maxTilt={3}
              surfaceClassName="kodrati-card h-full p-4"
            >
              <p className="text-xs font-extrabold text-slate-900">Pembina / Penasihat</p>
              {ORGANIZATION_LEADERSHIP.pembina.map((p) => (
                <div key={p.name} className="mt-2 text-xs">
                  <p className="font-bold text-kodrati-navy">{p.name}</p>
                  <p className="text-[11px] text-slate-500">{p.role}</p>
                </div>
              ))}
            </SpatialCard3D>

            <SpatialCard3D
              maxTilt={3}
              surfaceClassName="rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50/70 to-white p-4 shadow-[0_8px_22px_-10px_rgba(15,118,110,0.22)] h-full"
            >
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Pengawas Independen & 1 SPI
              </p>
              <div className="mt-2 space-y-1.5 text-xs">
                {ORGANIZATION_LEADERSHIP.pengawas.map((p) => (
                  <div key={p.name}>
                    <span className="font-bold text-slate-900">{p.name}</span>{" "}
                    <span className="text-[11px] text-slate-600">({p.role})</span>
                  </div>
                ))}
                <p className="pt-1 text-[11px] font-semibold text-emerald-800">
                  SPI melapor langsung ke Pengawas & RAT (independen dari Ketua/Direktur).
                </p>
              </div>
            </SpatialCard3D>

            <SpatialCard3D
              maxTilt={3}
              surfaceClassName="kodrati-card h-full p-4"
            >
              <p className="text-xs font-extrabold text-slate-900">Pengurus Eksekutif Inti (Pusat)</p>
              <div className="mt-2 space-y-1 text-xs">
                {ORGANIZATION_LEADERSHIP.pengurusInti.map((p) => (
                  <div key={p.name} className="flex justify-between gap-2">
                    <span className="font-bold text-slate-900">{p.name}</span>
                    <span className="text-[11px] text-slate-500">{p.role}</span>
                  </div>
                ))}
              </div>
            </SpatialCard3D>
          </div>

          <div className="flex justify-center" aria-hidden="true">
            <div className="h-5 w-0.5 bg-slate-300" />
          </div>

          {/* Tier 3: 8 Direktorat Operasional Pusat */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
            <h3 className="text-xs font-extrabold text-slate-800">
              8 Direktorat Operasional Pusat (Pelaksana Harian)
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {DIRECTORATES.map((d) => (
                <SpatialCard3D
                  key={d.key}
                  maxTilt={3}
                  surfaceClassName="kodrati-card kodrati-card-interactive h-full p-3.5 text-xs"
                >
                  <p className="tabular-nums text-[10px] font-bold text-kodrati-blue">{d.code}</p>
                  <p className="mt-0.5 font-extrabold text-slate-900">{d.name}</p>
                  <p className="mt-1 font-bold text-kodrati-navy">Kepala: {d.head}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{d.mandate}</p>
                </SpatialCard3D>
              ))}
            </div>
          </div>

          <div className="flex justify-center" aria-hidden="true">
            <div className="h-5 w-0.5 bg-slate-300" />
          </div>

          {/* Tier 4: Kantor Pusat & Unit Koperasi Daerah */}
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
              <MapPin className="h-4 w-4 text-kodrati-crimson" aria-hidden="true" />
              Jaringan Kantor Pusat & Unit Koperasi Daerah
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {units.map((u) => (
                <SpatialCard3D
                  key={u.id}
                  maxTilt={3}
                  surfaceClassName="kodrati-card kodrati-card-interactive h-full bg-slate-50/70 p-3.5 text-xs"
                >
                  <span className="tabular-nums rounded-md bg-kodrati-navy px-2 py-0.5 text-[10px] font-bold text-white">
                    {u.code}
                  </span>
                  <p className="mt-2 font-extrabold text-slate-900">{u.name}</p>
                  <p className="mt-1 text-[11px] text-slate-600">{u.address}</p>
                </SpatialCard3D>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
