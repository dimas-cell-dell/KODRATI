"use client";

import React from "react";
import Link from "next/link";
import {
  Store,
  BriefcaseBusiness,
  PackagePlus,
  Wallet,
  CalendarCheck2,
  PieChart,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  CalendarDays,
  ShoppingBag,
  AlertTriangle,
  Truck,
} from "lucide-react";
import { MemberEKtaCard } from "./MemberEKtaCard";
import { AnimatedNumber } from "./spatial/AnimatedNumber";
import { VolumetricProgress3D } from "./charts3d/VolumetricProgress3D";
import { formatRupiah } from "@/lib/format";
import { getMemberTier, STORE_EVALUATION_NOTE } from "@/lib/domain";

interface HomeDashboardProps {
  member: {
    firstName: string;
    fullName: string;
    memberNumber: string;
    joinedAt: string;
    stakeholderLabel: string;
    regionalUnitName: string;
    status: string;
    tierLevel: string;
    qrOpaqueToken: string;
    cardValidUntil: string;
    arrearsMonths: number;
    forceMajeureActive: boolean;
    annualTransactionVolume: number;
  };
  summary: {
    simpananPokok: number;
    simpananWajib: number;
    totalSimpanan: number;
    estimatedShu: number;
    shuJasaUsaha: number;
    shuJasaModal: number;
  };
  myOrders: {
    id: string;
    code: string;
    kind: "TOKO" | "JASA";
    title: string;
    compactMeta: string;
    amount: number;
    statusLabel: string;
    storeTier: string;
    createdAt: string;
  }[];
  agendas: {
    id: string;
    title: string;
    category: string;
    dateLabel: string;
    location: string;
    imageUrl: string;
  }[];
  featuredProject: {
    id: string;
    title: string;
    targetAmount: number;
    collectedAmount: number;
  } | null;
}

const COOPERATIVE_QUICK_ACTIONS = [
  {
    href: "/marketplace",
    label: "Belanja di toko",
    sub: "Kota • Provinsi • Nasional",
    icon: Store,
    circle: "bg-kodrati-crimson text-white shadow-[0_6px_14px_rgba(220,38,38,0.28)]",
  },
  {
    href: "/jasa",
    label: "Pesan jasa",
    sub: "Travel • EO • Bimbel • PPIU",
    icon: BriefcaseBusiness,
    circle: "bg-kodrati-blue text-white shadow-[0_6px_14px_rgba(37,99,235,0.28)]",
  },
  {
    href: "/marketplace?tab=titip",
    label: "Titip produk",
    sub: "Kurasi UMKM ke Toko",
    icon: PackagePlus,
    circle: "bg-kodrati-teal text-white shadow-[0_6px_14px_rgba(15,118,110,0.28)]",
  },
  {
    href: "/simpanan",
    label: "Iuran saya",
    sub: "Pokok & Wajib Anggota",
    icon: Wallet,
    circle: "bg-kodrati-gold-bright text-white shadow-[0_6px_14px_rgba(245,158,11,0.28)]",
  },
];

