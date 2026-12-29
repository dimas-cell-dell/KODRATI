"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  ArrowLeftRight,
  Wallet,
  CalendarCheck2,
  PiggyBank,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Plus,
  Store,
  Sprout,
  CalendarDays,
  GraduationCap,
  HeartPulse,
  Sparkles,
  ShoppingBag,
  Coins,
  Gift,
  Star,
} from "lucide-react";
import { MemberEKtaCard } from "./MemberEKtaCard";
import { QuickActionDrawer, QuickActionMode, DrawerAccountOption } from "./QuickActionDrawer";
import { ReceiptDrawer, ReceiptTransaction } from "./ReceiptDrawer";
import { OpenSavingsDrawer } from "./OpenSavingsDrawer";
import { Coin3DEmblem, SilverShield3D } from "./spatial/Coin3DEmblem";
import { AnimatedNumber } from "./spatial/AnimatedNumber";
import { ExtrudedMiniBars3D } from "./charts3d/ExtrudedBar3DChart";
import { VolumetricProgress3D } from "./charts3d/VolumetricProgress3D";
import { formatDateID, formatNumber, formatPoints, formatRupiah } from "@/lib/format";
import { computeTierProgress } from "@/lib/domain";

interface HomeDashboardProps {
  member: {
    firstName: string;
    fullName: string;
    memberNumber: string;
    joinedAt: string;
    stakeholderLabel: string;
    regionalUnitName: string;
    status: string;
    pointsBalance: number;
    koinMerahPutih: number;
    tierLevel: string;
  };
  summary: {
    simpananPokok: number;
    simpananWajib: number;
    totalTabungan: number;
    tabunganCount: number;
  };
  accounts: DrawerAccountOption[];
  voluntaryAccounts: {
    id: string;
    name: string;
    accountType: string;
    balance: number;
    targetAmount: number | null;
  }[];
  recentTransactions: ReceiptTransaction[];
  featuredProject: {
    id: string;
    title: string;
    targetAmount: number;
    collectedAmount: number;
    imageUrl: string;
  } | null;
  featuredProgram: {
    id: string;
    title: string;
    dateLabel: string;
    imageUrl: string;
  } | null;
}

const QUICK_ACTIONS = [
  {
    mode: "SETOR" as const,
    label: "Setor",
    icon: ArrowDownLeft,
    circle: "bg-kodrati-blue text-white shadow-[0_6px_14px_rgba(37,99,235,0.3)]",
  },
  {
    mode: "TARIK" as const,
    label: "Tarik",
    icon: ArrowUpRight,
    circle: "bg-kodrati-teal text-white shadow-[0_6px_14px_rgba(15,118,110,0.3)]",
  },
  {
    mode: "BAYAR" as const,
    label: "Bayar",
    icon: Receipt,
    circle: "bg-kodrati-gold-bright text-white shadow-[0_6px_14px_rgba(245,158,11,0.3)]",
  },
  {
    mode: "TRANSFER" as const,
    label: "Transfer",
    icon: ArrowLeftRight,
    circle: "bg-kodrati-rose text-white shadow-[0_6px_14px_rgba(225,29,72,0.3)]",
  },
];

