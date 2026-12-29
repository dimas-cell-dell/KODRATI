"use client";

import React, { useMemo, useState } from "react";
import {
  Wallet,
  CalendarCheck2,
  CheckCircle2,
  ShieldCheck,
  Calculator,
  ArrowDownLeft,
  Info,
  PieChart,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { calculateSHUEstimate } from "@/lib/domain";
import { QuickActionDrawer, DrawerAccountOption } from "./QuickActionDrawer";
import { ReceiptTransaction } from "./ReceiptDrawer";
import { SpotlightBorder } from "./spatial/SpotlightBorder";
import { AnimatedNumber } from "./spatial/AnimatedNumber";
import { ExtrudedDonut3DChart, DonutSlice3D } from "./charts3d/ExtrudedDonut3DChart";
import { Waterfall3DChart, WaterfallStep3D } from "./charts3d/Waterfall3DChart";

interface SimpananClientProps {
  simpananPokok: { id: string; balance: number; status: string };
  simpananWajib: { id: string; balance: number; status: string; autoDebitDay: number };
  totalKoperasiModal: number;
  accounts: DrawerAccountOption[];
  transactions: ReceiptTransaction[];
}

export function SimpananClient({
  simpananPokok,
  simpananWajib,
  totalKoperasiModal,
  accounts,
  transactions,
}: SimpananClientProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Interactive SHU Simulator (Jasa Usaha vs Partisipasi Modal)
  const [annualTransactionVol, setAnnualTransactionVol] = useState(12_000_000);
  const [shuNetPool, setShuNetPool] = useState(420_000_000);

  const memberModalSendiri = simpananPokok.balance + simpananWajib.balance;
  const shuEstimate = calculateSHUEstimate({
    memberModalSendiri,
    totalKoperasiModalSendiri: totalKoperasiModal,
    memberTransactionVolume: annualTransactionVol,
    totalKoperasiTransactionVolume: 4_800_000_000,
    shuNetPool,
    jasaModalPercent: 25,
    jasaUsahaPercent: 40,
  });

  // 3D Extruded Donut data: Full asset composition across statutory + voluntary accounts
  const assetSlices = useMemo<DonutSlice3D[]>(() => {
    const palette = [
      { color: "var(--color-kodrati-blue)", depthColor: "var(--chart-blue-depth)" },
      { color: "var(--color-emerald)", depthColor: "var(--chart-teal-side)" },
      { color: "var(--color-kodrati-gold)", depthColor: "var(--chart-gold-side)" },
      { color: "var(--color-kodrati-teal)", depthColor: "var(--chart-teal-side)" },
      { color: "var(--color-kodrati-amber)", depthColor: "var(--chart-amber-side)" },
      { color: "var(--color-kodrati-rose)", depthColor: "var(--chart-rose-bottom)" },
    ];
    return accounts.map((acc, idx) => ({
      id: acc.id,
      label: acc.name,
      value: acc.balance,
      color: palette[idx % palette.length].color,
      depthColor: palette[idx % palette.length].depthColor,
    }));
  }, [accounts]);

  // 3D Financial Waterfall for Member SHU Breakdown
  const shuWaterfallSteps = useMemo<WaterfallStep3D[]>(
    () => [
      {
        id: "jasa-usaha",
        label: "Kontribusi Jasa Usaha (40%)",
        shortLabel: "Jasa Usaha",
        value: shuEstimate.memberJasaUsaha,
        kind: "start",
        note: `Dari transaksi UMKM ${formatRupiah(annualTransactionVol)}/tahun`,
      },
      {
        id: "jasa-modal",
        label: "Partisipasi Modal Sendiri (25%)",
        shortLabel: "Modal Sendiri",
        value: shuEstimate.memberJasaModal,
        kind: "add",
        note: `Dari Pokok + Wajib ${formatRupiah(memberModalSendiri)}`,
      },
      {
        id: "total-shu",
        label: "Total Estimasi SHU Anggota",
        shortLabel: "Estimasi SHU",
        value: shuEstimate.totalEstimatedSHU,
        kind: "total",
        note: "Keputusan pembagian final disahkan oleh RAT Paripurna",
      },
    ],
    [shuEstimate, annualTransactionVol, memberModalSendiri]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Simpanan Anggota (Modal Sendiri)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tercatat sebagai ekuitas resmi anggota sesuai AD/ART & Permenkop UKM No. 8/2021 (berhak atas pembagian SHU).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-kodrati-blue px-5 text-sm font-bold text-white shadow-sm transition hover:bg-kodrati-blue-hover active:scale-[0.97]"
        >
          <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
          Setor Simpanan Wajib
        </button>
      </div>

      {/* 2 Primary Statutory Savings Cards + 3D Asset Composition Donut */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <SpotlightBorder className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:col-span-7 xl:grid-cols-1">
          <div className="kodrati-card kodrati-card-interactive spotlight-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="squircle-3d flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-kodrati-blue">
                  <Wallet className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500">
                    Simpanan Pokok (Sekali Saja — Rp 25.000)
                  </p>
                  <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
                    <AnimatedNumber value={simpananPokok.balance} format="rupiah" />
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {simpananPokok.balance >= 25000 ? "Lunas (1×)" : "Belum Bayar"}
              </span>
            </div>
            <p className="mt-3.5 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
              Simpanan Pokok sebesar <strong>Rp 25.000</strong> hanya dibayarkan <strong>sekali saja</strong> saat menjadi anggota Koperasi Multi Pihak KODRATI. Tidak dapat ditarik selama masih berstatus anggota aktif.
            </p>
          </div>

          <div className="kodrati-card kodrati-card-interactive spotlight-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="squircle-3d flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <CalendarCheck2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500">
                    Simpanan Wajib (Rp 10.000 / Bulan)
                  </p>
                  <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
                    <AnimatedNumber value={simpananWajib.balance} format="rupiah" />
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Lancar
              </span>
            </div>
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <span>
                Iuran rutin <strong>Rp 10.000/bulan</strong> • Tanggal {simpananWajib.autoDebitDay} setiap bulan (+50 Poin/setoran)
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="font-bold text-kodrati-blue hover:underline"
              >
                Bayar Rp 10.000 →
              </button>
            </div>
          </div>
        </SpotlightBorder>

        {/* 3D Extruded Donut: Komposisi Aset & Pos Tabungan Anggota */}
        <div className="kodrati-card flex flex-col justify-between p-5 xl:col-span-5">
          <div className="flex items-center gap-2">
            <PieChart className="h-4.5 w-4.5 text-kodrati-navy" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Komposisi Aset & Pos Tabungan (3D Donut)
              </h2>
              <p className="text-[11px] text-slate-500">
                Sentuh atau arahkan segmen untuk melihat proporsi tiap pos
              </p>
            </div>
          </div>
          <div className="mt-4">
            <ExtrudedDonut3DChart
              slices={assetSlices}
              ariaLabel="Komposisi 3D simpanan pokok, simpanan wajib, dan pos tabungan anggota"
              centerTitle="Total Aset"
              valueFormat="rupiah"
              size={172}
              extrusionDepth={9}
              stackLegend
            />
          </div>
        </div>
      </div>

      {/* Interactive SHU Estimator + Live 3D Waterfall Chart */}
      <section className="kodrati-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="squircle-3d flex h-10 w-10 items-center justify-center rounded-xl bg-kodrati-navy text-white">
              <Calculator className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Simulasi & Estimasi Pembagian SHU Anggota (3D Waterfall)
              </h2>
              <p className="text-xs text-slate-500">
                Memisahkan secara transparan porsi Jasa Usaha (40%) dan Partisipasi Modal Sendiri (25%).
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-kodrati-navy">
            <ShieldCheck className="h-3.5 w-3.5 text-kodrati-blue" aria-hidden="true" />
            Keputusan Final oleh RAT Paripurna
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <label htmlFor="shu-vol">Estimasi Total Transaksi Marketplace/Pasokan Anda per Tahun</label>
                <span className="tabular-nums text-kodrati-blue">{formatRupiah(annualTransactionVol)}</span>
              </div>
              <input
                id="shu-vol"
                type="range"
                min={1_000_000}
                max={100_000_000}
                step={1_000_000}
                value={annualTransactionVol}
                onChange={(e) => setAnnualTransactionVol(Number(e.target.value))}
                className="mt-2 w-full accent-kodrati-blue"
              />
              <div className="tabular-nums flex justify-between text-[11px] text-slate-400">
                <span>Rp 1 jt</span>
                <span>Rp 50 jt</span>
                <span>Rp 100 jt</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <label htmlFor="shu-pool">Proyeksi Pool SHU Bersih Nasional KODRATI</label>
                <span className="tabular-nums text-kodrati-navy">{formatRupiah(shuNetPool)}</span>
              </div>
              <input
                id="shu-pool"
                type="range"
                min={100_000_000}
                max={1_500_000_000}
                step={20_000_000}
                value={shuNetPool}
                onChange={(e) => setShuNetPool(Number(e.target.value))}
                className="mt-2 w-full accent-kodrati-navy"
              />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-kodrati-navy p-4 text-white">
              <p className="text-xs font-semibold text-slate-300">Total Estimasi SHU Tahunan Anda</p>
              <p className="mt-1 text-3xl font-extrabold text-kodrati-gold-light">
                <AnimatedNumber value={shuEstimate.totalEstimatedSHU} format="rupiah" />
              </p>
              <div className="mt-3 space-y-1.5 border-t border-white/15 pt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-300">1. Jasa Usaha (Transaksi UMKM & Pasokan)</span>
                  <span className="tabular-nums font-bold text-emerald-300">
                    {formatRupiah(shuEstimate.memberJasaUsaha)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">2. Partisipasi Modal Sendiri (Pokok + Wajib)</span>
                  <span className="tabular-nums font-bold text-blue-200">
                    {formatRupiah(shuEstimate.memberJasaModal)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-kodrati-blue" aria-hidden="true" />
              <p>
                Modal Sendiri Anda saat ini sebesar{" "}
                <strong className="tabular-nums text-slate-900">{formatRupiah(memberModalSendiri)}</strong>{" "}
                dari total Modal Sendiri Koperasi{" "}
                <strong className="tabular-nums text-slate-900">{formatRupiah(totalKoperasiModal)}</strong>.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-6">
            <p className="text-xs font-extrabold text-slate-900">
              Visualisasi Bertingkat Pembagian SHU Anggota (Live)
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Geser slider di kiri untuk melihat perubahan komposisi Jasa Usaha vs Partisipasi Modal
            </p>
            <div className="mt-3">
              <Waterfall3DChart
                steps={shuWaterfallSteps}
                ariaLabel="Grafik waterfall 3D estimasi pembagian SHU anggota"
                height={230}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Histori Setoran Simpanan */}
      <section className="kodrati-card p-5">
        <h2 className="text-base font-extrabold text-slate-900">Histori Setoran Simpanan</h2>

        {/* Mobile card list */}
        <div className="mt-4 divide-y divide-slate-100 md:hidden">
          {transactions.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              Belum ada histori setoran simpanan.
            </p>
          ) : (
            transactions.map((t) => (
              <div key={t.id} className="space-y-1.5 py-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900">{t.title}</p>
                    <p className="tabular-nums text-[11px] font-semibold text-slate-500">
                      {t.referenceCode} • {t.paymentChannel.replaceAll("_", " ")}
                    </p>
                  </div>
                  <p className="tabular-nums shrink-0 font-extrabold text-emerald-700">
                    {formatRupiah(t.amount, { showSign: true })}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  {t.status}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Desktop table */}
        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 font-bold">Referensi</th>
                <th className="pb-2.5 font-bold">Jenis Setoran</th>
                <th className="pb-2.5 font-bold">Kanal Payment Gateway</th>
                <th className="pb-2.5 font-bold">Status</th>
                <th className="pb-2.5 text-right font-bold">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    Belum ada histori setoran simpanan.
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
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
                      {formatRupiah(t.amount, { showSign: true })}
                    </td>
                  </tr>
                ))
              )}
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
    </div>
  );
}
