"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { PieChart, ShieldCheck, Info, ArrowRight, RotateCcw } from "lucide-react";
import {
  calculateSHUEstimate,
  SHU_ALLOCATION_EXAMPLE,
  SHU_BASELINE_EXAMPLE,
} from "@/lib/domain";
import { formatRupiah } from "@/lib/format";
import { AnimatedNumber } from "./spatial/AnimatedNumber";
import { ExtrudedBar3DChart, ExtrudedBarDatum } from "./charts3d/ExtrudedBar3DChart";
import { Waterfall3DChart, WaterfallStep3D } from "./charts3d/Waterfall3DChart";

interface ShuClientProps {
  memberName: string;
  memberModalSendiri: number;
  initialTransactionVolume: number;
}

const SHU_ORIGIN_STEPS = [
  { step: "1", title: "Pendapatan", desc: "Komisi titip jual, margin beli putus & komisi jasa anggota" },
  { step: "2", title: "Biaya", desc: "Dikurangi biaya operasional, logistik, dan penyusutan" },
  { step: "3", title: "Konsolidasi", desc: "Laporan Kota → Provinsi → Nasional digabung jadi 1 buku" },
  { step: "4", title: "Pemeriksaan", desc: "Diperiksa Pengawas Independen & SPI sebelum disajikan" },
  { step: "5", title: "Rapat Anggota", desc: "RAT menetapkan porsi resmi & pembagian SHU tahun buku" },
];

