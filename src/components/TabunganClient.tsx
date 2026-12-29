"use client";

import React, { useMemo, useState } from "react";
import {
  PiggyBank,
  GraduationCap,
  Sparkles,
  HeartPulse,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  ShieldCheck,
  PieChart,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { QuickActionDrawer, QuickActionMode, DrawerAccountOption } from "./QuickActionDrawer";
import { OpenSavingsDrawer } from "./OpenSavingsDrawer";
import { AnimatedNumber } from "./spatial/AnimatedNumber";
import { SpotlightBorder } from "./spatial/SpotlightBorder";
import { ExtrudedDonut3DChart, DonutSlice3D } from "./charts3d/ExtrudedDonut3DChart";
import { VolumetricProgress3D } from "./charts3d/VolumetricProgress3D";

interface TabunganClientProps {
  allAccounts: DrawerAccountOption[];
  voluntaryAccounts: {
    id: string;
    name: string;
    accountType: string;
    balance: number;
    targetAmount: number | null;
    autoDebitDay: number | null;
  }[];
}

export function TabunganClient({ allAccounts, voluntaryAccounts }: TabunganClientProps) {
  const [quickMode, setQuickMode] = useState<QuickActionMode>(null);
  const [selectedAccId, setSelectedAccId] = useState<string | undefined>(undefined);
  const [openNew, setOpenNew] = useState(false);

  const totalBalance = voluntaryAccounts.reduce((s, a) => s + a.balance, 0);

  const getVisual = (type: string) => {
    switch (type) {
      case "TABUNGAN_PENDIDIKAN":
        return {
          Icon: GraduationCap,
          bg: "bg-blue-50 text-blue-700",
          tone: "blue" as const,
          color: "var(--color-kodrati-blue)",
          depthColor: "var(--chart-blue-depth)",
        };
      case "TABUNGAN_HARI_RAYA":
        return {
          Icon: Sparkles,
          bg: "bg-amber-50 text-amber-700",
          tone: "gold" as const,
          color: "var(--color-kodrati-gold)",
          depthColor: "var(--chart-gold-side)",
        };
      case "TABUNGAN_KESEHATAN":
        return {
          Icon: HeartPulse,
          bg: "bg-rose-50 text-rose-700",
          tone: "rose" as const,
          color: "var(--color-kodrati-rose)",
          depthColor: "var(--chart-rose-bottom)",
        };
      default:
        return {
          Icon: PiggyBank,
          bg: "bg-emerald-50 text-emerald-700",
          tone: "emerald" as const,
          color: "var(--color-emerald)",
          depthColor: "var(--chart-teal-side)",
        };
    }
  };

  const donutSlices = useMemo<DonutSlice3D[]>(
    () =>
      voluntaryAccounts.map((acc) => {
        const v = getVisual(acc.accountType);
        return {
          id: acc.id,
          label: acc.name,
          value: acc.balance,
          color: v.color,
          depthColor: v.depthColor,
        };
      }),
    [voluntaryAccounts]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Tabungan Saya (Alokasi Sukarela Anggota)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola pos simpanan sukarela terencana khusus anggota aktif Koperasi KODRATI.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedAccId(undefined);
              setQuickMode("TRANSFER");
            }}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50 active:scale-[0.97]"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            Transfer Antar Pos
          </button>
          <button
            type="button"
            onClick={() => setOpenNew(true)}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-kodrati-navy px-4 text-xs font-bold text-white hover:bg-kodrati-navy-hover active:scale-[0.97]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Buka Tabungan Baru
          </button>
        </div>
      </div>

      {/* Total Summary Banner + 3D Extruded Savings Donut */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="kodrati-card flex flex-col justify-between gap-4 bg-gradient-to-br from-kodrati-navy via-kodrati-navy-hover to-kodrati-navy-light p-6 text-white xl:col-span-5">
          <div>
            <p className="text-xs font-semibold text-slate-300">
              Total Saldo Pos Tabungan ({voluntaryAccounts.length} Jenis Tabungan)
            </p>
            <p className="mt-1 text-3xl font-extrabold text-white">
              <AnimatedNumber value={totalBalance} format="rupiah" />
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 text-xs leading-relaxed text-slate-100 backdrop-blur-sm">
            <p className="flex items-center gap-1.5 font-bold text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              Transparansi Rekening & Kepatuhan Regulasi
            </p>
            <p className="mt-1 text-[11px] text-slate-200">
              Seluruh pos tabungan ini merupakan alokasi simpanan sukarela eksklusif anggota (bukan penghimpunan dana masyarakat umum/USP) yang diproses melalui Bank / Payment Gateway berizin.
            </p>
          </div>
        </div>

        <div className="kodrati-card p-5 xl:col-span-7">
          <div className="flex items-center gap-2">
            <PieChart className="h-4.5 w-4.5 text-kodrati-navy" aria-hidden="true" />
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Proporsi Pos Tabungan Anggota (3D Extruded Donut)
              </h2>
              <p className="text-xs text-slate-500">
                Arahkan atau ketuk irisan donat untuk mengangkat segmen & melihat porsi alokasi
              </p>
            </div>
          </div>
          <div className="mt-4">
            <ExtrudedDonut3DChart
              slices={donutSlices}
              ariaLabel="Diagram donat 3D proporsi pos tabungan anggota"
              centerTitle="Total Pos"
              valueFormat="rupiah"
              size={204}
              extrusionDepth={10}
            />
          </div>
        </div>
      </div>

      {/* Savings Goal Cards with SpotlightBorder & 3D Volumetric Progress */}
      <SpotlightBorder className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {voluntaryAccounts.map((acc) => {
          const { Icon, bg, tone } = getVisual(acc.accountType);
          const pct =
            acc.targetAmount && acc.targetAmount > 0
              ? Math.min(100, Math.round((acc.balance / acc.targetAmount) * 100))
              : 0;
          return (
            <div
              key={acc.id}
              className="kodrati-card kodrati-card-interactive spotlight-card flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={`squircle-3d flex h-11 w-11 items-center justify-center rounded-xl ${bg}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">{acc.name}</h2>
                      <p className="text-xs text-slate-500">
                        {acc.autoDebitDay
                          ? `Pengingat rutin tgl ${acc.autoDebitDay} tiap bulan`
                          : "Alokasi fleksibel anggota"}
                      </p>
                    </div>
                  </div>
                  <p className="text-lg font-extrabold text-slate-900">
                    <AnimatedNumber value={acc.balance} format="rupiah" />
                  </p>
                </div>

                {acc.targetAmount && (
                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-xs font-semibold">
                      <span className="tabular-nums text-slate-500">Target: {formatRupiah(acc.targetAmount)}</span>
                      <span className="tabular-nums font-bold text-slate-800">{pct}%</span>
                    </div>
                    <VolumetricProgress3D
                      percent={pct}
                      label={`Progres target ${acc.name}`}
                      tone={tone}
                      heightClass="h-2.5"
                    />
                  </div>
                )}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAccId(acc.id);
                    setQuickMode("SETOR");
                  }}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-blue-50 text-xs font-bold text-kodrati-blue-hover transition hover:bg-blue-100 active:scale-[0.97]"
                >
                  <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Top Up Pos
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAccId(acc.id);
                    setQuickMode("TARIK");
                  }}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 transition hover:bg-slate-50 active:scale-[0.97]"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  Tarik Dana
                </button>
              </div>
            </div>
          );
        })}
      </SpotlightBorder>

      <QuickActionDrawer
        mode={quickMode}
        accounts={allAccounts}
        defaultAccountId={selectedAccId}
        onClose={() => setQuickMode(null)}
      />
      <OpenSavingsDrawer open={openNew} onClose={() => setOpenNew(false)} />
    </div>
  );
}
