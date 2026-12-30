"use client";

import React, { useMemo, useState } from "react";
import { PieChart, ShieldCheck, RotateCcw } from "lucide-react";
import {
  calculateSHUEstimate,
  SHU_ALLOCATION_EXAMPLE,
  SHU_BASELINE_EXAMPLE,
} from "@/lib/domain";
import { formatRupiah } from "@/lib/format";
import { ExtrudedBar3DChart, ExtrudedBarDatum } from "./charts3d/ExtrudedBar3DChart";
import { Waterfall3DChart, WaterfallStep3D } from "./charts3d/Waterfall3DChart";

interface ShuClientProps {
  memberName: string;
  memberModalSendiri: number;
  initialTransactionVolume: number;
}

const SHU_ORIGIN_STEPS = [
  { step: "1", title: "Pendapatan", desc: "Komisi titip jual, margin beli putus & komisi jasa" },
  { step: "2", title: "Biaya", desc: "Dikurangi biaya operasional dan distribusi" },
  { step: "3", title: "Konsolidasi", desc: "Laporan Kota → Provinsi → Nasional digabung" },
  { step: "4", title: "Pemeriksaan", desc: "Diperiksa Pengawas Independen & SPI" },
  { step: "5", title: "Rapat Anggota", desc: "RAT menetapkan porsi resmi SHU tahun buku" },
];