export function ShuClient({
  memberName,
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
        label: "Perkiraan Total SHU Saya",
        shortLabel: "Total SHU",
        value: estimate.totalEstimatedSHU,
        kind: "total",
        note: SHU_BASELINE_EXAMPLE.disclaimer,
      },
    ],
    [estimate, annualVolume, memberModalSendiri]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Perkiraan SHU Anggota
            </h1>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
              {SHU_BASELINE_EXAMPLE.disclaimer}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Semakin aktif berbelanja di Toko Koperasi, menitipkan produk UMKM, atau memesan Jasa Anggota, semakin besar porsi Jasa Usaha SHU Anda.
          </p>
        </div>
        <Link
          href="/marketplace"
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-kodrati-crimson px-4 text-xs font-extrabold text-white shadow-sm hover:bg-kodrati-crimson-hover"
        >
          Tambah Transaksi di Toko
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Hero Perkiraan SHU + Interactive Slider (Demo 4) */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="kodrati-card flex flex-col justify-between bg-gradient-to-br from-kodrati-navy via-kodrati-navy-hover to-kodrati-navy-light p-6 text-white xl:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-300">
                Perkiraan Bagian SHU — {memberName}
              </p>
              <span className="rounded-full bg-kodrati-gold/20 px-2.5 py-0.5 text-[10.5px] font-extrabold text-kodrati-gold-light ring-1 ring-kodrati-gold/40">
                Per Tahun Buku
              </span>
            </div>
            <p className="mt-2 text-4xl font-extrabold text-kodrati-gold-light">
              <AnimatedNumber value={estimate.totalEstimatedSHU} format="rupiah" />
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                <p className="text-[11px] text-slate-300">Jasa usaha (40%)</p>
                <p className="tabular-nums mt-0.5 text-lg font-extrabold text-emerald-300">
                  {formatRupiah(estimate.memberJasaUsaha)}
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                <p className="text-[11px] text-slate-300">Jasa modal (25%)</p>
                <p className="tabular-nums mt-0.5 text-lg font-extrabold text-blue-200">
                  {formatRupiah(estimate.memberJasaModal)}
                </p>
              </div>
            </div>
          </div>

          {/* Slider "Belanja saya setahun" */}
          <div className="mt-5 rounded-xl border border-white/15 bg-white/10 p-4">
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <label htmlFor="shu-belanja-slider">Belanja saya setahun</label>
              <span className="tabular-nums text-kodrati-gold-light">
                {formatRupiah(annualVolume)}
              </span>
            </div>
            <input
              id="shu-belanja-slider"
              type="range"
              min={0}
              max={50_000_000}
              step={100_000}
              value={annualVolume}
              onChange={(e) => setAnnualVolume(Number(e.target.value))}
              className="mt-2.5 w-full accent-kodrati-gold"
            />
            <div className="tabular-nums flex items-center justify-between text-[11px] text-slate-300">
              <span>Rp 0</span>
              <span>Rp 25 jt</span>
              <span>Rp 50 jt</span>
            </div>
            {annualVolume !== initialTransactionVolume && (
              <button
                type="button"
                onClick={() => setAnnualVolume(initialTransactionVolume)}
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-kodrati-gold-light hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Kembalikan ke transaksi aktual ({formatRupiah(initialTransactionVolume)})
              </button>
            )}
          </div>
        </div>

        {/* Waterfall + Dasar Contoh */}
        <div className="kodrati-card space-y-4 p-5 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Rincian Jasa Usaha + Jasa Modal (Live 3D Waterfall)
              </h2>
              <p className="text-xs text-slate-500">
                Geser slider &ldquo;Belanja saya setahun&rdquo; untuk melihat dampak transaksi terhadap SHU.
              </p>
            </div>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10.5px] font-extrabold text-amber-900">
              Angka contoh, porsi ditetapkan RAT
            </span>
          </div>

          <Waterfall3DChart
            steps={waterfallSteps}
            ariaLabel="Grafik waterfall 3D perkiraan SHU anggota KODRATI"
            height={215}
          />

          {/* Kotak Dasar Contoh */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <p className="font-extrabold text-kodrati-navy">Dasar Contoh Perhitungan (500 Anggota)</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div>
                <p className="text-[11px] text-slate-500">SHU Bersih Koperasi</p>
                <p className="tabular-nums font-extrabold text-slate-900">Rp 100.000.000</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Total Transaksi</p>
                <p className="tabular-nums font-extrabold text-slate-900">Rp 1.200.000.000</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Total Simpanan Anggota</p>
                <p className="tabular-nums font-extrabold text-slate-900">Rp 72.500.000</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Porsi Jasa Usaha</p>
                <p className="tabular-nums font-extrabold text-kodrati-crimson">40% (Rp 40 jt)</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Porsi Jasa Modal</p>
                <p className="tabular-nums font-extrabold text-kodrati-blue">25% (Rp 25 jt)</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Simpanan Anda</p>
                <p className="tabular-nums font-extrabold text-emerald-700">
                  {formatRupiah(memberModalSendiri)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Porsi Pembagian SHU (3D Extruded Bar Chart) + 5 Langkah Asal SHU */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="kodrati-card p-5 lg:col-span-7">
          <div className="flex items-center gap-2">
            <PieChart className="h-5 w-5 text-kodrati-navy" aria-hidden="true" />
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                6 Porsi Contoh Pembagian SHU (Slide 29)
              </h2>
              <p className="text-xs text-slate-500">
                Porsi resmi ditetapkan oleh Rapat Anggota Tahunan (RAT) setiap akhir tahun buku.
              </p>
            </div>
          </div>
          <div className="mt-4">
            <ExtrudedBar3DChart
              data={allocationBars}
              ariaLabel="Grafik batang 3D enam porsi contoh pembagian SHU"
              height={230}
              formatValue={(v) => `${v}%`}
            />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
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

        <div className="kodrati-card flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Alur 5 Langkah Asal &amp; Penetapan SHU
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              SHU berasal dari kinerja nyata usaha koperasi, bukan janji imbal hasil tetap.
            </p>

            <div className="mt-4 space-y-3">
              {SHU_ORIGIN_STEPS.map((s) => (
                <div key={s.step} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-kodrati-navy text-xs font-extrabold text-white">
                    {s.step}
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">{s.title}</p>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-600">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <p>
              <strong>Integritas SHU:</strong> SHU dihitung per tahun buku berdasarkan surplus bersih nyata dan ditetapkan oleh RAT. Tidak boleh dijanjikan sebagai imbal hasil tetap.
            </p>
          </div>
        </div>
      </section>

      <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-kodrati-blue" aria-hidden="true" />
        <p>
          Ingin meningkatkan porsi Jasa Usaha secara nyata? Belanja produk UMKM di{" "}
          <Link href="/marketplace" className="font-bold text-kodrati-blue hover:underline">
            Toko Koperasi
          </Link>{" "}
          atau gunakan{" "}
          <Link href="/jasa" className="font-bold text-kodrati-blue hover:underline">
            Jasa Milik Anggota
          </Link>{" "}
          — setiap pesanan tercatat otomatis pada volume transaksi tahun berjalan Anda.
        </p>
      </div>
    </div>
  );
}