export function HomeDashboardClient({
  member,
  summary,
  accounts,
  voluntaryAccounts,
  recentTransactions,
  featuredProject,
  featuredProgram,
}: HomeDashboardProps) {
  const [quickMode, setQuickMode] = useState<QuickActionMode>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptTransaction | null>(null);
  const [openSavings, setOpenSavings] = useState(false);
  const [promoHighlight, setPromoHighlight] = useState(0);

  const tier = computeTierProgress(member.pointsBalance);
  const projectPct = featuredProject
    ? Math.min(
        100,
        Math.round(
          (featuredProject.collectedAmount / Math.max(featuredProject.targetAmount, 1)) * 100
        )
      )
    : 68;

  const miniPointBars = useMemo(
    () => [
      { label: "Apr", value: Math.max(600, Math.round(member.pointsBalance * 0.64)) },
      { label: "Mei", value: Math.max(900, Math.round(member.pointsBalance * 0.78)) },
      { label: "Jun", value: Math.max(1200, Math.round(member.pointsBalance * 0.9)) },
      { label: "Jul", value: member.pointsBalance },
    ],
    [member.pointsBalance]
  );

  const getTabunganIcon = (type: string) => {
    switch (type) {
      case "TABUNGAN_PENDIDIKAN":
        return { Icon: GraduationCap, bg: "bg-amber-50 text-amber-600" };
      case "TABUNGAN_HARI_RAYA":
        return { Icon: Sparkles, bg: "bg-rose-50 text-kodrati-crimson" };
      case "TABUNGAN_KESEHATAN":
        return { Icon: HeartPulse, bg: "bg-emerald-50 text-emerald-700" };
      default:
        return { Icon: Coins, bg: "bg-blue-50 text-kodrati-blue" };
    }
  };

  const getTxVisual = (txType: string) => {
    switch (txType) {
      case "SIMPANAN_WAJIB":
      case "SIMPANAN_POKOK":
        return { Icon: Wallet, bg: "bg-emerald-50 text-emerald-700" };
      case "MARKETPLACE":
        return { Icon: ShoppingBag, bg: "bg-rose-50 text-kodrati-crimson" };
      case "TABUNGAN_SETOR":
        return { Icon: GraduationCap, bg: "bg-amber-50 text-amber-600" };
      case "CROWDFUNDING":
        return { Icon: Sprout, bg: "bg-emerald-50 text-emerald-700" };
      case "POIN_BONUS":
      case "POIN_REDEEM":
        return { Icon: Star, bg: "bg-amber-50 text-kodrati-gold-bright" };
      default:
        return { Icon: ArrowLeftRight, bg: "bg-slate-100 text-slate-700" };
    }
  };

  return (
    <div className="space-y-5">
      {/* HERO BANNER + OVERLAPPING 4 KPI CARDS (Exact Gambar 2 Composition) */}
      <div>
        <section
          aria-label="Ringkasan Keanggotaan dan Aksi Cepat"
          className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-kodrati-navy pt-5 pb-16 shadow-[0_8px_28px_rgba(15,23,42,0.08)] sm:px-6 lg:px-7"
        >
          {/* Bright Full-Bleed Nusantara Heritage Photo */}
          <img
            src="/images/hero-nusantara.jpg"
            alt=""
            aria-hidden="true"
            className="kodrati-photo-hero pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_42%]"
          />
          {/* Targeted Directional Scrim — Keeps Candi & Merah Putih Vivid while Ensuring ≥4.5:1 Contrast */}
          <div aria-hidden="true" className="scrim-hero-bright pointer-events-none absolute inset-0" />

          <div className="relative z-10 grid grid-cols-1 items-center gap-6 px-4 sm:px-0 xl:grid-cols-12">
            {/* Left: Interactive 3D Metallic e-KTA Digital Card */}
            <div className="mx-auto w-full max-w-[390px] xl:col-span-5 xl:mx-0 xl:max-w-none">
              <MemberEKtaCard
                fullName={member.fullName}
                memberNumber={member.memberNumber}
                joinedAt={member.joinedAt}
                stakeholderLabel={member.stakeholderLabel}
                regionalUnitName={member.regionalUnitName}
                status={member.status}
                tierLevel={member.tierLevel}
              />
            </div>

            {/* Right: Greeting + Quote + 4 White Floating Quick Action Tiles */}
            <div className="flex flex-col justify-between gap-5 xl:col-span-7">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-kodrati-navy drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)] lg:text-[32px]">
                    Halo, {member.firstName}!
                  </h1>
                  <p className="mt-1 max-w-md text-sm font-semibold text-kodrati-navy drop-shadow-[0_1px_2px_rgba(255,255,255,0.88)]">
                    Bersama Koperasi Kodrati membangun ekonomi anggota dan masyarakat.
                  </p>
                </div>
                <p className="max-w-[225px] text-xs font-semibold italic leading-relaxed text-white drop-shadow-[0_1px_3px_rgba(10,34,64,0.75)] sm:text-right">
                  &ldquo;Dari Anggota, Oleh Anggota, Untuk Indonesia Sejahtera&rdquo;
                </p>
              </div>

              {/* 4 Quick Action Tiles */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {QUICK_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.mode}
                      type="button"
                      onClick={() => setQuickMode(action.mode)}
                      className="group flex min-h-[92px] flex-col items-center justify-center rounded-2xl border border-white/90 bg-white/96 p-3.5 text-center shadow-[0_6px_18px_rgba(15,23,42,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_24px_rgba(15,23,42,0.16)] active:scale-[0.97]"
                    >
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105 ${action.circle}`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                      </span>
                      <span className="mt-2 text-[13.5px] font-bold text-slate-900">
                        {action.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ROW 1 — 4 Financial KPI Cards OVERLAPPING Hero Bottom Edge (Exact Gambar 2 Signature!) */}
        <section
          aria-label="Ringkasan Finansial Anggota"
          className="relative z-20 mx-2 -mt-10 grid grid-cols-1 gap-3.5 sm:mx-4 sm:grid-cols-2 lg:mx-5 xl:grid-cols-4"
        >
          <Link
            href="/simpanan"
            className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white px-4 py-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(15,23,42,0.12)]"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-kodrati-blue">
              <Wallet className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-500">Simpanan Pokok</p>
              <p className="mt-0.5 truncate text-lg font-extrabold text-slate-900 sm:text-[19px]">
                <AnimatedNumber value={summary.simpananPokok} format="rupiah" />
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Sekali Bayar (Rp 25 rb)
              </p>
            </div>
          </Link>

          <Link
            href="/simpanan"
            className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white px-4 py-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(15,23,42,0.12)]"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CalendarCheck2 className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-500">Simpanan Wajib</p>
              <p className="mt-0.5 truncate text-lg font-extrabold text-slate-900 sm:text-[19px]">
                <AnimatedNumber value={summary.simpananWajib} format="rupiah" />
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Rp 10 rb / bulan
              </p>
            </div>
          </Link>

          <Link
            href="/tabungan"
            className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white px-4 py-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(15,23,42,0.12)]"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-purple-50 text-kodrati-purple">
              <PiggyBank className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-500">Total Tabungan</p>
              <p className="mt-0.5 truncate text-lg font-extrabold text-slate-900 sm:text-[19px]">
                <AnimatedNumber value={summary.totalTabungan} format="rupiah" />
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {summary.tabunganCount} Jenis Tabungan
              </p>
            </div>
          </Link>

          <Link
            href="/poin"
            className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white px-4 py-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(15,23,42,0.12)]"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-50 text-kodrati-amber">
              <TrendingUp className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-500">Poin Investasi</p>
              <p className="mt-0.5 truncate text-lg font-extrabold text-kodrati-navy sm:text-[19px]">
                <AnimatedNumber value={member.pointsBalance} format="points" />
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-kodrati-blue">
                Lihat Detail
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </p>
            </div>
          </Link>
        </section>
      </div>

      {/* ROW 2 — 3 Seamless Photo-Blend Ecosystem Pillar Cards (Exact Gambar 2) */}
      <section
        aria-label="Pilar Ekosistem Koperasi KODRATI"
        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
      >
        {/* Card 1: MARKETPLACE UMKM KOPERASI (Emerald Green Left → Vivid Product Photo Right) */}
        <article className="group relative flex min-h-[192px] flex-col justify-between overflow-hidden rounded-2xl border border-emerald-900/15 bg-kodrati-teal p-5 text-white shadow-sm transition-shadow duration-200 hover:shadow-lg">
          <img
            src="/images/showcase-marketplace.jpg"
            alt="Produk UMKM Kopi Nusantara, Kerajinan Rotan, dan Madu Hutan Anggota KODRATI"
            className="kodrati-photo-vivid absolute inset-0 h-full w-full object-cover object-[72%_center] transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <div aria-hidden="true" className="scrim-marketplace absolute inset-0" />

          <div className="relative z-10 max-w-[58%]">
            <div className="flex items-start gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-kodrati-teal shadow-xs">
                <Store className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <h2 className="text-[15px] font-extrabold leading-tight tracking-tight text-white">
                MARKETPLACE
                <br />
                UMKM KOPERASI
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-emerald-50">
              Produk berkualitas dari anggota untuk anggota
            </p>
          </div>

          <div className="relative z-10 mt-4 flex items-center justify-between">
            <Link
              href="/marketplace"
              className="inline-flex min-h-[38px] whitespace-nowrap items-center gap-1.5 rounded-xl bg-kodrati-crimson px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-kodrati-crimson-hover active:scale-[0.97]"
            >
              Jelajahi Produk
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-1.5 w-5 rounded-full bg-white" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
            </div>
          </div>
        </article>

        {/* Card 2: CROWDFUNDING INVESTASI (Warm Cream Left → Farmer & Solar Panels Right) */}
        <article className="group relative flex min-h-[192px] flex-col justify-between overflow-hidden rounded-2xl border border-amber-200/70 bg-amber-50 p-5 shadow-sm transition-shadow duration-200 hover:shadow-lg">
          <img
            src="/images/showcase-crowdfunding.jpg"
            alt="Petani Modern Anggota KODRATI bersama Panel Surya Desa dan Rumah Kaca"
            className="kodrati-photo-vivid absolute inset-0 h-full w-full object-cover object-[72%_center] transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <div aria-hidden="true" className="scrim-crowdfunding absolute inset-0" />

          <div className="relative z-10 max-w-[58%]">
            <div className="flex items-start gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-kodrati-amber shadow-xs">
                <Sprout className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <h2 className="text-[15px] font-extrabold leading-tight tracking-tight text-kodrati-navy">
                CROWDFUNDING
                <br />
                INVESTASI
              </h2>
            </div>
            <p className="mt-2 text-xs font-medium leading-relaxed text-slate-700">
              Bersama membiayai usaha produktif anggota
            </p>
          </div>

          <div className="relative z-10 mt-4">
            <Link
              href="/crowdfunding"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-kodrati-amber px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-kodrati-amber-hover active:scale-[0.97]"
            >
              Lihat Proyek
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </article>

        {/* Card 3: PROGRAM & KEGIATAN (Light Sky-Blue Left → Bright Training Classroom Right) */}
        <article className="group relative flex min-h-[192px] flex-col justify-between overflow-hidden rounded-2xl border border-sky-200/80 bg-sky-50 p-5 shadow-sm transition-shadow duration-200 hover:shadow-lg">
          <img
            src="/images/showcase-program.jpg"
            alt="Pelatihan dan Pemberdayaan UMKM Koperasi KODRATI di Ruang Kelas Modern"
            className="kodrati-photo-vivid absolute inset-0 h-full w-full object-cover object-[72%_center] transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <div aria-hidden="true" className="scrim-program absolute inset-0" />

          <div className="relative z-10 max-w-[60%]">
            <div className="flex items-start gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-kodrati-blue shadow-xs">
                <CalendarDays className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <h2 className="text-[15px] font-extrabold leading-tight tracking-tight text-kodrati-navy">
                PROGRAM
                <br />
                &amp; KEGIATAN
              </h2>
            </div>
            <p className="mt-2 text-xs font-medium leading-relaxed text-slate-700">
              Pelatihan, pemberdayaan, agenda, dan kegiatan sosial koperasi.
            </p>
          </div>

          <div className="relative z-10 mt-4">
            <Link
              href="/program"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-kodrati-blue px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-kodrati-blue-hover active:scale-[0.97]"
            >
              Lihat Program
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </article>
      </section>

      {/* ROW 3 — 3 Operational Panels Sejajar (2-col at 1024px tablet, 3-col at 1280px+ desktop) */}
      <section
        aria-label="Panel Operasional Anggota"
        className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
      >
        {/* Panel 1: Tabungan Saya */}
        <div className="kodrati-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900">Tabungan Saya</h2>
              <Link
                href="/tabungan"
                className="inline-flex items-center gap-1 text-xs font-bold text-kodrati-blue hover:underline"
              >
                Lihat Semua
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-3 divide-y divide-slate-100">
              {voluntaryAccounts.slice(0, 4).map((acc) => {
                const { Icon, bg } = getTabunganIcon(acc.accountType);
                return (
                  <Link
                    key={acc.id}
                    href="/tabungan"
                    className="group flex min-h-[54px] items-center justify-between gap-3 rounded-xl px-1.5 py-2 transition hover:bg-slate-50"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${bg}`}
                      >
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-bold text-slate-900 group-hover:text-kodrati-navy">
                          {acc.name}
                        </p>
                        <p className="text-[11px] text-slate-500">Saldo tersedia</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <span className="tabular-nums text-[13.5px] font-extrabold text-slate-900">
                        {formatRupiah(acc.balance)}
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpenSavings(true)}
            className="mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 text-xs font-bold text-kodrati-blue-hover transition hover:border-kodrati-blue/40 hover:bg-blue-50/60 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Buka Tabungan Baru
          </button>
        </div>

        {/* Panel 2: Poin Investasi */}
        <div className="kodrati-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900">Poin Investasi</h2>
              <Link
                href="/poin"
                className="inline-flex items-center gap-1 text-xs font-bold text-kodrati-blue hover:underline"
              >
                Lihat Detail
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {/* Warm Gold Highlight Box */}
            <div className="kodrati-gold-surface mt-3.5 rounded-xl border border-amber-200/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Coin3DEmblem size="md" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-amber-900/80">Saldo Poin</p>
                    <p className="whitespace-nowrap text-xl font-extrabold text-kodrati-navy sm:text-[22px]">
                      <AnimatedNumber value={member.pointsBalance} format="points" />
                    </p>
                    <p className="tabular-nums mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-kodrati-crimson">
                      <span
                        className="inline-block h-3 w-3 shrink-0 overflow-hidden rounded-full border border-kodrati-gold bg-white shadow-xs"
                        aria-hidden="true"
                      >
                        <span className="block h-1/2 w-full bg-kodrati-crimson" />
                      </span>
                      {formatNumber(member.koinMerahPutih)} Koin Merah Putih
                    </p>
                  </div>
                </div>

                <ExtrudedMiniBars3D
                  data={miniPointBars}
                  formatValue={(v) => `${formatNumber(v)} Poin`}
                />
              </div>
            </div>

            {/* 3 Pastel Circle Quick Actions (Exact Gambar 2) */}
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <Link
                href="/marketplace"
                className="group flex flex-col items-center rounded-xl p-1.5 transition hover:bg-slate-50"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700 transition group-hover:scale-105">
                  <Coins className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span className="mt-1.5 text-[11px] font-bold leading-tight text-slate-700">
                  Kumpulkan Poin
                </span>
              </Link>

              <Link
                href="/poin"
                className="group flex flex-col items-center rounded-xl p-1.5 transition hover:bg-slate-50"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 transition group-hover:scale-105">
                  <Gift className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span className="mt-1.5 text-[11px] font-bold leading-tight text-slate-700">
                  Tukar Reward
                </span>
              </Link>

              <Link
                href="/crowdfunding"
                className="group flex flex-col items-center rounded-xl p-1.5 transition hover:bg-slate-50"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-kodrati-blue transition group-hover:scale-105">
                  <Sprout className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span className="mt-1.5 text-[11px] font-bold leading-tight text-slate-700">
                  Dukung Proyek
                </span>
              </Link>
            </div>
          </div>

          {/* Membership Tier Progress Widget with 3D Silver Winged Shield */}
          <Link
            href="/poin"
            className="mt-4 block rounded-xl border border-slate-200/80 bg-slate-50 p-3 transition hover:border-slate-300"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <SilverShield3D />
                <div>
                  <p className="text-xs font-bold text-slate-900">Menuju Level Berikutnya</p>
                  <p className="tabular-nums text-[11px] font-semibold text-slate-600">
                    {formatNumber(tier.current)} / {formatNumber(tier.target)} Poin
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-slate-700">
                Level {tier.currentTier.charAt(0) + tier.currentTier.slice(1).toLowerCase()}
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-2">
              <VolumetricProgress3D
                percent={tier.percent}
                label="Progres level keanggotaan"
                tone="blue"
                heightClass="h-2"
              />
            </div>
          </Link>
        </div>

        {/* Panel 3: Transaksi Terakhir */}
        <div className="kodrati-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900">Transaksi Terakhir</h2>
              <Link
                href="/transaksi"
                className="inline-flex items-center gap-1 text-xs font-bold text-kodrati-blue hover:underline"
              >
                Lihat Semua
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-3 divide-y divide-slate-100">
              {recentTransactions.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-500">
                  Belum ada riwayat transaksi. Mulai setor simpanan atau belanja produk UMKM.
                </p>
              ) : (
                recentTransactions.slice(0, 5).map((tx) => {
                  const { Icon, bg } = getTxVisual(tx.txType);
                  const isPointsOnly = tx.amount === 0 && tx.pointsDelta !== 0;
                  const isCredit = tx.direction === "CREDIT";
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => setSelectedReceipt(tx)}
                      className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl px-1.5 py-2 text-left transition hover:bg-slate-50"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${bg}`}
                        >
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-bold text-slate-900">
                            {tx.title}
                          </p>
                          <p className="tabular-nums mt-0.5 text-[11px] text-slate-500">
                            {formatDateID(tx.createdAt, true)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`tabular-nums shrink-0 text-[13px] font-extrabold ${
                          isCredit ? "text-emerald-700" : "text-kodrati-crimson"
                        }`}
                      >
                        {isPointsOnly
                          ? formatPoints(tx.pointsDelta, true)
                          : formatRupiah(isCredit ? tx.amount : -tx.amount, { showSign: true })}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            Klik transaksi mana pun untuk melihat Resi Digital.
          </p>
        </div>
      </section>

      {/* ROW 4 — Strip "Program & Promo Terbaru" (3 Seamless Photo-Blend Cards, Exact Gambar 2) */}
      <section aria-label="Program dan Promo Terbaru" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[17px] font-extrabold text-slate-900">Program &amp; Promo Terbaru</h2>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1 sm:flex">
              <button
                type="button"
                aria-label="Geser promo sebelumnya"
                onClick={() => setPromoHighlight((p) => (p === 0 ? 2 : p - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Geser promo berikutnya"
                onClick={() => setPromoHighlight((p) => (p + 1) % 3)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <Link
              href="/program"
              className="inline-flex items-center gap-1 text-xs font-bold text-kodrati-blue hover:underline"
            >
              Lihat Semua
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Promo 1: Pelatihan Digital Marketing UMKM */}
          <article
            className={`group relative flex min-h-[126px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${
              promoHighlight === 0 ? "ring-1 ring-kodrati-blue/20" : ""
            }`}
          >
            <img
              src="/images/promo-digital-marketing.jpg"
              alt="Pelatihan Digital Marketing UMKM Koperasi KODRATI"
              className="kodrati-photo-vivid absolute inset-0 h-full w-full object-cover object-right transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div aria-hidden="true" className="scrim-promo-light absolute inset-0" />

            <div className="relative z-10 max-w-[58%]">
              <h3 className="text-[13.5px] font-extrabold leading-snug text-kodrati-navy">
                {featuredProgram?.title || "Pelatihan Digital Marketing UMKM"}
              </h3>
              <p className="mt-1 text-[11px] font-semibold text-slate-600">
                {featuredProgram?.dateLabel || "20 Juli 2026 • Online & Offline"}
              </p>
            </div>
            <div className="relative z-10 mt-3">
              <Link
                href="/program"
                className="inline-flex min-h-[34px] items-center justify-center rounded-lg bg-kodrati-blue px-3.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-kodrati-blue-hover"
              >
                Daftar Sekarang
              </Link>
            </div>
          </article>

          {/* Promo 2: Proyek Energi Bersama Panel Surya Desa */}
          <article
            className={`group relative flex min-h-[126px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${
              promoHighlight === 1 ? "ring-1 ring-kodrati-amber/30" : ""
            }`}
          >
            <img
              src="/images/promo-panel-surya.jpg"
              alt="Proyek Energi Bersama Panel Surya Desa"
              className="kodrati-photo-vivid absolute inset-0 h-full w-full object-cover object-right transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div aria-hidden="true" className="scrim-promo-light absolute inset-0" />

            <div className="relative z-10 max-w-[58%]">
              <h3 className="text-[13.5px] font-extrabold leading-snug text-kodrati-navy">
                {featuredProject?.title || "Proyek Energi Bersama Panel Surya Desa"}
              </h3>
              <p className="tabular-nums mt-1 text-[11px] font-semibold text-slate-600">
                Target: {formatRupiah(featuredProject?.targetAmount || 500000000)}
              </p>
            </div>

            <div className="relative z-10 mt-3 flex items-center justify-between gap-3">
              <div className="flex flex-1 items-center gap-2">
                <VolumetricProgress3D
                  percent={projectPct}
                  label="Progres proyek Panel Surya Desa"
                  tone="amber"
                  heightClass="h-2"
                />
                <span className="tabular-nums text-[11px] font-extrabold text-kodrati-navy">
                  {projectPct}%
                </span>
              </div>
              <Link
                href="/crowdfunding"
                className="inline-flex min-h-[34px] shrink-0 items-center justify-center rounded-lg bg-kodrati-amber px-3 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-kodrati-amber-hover"
              >
                Dukung Proyek
              </Link>
            </div>
          </article>

          {/* Promo 3: Promo Produk Lokal */}
          <article
            className={`group relative flex min-h-[126px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${
              promoHighlight === 2 ? "ring-1 ring-kodrati-crimson/30" : ""
            }`}
          >
            <img
              src="/images/promo-produk-lokal.jpg"
              alt="Promo Produk Lokal UMKM Kopi dan Madu Nusantara"
              className="kodrati-photo-vivid absolute inset-0 h-full w-full object-cover object-right transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div aria-hidden="true" className="scrim-promo-light absolute inset-0" />

            <div className="relative z-10 max-w-[58%]">
              <h3 className="text-[13.5px] font-extrabold leading-snug text-kodrati-navy">
                Promo Produk Lokal
              </h3>
              <p className="mt-1 text-xs font-extrabold text-kodrati-crimson">
                Diskon hingga 30%
              </p>
            </div>
            <div className="relative z-10 mt-3">
              <Link
                href="/marketplace?promo=1"
                className="inline-flex min-h-[34px] items-center justify-center rounded-lg bg-kodrati-crimson px-3.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-kodrati-crimson-hover"
              >
                Belanja Sekarang
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Interactive Drawers */}
      <QuickActionDrawer
        mode={quickMode}
        accounts={accounts}
        onClose={() => setQuickMode(null)}
      />
      <ReceiptDrawer
        transaction={selectedReceipt}
        memberName={member.fullName}
        memberNumber={member.memberNumber}
        onClose={() => setSelectedReceipt(null)}
      />
      <OpenSavingsDrawer open={openSavings} onClose={() => setOpenSavings(false)} />
    </div>
  );
}