export function ShuClient({
  memberModalSendiri,
  initialTransactionVolume,
}: ShuClientProps) {
  const [annualVolume, setAnnualVolume] = useState(initialTransactionVolume);

  const estimate = calculateSHUEstimate({
    memberModalSendiri,
    totalKoperasiModalSendiri: SHU_BASELINE_EXAMPLE.totalKoperasiModalSendiri,
    memberTransactionVolume: annualVolume,
    totalKoperasiTransactionVolume: SHU_BASELINE_EXAMPLE.totalKoperasiTransactionVolume,
    shuNetPool: SHU_BASELINE_EXAMPLE.shuNetPool,
    jasaUsahaPercent: 40,
    jasaModalPercent: 25,
  });

  const allocationBars = useMemo<ExtrudedBarDatum[]>(
    () => [
      {
        label: "Jasa Usaha",
        value: 40,
        frontTop: "var(--chart-crimson-top)",
        frontBottom: "var(--chart-crimson-bottom)",
        topCap: "var(--chart-crimson-cap)",
        sideFace: "var(--chart-crimson-side)",
      },
      {
        label: "Jasa Modal",
        value: 25,
        frontTop: "var(--chart-navy-top)",
        frontBottom: "var(--chart-navy-bottom)",
        topCap: "var(--chart-navy-cap)",
        sideFace: "var(--chart-navy-side)",
      },
      {
        label: "Cadangan",
        value: 20,
        frontTop: "var(--chart-emerald-top)",
        frontBottom: "var(--chart-emerald-bottom)",
        topCap: "var(--chart-emerald-cap)",
        sideFace: "var(--chart-emerald-side)",
      },
      {
        label: "Pendidikan",
        value: 5,
        frontTop: "var(--chart-gold-top)",
        frontBottom: "var(--chart-gold-bottom)",
        topCap: "var(--chart-gold-cap)",
        sideFace: "var(--chart-gold-side)",
      },
      {
        label: "Pengurus",
        value: 5,
        frontTop: "var(--chart-teal-top)",
        frontBottom: "var(--chart-teal-bottom)",
        topCap: "var(--chart-teal-cap)",
        sideFace: "var(--chart-teal-side)",
      },
      {
        label: "Sosial",
        value: 5,
        frontTop: "var(--chart-amber-top)",
        frontBottom: "var(--chart-amber-bottom)",
        topCap: "var(--chart-amber-cap)",
        sideFace: "var(--chart-amber-side)",
      },
    ],
    []
  );

  const waterfallSteps = useMemo<WaterfallStep3D[]>(
    () => [
      {
        id: "jasa-usaha",
        label: "Jasa Usaha (40% Pool SHU)",
        shortLabel: "Jasa Usaha",
        value: estimate.memberJasaUsaha,
        kind: "start",
        note: `Dari belanja/pasokan/jasa ${formatRupiah(annualVolume)}/tahun`,
      },
      {
        id: "jasa-modal",
        label: "Jasa Modal (25% Pool SHU)",
        shortLabel: "Jasa Modal",
        value: estimate.memberJasaModal,
        kind: "add",
        note: `Dari Simpanan Pokok + Wajib ${formatRupiah(memberModalSendiri)}`,
      },
      {
        id: "total",
        label: "Total Bagian Saya",
        shortLabel: "Total SHU",
        value: estimate.totalEstimatedSHU,
        kind: "total",
        note: SHU_BASELINE_EXAMPLE.disclaimer,
      },
    ],
    [estimate, annualVolume, memberModalSendiri]
  );

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold tracking-tight text-kodrati-navy sm:text-2xl">
        Perkiraan SHU
      </h1>

      {/* Top Grid: Exact Slide 46 Clean Cards (Left/Mobile) + Live Waterfall (Desktop) */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-3.5 xl:col-span-5">
          {/* Card 1: Total bagian saya */}
          <div className="kodrati-card p-4 sm:p-5">
            <p className="text-xs font-semibold text-slate-500">Total bagian saya</p>
            <p className="tabular-nums mt-1 text-3xl font-extrabold text-kodrati-navy">
              {formatRupiah(estimate.totalEstimatedSHU)}
            </p>
            <div className="mt-3.5 space-y-2 border-t border-slate-100 pt-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Jasa usaha</span>
                <span className="tabular-nums font-extrabold text-kodrati-navy">
                  {formatRupiah(estimate.memberJasaUsaha)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Jasa modal</span>
                <span className="tabular-nums font-extrabold text-kodrati-navy">
                  {formatRupiah(estimate.memberJasaModal)}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Slider Belanja saya setahun (Exact Slide 46) */}
          <div className="kodrati-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label htmlFor="shu-belanja-slider" className="font-extrabold text-kodrati-navy">
                Belanja saya setahun: {formatRupiah(annualVolume)}
              </label>
              {annualVolume !== initialTransactionVolume && (
                <button
                  type="button"
                  onClick={() => setAnnualVolume(initialTransactionVolume)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-kodrati-blue hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>
            <input
              id="shu-belanja-slider"
              type="range"
              min={0}
              max={50_000_000}
              step={100_000}
              value={annualVolume}
              onChange={(e) => setAnnualVolume(Number(e.target.value))}
              className="mt-3 w-full accent-kodrati-crimson"
            />
            <p className="mt-1.5 text-[11.5px] text-slate-500">
              Geser untuk melihat pengaruh transaksi.
            </p>
          </div>

          {/* Card 3: Dasar contoh (Exact Slide 46) */}
          <div className="kodrati-card space-y-2.5 p-4 sm:p-5 text-xs">
            <p className="font-extrabold text-kodrati-navy">Dasar contoh</p>
            <p className="leading-relaxed text-slate-600">
              SHU koperasi Rp100 juta. Jasa usaha 40%, jasa modal 25%.
            </p>
            <p className="leading-relaxed text-slate-600">
              Total transaksi Rp1,2 miliar. Total simpanan Rp72,5 juta.
            </p>
            <div className="rounded-xl bg-amber-50 px-3 py-2 text-[11.5px] font-extrabold text-amber-900">
              {SHU_BASELINE_EXAMPLE.disclaimer}
            </div>
          </div>
        </div>

        {/* Right / Below: Live 3D Waterfall */}
        <div className="kodrati-card flex flex-col justify-between space-y-4 p-4 sm:p-5 xl:col-span-7">
          <div>
            <h2 className="text-sm font-extrabold text-kodrati-navy sm:text-base">
              Visualisasi Jasa Usaha + Jasa Modal
            </h2>
            <div className="mt-3">
              <Waterfall3DChart
                steps={waterfallSteps}
                ariaLabel="Grafik waterfall 3D perkiraan SHU anggota KODRATI"
                height={220}
              />
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <p>
              SHU dihitung per tahun buku berdasarkan kinerja nyata dan ditetapkan oleh Rapat Anggota Tahunan (RAT), bukan imbal hasil tetap.
            </p>
          </div>
        </div>
      </section>

      {/* 6 Porsi Pembagian SHU + 5 Langkah Asal SHU */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="kodrati-card p-4 sm:p-5 lg:col-span-7">
          <div className="flex items-center gap-2">
            <PieChart className="h-4.5 w-4.5 text-kodrati-navy" aria-hidden="true" />
            <h2 className="text-sm font-extrabold text-kodrati-navy sm:text-base">
              6 Porsi Contoh Pembagian SHU
            </h2>
          </div>
          <div className="mt-3">
            <ExtrudedBar3DChart
              data={allocationBars}
              ariaLabel="Grafik batang 3D enam porsi contoh pembagian SHU"
              height={210}
              formatValue={(v) => `${v}%`}
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SHU_ALLOCATION_EXAMPLE.map((item) => (
              <div key={item.key} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs">
                <p className="font-extrabold text-kodrati-navy">
                  {item.label} ({item.percent}%)
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-600">{item.note}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="kodrati-card p-4 sm:p-5 lg:col-span-5">
          <h2 className="text-sm font-extrabold text-kodrati-navy sm:text-base">
            Alur 5 Langkah Penetapan SHU
          </h2>
          <div className="mt-3 space-y-2.5">
            {SHU_ORIGIN_STEPS.map((s) => (
              <div key={s.step} className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 text-xs">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-kodrati-navy text-[11px] font-extrabold text-white">
                  {s.step}
                </span>
                <div>
                  <p className="font-extrabold text-slate-900">{s.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-600">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