export function HomeDashboardClient({
  member,
  summary,
  myOrders,
  agendas,
  featuredProject,
}: HomeDashboardProps) {
  const tierSpec = getMemberTier(member.tierLevel);
  const projectPct = featuredProject
    ? Math.min(
        100,
        Math.round(
          (featuredProject.collectedAmount / Math.max(featuredProject.targetAmount, 1)) * 100
        )
      )
    : 68;
  const ratAgenda = agendas.find((a) => a.category === "RAT") ?? agendas[0];

  return (
    <div className="space-y-5">
      {/* ========================================================================
          MOBILE BERANDA (EXACT PDF SLIDE 43 — ZERO OVERLAP, CLEAN & SCANNABLE)
         ======================================================================== */}
      <div className="space-y-4 lg:hidden">
        {/* Navy Member Summary Card */}
        <section
          aria-label="Ringkasan Anggota"
          className="rounded-2xl bg-kodrati-navy p-4 text-white shadow-md"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold leading-tight text-white">
                Halo, {member.firstName}
              </h1>
              <p className="mt-0.5 truncate text-xs font-medium text-slate-300">
                {tierSpec.name}, {member.regionalUnitName.replace(/^Cabang Kota\s+/i, "Cabang ")}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-200 ring-1 ring-emerald-400/35">
              {member.forceMajeureActive
                ? "Keringanan"
                : member.status === "ACTIVE"
                  ? "Aktif"
                  : member.status}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/12 pt-3.5">
            <Link href="/simpanan" className="min-w-0">
              <p className="text-[11px] font-medium text-slate-300">Simpanan saya</p>
              <p className="tabular-nums mt-0.5 truncate text-lg font-extrabold text-white">
                {formatRupiah(summary.totalSimpanan)}
              </p>
            </Link>
            <Link href="/shu" className="min-w-0">
              <p className="text-[11px] font-medium text-slate-300">Perkiraan SHU</p>
              <p className="tabular-nums mt-0.5 truncate text-lg font-extrabold text-kodrati-gold-light">
                {formatRupiah(summary.estimatedShu)}
              </p>
            </Link>
          </div>
        </section>

        {/* 2x2 Cooperative Action Buttons (Exact Slide 43 Hierarchy) */}
        <section aria-label="Aksi Cepat Koperasi" className="grid grid-cols-2 gap-2.5">
          <Link
            href="/marketplace"
            className="flex h-11 items-center justify-center rounded-xl bg-kodrati-crimson px-3 text-xs font-extrabold text-white shadow-xs transition active:scale-[0.97]"
          >
            Belanja di toko
          </Link>
          <Link
            href="/jasa"
            className="flex h-11 items-center justify-center rounded-xl bg-kodrati-navy px-3 text-xs font-extrabold text-white shadow-xs transition active:scale-[0.97]"
          >
            Pesan jasa
          </Link>
          <Link
            href="/marketplace?tab=titip"
            className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-extrabold text-kodrati-navy shadow-xs transition active:scale-[0.97]"
          >
            Titip produk
          </Link>
          <Link
            href="/simpanan"
            className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-extrabold text-kodrati-navy shadow-xs transition active:scale-[0.97]"
          >
            Iuran saya
          </Link>
        </section>

        {/* Pesanan saya (Mobile) */}
        <section aria-label="Pesanan saya" className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-kodrati-navy">Pesanan saya</h2>
            <Link
              href="/marketplace?tab=pesanan"
              className="text-xs font-bold text-kodrati-blue"
            >
              Lihat semua
            </Link>
          </div>

          {myOrders.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-500 shadow-xs">
              Belum ada pesanan. Mulai dari toko atau jasa anggota.
            </div>
          ) : (
            <div className="space-y-2">
              {myOrders.slice(0, 3).map((ord) => (
                <Link
                  key={ord.id}
                  href={ord.kind === "JASA" ? "/jasa" : "/marketplace?tab=pesanan"}
                  className="block rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs transition active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums text-xs font-extrabold text-kodrati-navy">
                      {ord.code}
                    </span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10.5px] font-bold text-kodrati-blue">
                      {ord.statusLabel}
                    </span>
                  </div>
                  <p className="tabular-nums mt-1 truncate text-xs text-slate-600">
                    {ord.compactMeta}
                    {ord.amount > 0 ? `, ${formatRupiah(ord.amount)}` : ""}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Agenda (Mobile — Exact Slide 43 Card) */}
        {ratAgenda && (
          <section aria-label="Agenda Koperasi" className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-kodrati-navy">Agenda</h2>
              <Link href="/program" className="text-xs font-bold text-kodrati-blue">
                Lihat semua
              </Link>
            </div>
            <Link
              href="/program"
              className="block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="aspect-[16/7.5] w-full overflow-hidden bg-slate-100">
                <img
                  src={ratAgenda.imageUrl || "/images/programs/rapat-anggota.jpg"}
                  alt={ratAgenda.title}
                  className="kodrati-photo-vivid h-full w-full object-cover"
                />
              </div>
              <div className="p-3.5">
                <p className="text-sm font-extrabold text-kodrati-navy">
                  Rapat Anggota Tahunan
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Penetapan SHU dan rencana kerja
                </p>
              </div>
            </Link>
          </section>
        )}
      </div>

      {/* ========================================================================
          DESKTOP BERANDA (lg+ — HERO NUSANTARA + 4 KPI + 3 PILAR + PESANAN & AGENDA)
         ======================================================================== */}
      <div className="hidden space-y-5 lg:block">
        <div>
          <section
            aria-label="Ringkasan Keanggotaan dan Aksi Cepat Koperasi"
            className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-kodrati-navy px-7 pt-5 pb-16 shadow-[0_8px_28px_rgba(15,23,42,0.08)]"
          >
            <img
              src="/images/hero-nusantara.jpg"
              alt=""
              aria-hidden="true"
              className="kodrati-photo-hero pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_42%]"
            />
            <div aria-hidden="true" className="scrim-hero-bright pointer-events-none absolute inset-0" />

            <div className="relative z-10 grid grid-cols-12 items-center gap-6">
              <div className="col-span-5">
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
                  showFlipToggleBar={false}
                />
              </div>

              <div className="col-span-7 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-kodrati-navy drop-shadow-[0_1px_2px_rgba(255,255,255,0.92)]">
                      Halo, {member.firstName}!
                    </h1>
                    <p className="mt-1 text-sm font-extrabold text-kodrati-navy drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]">
                      {tierSpec.name} • {member.regionalUnitName}
                    </p>
                  </div>

                  <div className="grid min-w-[290px] grid-cols-2 gap-2.5">
                    <Link
                      href="/simpanan"
                      className="rounded-xl border border-white/90 bg-white/96 px-3.5 py-2.5 shadow-sm transition hover:bg-white"
                    >
                      <p className="text-[11px] font-bold text-slate-500">Simpanan Saya</p>
                      <p className="tabular-nums mt-0.5 text-base font-extrabold text-kodrati-navy">
                        <AnimatedNumber value={summary.totalSimpanan} format="rupiah" />
                      </p>
                      <p className="text-[10px] font-semibold text-emerald-700">Pokok + Wajib</p>
                    </Link>
                    <Link
                      href="/shu"
                      className="rounded-xl border border-amber-200/90 bg-amber-50/95 px-3.5 py-2.5 shadow-sm transition hover:bg-amber-50"
                    >
                      <p className="text-[11px] font-bold text-amber-900">Perkiraan SHU</p>
                      <p className="tabular-nums mt-0.5 text-base font-extrabold text-kodrati-crimson">
                        <AnimatedNumber value={summary.estimatedShu} format="rupiah" />
                      </p>
                      <p className="text-[10px] font-semibold text-amber-800">Angka contoh RAT</p>
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  {COOPERATIVE_QUICK_ACTIONS.map((action) => {
                    const Icon = action.icon;
                    return (
                      <Link
                        key={action.href}
                        href={action.href}
                        className="group flex min-h-[94px] flex-col items-center justify-center rounded-2xl border border-white/90 bg-white/96 p-3 text-center shadow-[0_6px_18px_rgba(15,23,42,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_24px_rgba(15,23,42,0.16)]"
                      >
                        <span
                          className={`flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105 ${action.circle}`}
                        >
                          <Icon className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
                        </span>
                        <span className="mt-2 text-[13px] font-bold text-slate-900">
                          {action.label}
                        </span>
                        <span className="mt-0.5 text-[10px] font-medium text-slate-500">
                          {action.sub}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 4 Overlapping KPI Cards (Desktop Only) */}
          <section
            aria-label="Ringkasan Modal dan Hak Anggota"
            className="relative z-20 mx-5 -mt-10 grid grid-cols-4 gap-3.5"
          >
            <Link
              href="/simpanan"
              className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white px-4 py-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-kodrati-blue">
                <Wallet className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-500">Simpanan Pokok</p>
                <p className="mt-0.5 truncate text-[19px] font-extrabold text-slate-900">
                  <AnimatedNumber value={summary.simpananPokok} format="rupiah" />
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Sekali saat mendaftar
                </p>
              </div>
            </Link>

            <Link
              href="/simpanan"
              className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white px-4 py-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <CalendarCheck2 className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-500">Simpanan Wajib</p>
                <p className="mt-0.5 truncate text-[19px] font-extrabold text-slate-900">
                  <AnimatedNumber value={summary.simpananWajib} format="rupiah" />
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                  {member.arrearsMonths > 0 ? (
                    <>
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span className="text-amber-700">Tunggakan {member.arrearsMonths} bulan</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      Rp 10.000/bln • Lancar
                    </>
                  )}
                </p>
              </div>
            </Link>

            <Link
              href="/shu"
              className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white px-4 py-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-50 text-kodrati-amber">
                <PieChart className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-500">Perkiraan SHU</p>
                <p className="mt-0.5 truncate text-[19px] font-extrabold text-kodrati-navy">
                  <AnimatedNumber value={summary.estimatedShu} format="rupiah" />
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-kodrati-blue">
                  Simulasi &amp; rincian
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </p>
              </div>
            </Link>

            <Link
              href="/kartu"
              className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white px-4 py-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-50 text-kodrati-crimson">
                <CreditCard className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-500">Tier &amp; Status KTA</p>
                <p className="mt-0.5 truncate text-[19px] font-extrabold text-kodrati-navy">
                  {tierSpec.name}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-kodrati-crimson">
                  Lihat KTA &amp; Syarat Tier
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </p>
              </div>
            </Link>
          </section>
        </div>

        {/* 3 Photo-Blend Ecosystem Pillars */}
        <section
          aria-label="Pilar Ekosistem Koperasi Pemasaran KODRATI"
          className="grid grid-cols-3 gap-4"
        >
          <article className="group relative flex min-h-[192px] flex-col justify-between overflow-hidden rounded-2xl border border-emerald-900/15 bg-kodrati-teal p-5 text-white shadow-sm transition-shadow hover:shadow-lg">
            <img
              src="/images/showcase-marketplace.jpg"
              alt="Toko Koperasi KODRATI"
              className="kodrati-photo-vivid absolute inset-0 h-full w-full object-cover object-[72%_center] transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div aria-hidden="true" className="scrim-marketplace absolute inset-0" />
            <div className="relative z-10 max-w-[64%]">
              <div className="flex items-start gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-kodrati-teal">
                  <Store className="h-4.5 w-4.5" />
                </span>
                <h2 className="text-[14.5px] font-extrabold leading-tight text-white">
                  TOKO KOPERASI
                  <br />
                  KOTA • PROVINSI • NASIONAL
                </h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-emerald-50">
                Pasarkan produk UMKM anggota bertahap dari kota hingga nasional.
              </p>
            </div>
            <div className="relative z-10 mt-4 flex items-center gap-2">
              <Link
                href="/marketplace"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-kodrati-crimson px-4 py-2 text-xs font-bold text-white hover:bg-kodrati-crimson-hover"
              >
                Buka Toko
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/marketplace?tab=titip"
                className="inline-flex min-h-[38px] items-center rounded-xl bg-white/20 px-3 py-2 text-xs font-bold text-white backdrop-blur-xs hover:bg-white/30"
              >
                Titip Produk
              </Link>
            </div>
          </article>

          <article className="group relative flex min-h-[192px] flex-col justify-between overflow-hidden rounded-2xl border border-amber-200/70 bg-amber-50 p-5 shadow-sm transition-shadow hover:shadow-lg">
            <img
              src="/images/showcase-crowdfunding.jpg"
              alt="Jasa Milik Anggota KODRATI"
              className="kodrati-photo-vivid absolute inset-0 h-full w-full object-cover object-[72%_center] transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div aria-hidden="true" className="scrim-crowdfunding absolute inset-0" />
            <div className="relative z-10 max-w-[64%]">
              <div className="flex items-start gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-kodrati-amber">
                  <BriefcaseBusiness className="h-4.5 w-4.5" />
                </span>
                <h2 className="text-[14.5px] font-extrabold leading-tight text-kodrati-navy">
                  JASA MILIK ANGGOTA
                  <br />
                  TRAVEL • EO • BIMBEL • PPIU
                </h2>
              </div>
              <p className="mt-2 text-xs font-medium leading-relaxed text-slate-700">
                Layanan jasa anggota berizin terverifikasi. Komisi masuk SHU.
              </p>
            </div>
            <div className="relative z-10 mt-4">
              <Link
                href="/jasa"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-kodrati-amber px-4 py-2 text-xs font-bold text-white hover:bg-kodrati-amber-hover"
              >
                Jelajahi Jasa
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>

          <article className="group relative flex min-h-[192px] flex-col justify-between overflow-hidden rounded-2xl border border-sky-200/80 bg-sky-50 p-5 shadow-sm transition-shadow hover:shadow-lg">
            <img
              src="/images/showcase-program.jpg"
              alt="Program dan RAT KODRATI"
              className="kodrati-photo-vivid absolute inset-0 h-full w-full object-cover object-[72%_center] transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div aria-hidden="true" className="scrim-program absolute inset-0" />
            <div className="relative z-10 max-w-[64%]">
              <div className="flex items-start gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-kodrati-blue">
                  <CalendarDays className="h-4.5 w-4.5" />
                </span>
                <h2 className="text-[14.5px] font-extrabold leading-tight text-kodrati-navy">
                  PROGRAM, RAT
                  <br />
                  &amp; PROYEK BERSAMA
                </h2>
              </div>
              <p className="mt-2 text-xs font-medium leading-relaxed text-slate-700">
                Rapat Anggota Tahunan, pelatihan UMKM, dan proyek bersama.
              </p>
            </div>
            <div className="relative z-10 mt-4 flex items-center gap-2">
              <Link
                href="/program"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-kodrati-blue px-4 py-2 text-xs font-bold text-white hover:bg-kodrati-blue-hover"
              >
                Agenda RAT
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/crowdfunding"
                className="inline-flex min-h-[38px] items-center rounded-xl border border-blue-200 bg-white/85 px-3 py-2 text-xs font-bold text-kodrati-navy hover:bg-white"
              >
                Proyek ({projectPct}%)
              </Link>
            </div>
          </article>
        </section>

        {/* Bottom 2-Column Operational Grid: Pesanan Saya & Agenda Koperasi (NO Riwayat Transaksi on Beranda!) */}
        <section
          aria-label="Pesanan dan Agenda Koperasi"
          className="grid grid-cols-2 gap-4"
        >
          {/* Panel 1: Pesanan Saya */}
          <div className="kodrati-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-slate-900">Pesanan Saya</h2>
                <Link
                  href="/marketplace?tab=pesanan"
                  className="inline-flex items-center gap-1 text-xs font-bold text-kodrati-blue hover:underline"
                >
                  Semua Pesanan
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {myOrders.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                  <Truck className="mx-auto h-7 w-7 text-slate-400" />
                  <p className="mt-2 text-xs font-bold text-slate-700">
                    Belum ada pesanan. Mulai dari toko atau jasa anggota.
                  </p>
                </div>
              ) : (
                <div className="mt-3 divide-y divide-slate-100">
                  {myOrders.slice(0, 4).map((ord) => (
                    <Link
                      key={ord.id}
                      href={ord.kind === "JASA" ? "/jasa" : "/marketplace?tab=pesanan"}
                      className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl px-1.5 py-2.5 transition hover:bg-slate-50"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            ord.kind === "JASA"
                              ? "bg-blue-50 text-kodrati-blue"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {ord.kind === "JASA" ? (
                            <BriefcaseBusiness className="h-4 w-4" />
                          ) : (
                            <ShoppingBag className="h-4 w-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="tabular-nums text-xs font-extrabold text-kodrati-navy">
                              {ord.code}
                            </span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                              {ord.storeTier}
                            </span>
                          </div>
                          <p className="truncate text-xs text-slate-600">{ord.title}</p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="tabular-nums text-xs font-extrabold text-slate-900">
                          {ord.amount > 0 ? formatRupiah(ord.amount) : "Minta Info"}
                        </p>
                        <span className="inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-kodrati-blue">
                          {ord.statusLabel}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link
                href="/marketplace"
                className="flex h-10 items-center justify-center rounded-xl bg-kodrati-crimson text-xs font-bold text-white hover:bg-kodrati-crimson-hover"
              >
                Belanja Toko
              </Link>
              <Link
                href="/jasa"
                className="flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-kodrati-navy hover:bg-slate-100"
              >
                Pesan Jasa
              </Link>
            </div>
          </div>

          {/* Panel 2: Agenda Koperasi */}
          <div className="kodrati-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-slate-900">Agenda Koperasi</h2>
                <Link
                  href="/program"
                  className="inline-flex items-center gap-1 text-xs font-bold text-kodrati-blue hover:underline"
                >
                  Lihat Semua
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-3 space-y-2.5">
                {agendas.slice(0, 3).map((ev) => (
                  <Link
                    key={ev.id}
                    href="/program"
                    className="block rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition hover:border-kodrati-blue/40 hover:bg-blue-50/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          ev.category === "RAT"
                            ? "bg-kodrati-crimson text-white"
                            : "bg-blue-100 text-kodrati-navy"
                        }`}
                      >
                        {ev.category === "RAT" ? "RAT Paripurna" : ev.category.replaceAll("_", " ")}
                      </span>
                      <span className="text-[10.5px] font-semibold text-slate-500">
                        {ev.dateLabel.split("•")[0]}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-extrabold leading-snug text-slate-900">
                      {ev.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-600">{ev.location}</p>
                  </Link>
                ))}
              </div>
            </div>

            {featuredProject && (
              <Link
                href="/crowdfunding"
                className="mt-4 block rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 transition hover:bg-amber-50"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-amber-950">{featuredProject.title}</span>
                  <span className="tabular-nums font-extrabold text-kodrati-amber">{projectPct}%</span>
                </div>
                <div className="mt-1.5">
                  <VolumetricProgress3D
                    percent={projectPct}
                    label="Progres proyek bersama"
                    tone="amber"
                    heightClass="h-2"
                  />
                </div>
              </Link>
            )}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-xs">
          <p className="leading-relaxed">
            <strong className="text-kodrati-navy">Catatan Koperasi Pemasaran:</strong>{" "}
            {STORE_EVALUATION_NOTE}
          </p>
          <Link href="/profil" className="shrink-0 font-bold text-kodrati-blue hover:underline">
            Lihat Tata Kelola &amp; UU PDP →
          </Link>
        </div>
      </div>
    </div>
  );
}
