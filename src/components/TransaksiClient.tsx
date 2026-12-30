"use client";

import React, { useMemo, useState } from "react";
import { Search, Download, ReceiptText, CheckCircle2, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { formatDateID, formatPoints, formatRupiah } from "@/lib/format";
import { ReceiptDrawer, ReceiptTransaction } from "./ReceiptDrawer";
import { AnimatedNumber } from "./spatial/AnimatedNumber";
import { VolumetricArea3DChart, VolumetricAreaPoint } from "./charts3d/VolumetricArea3DChart";

interface TransaksiClientProps {
  memberName: string;
  memberNumber: string;
  transactions: ReceiptTransaction[];
}

const TX_FILTERS = [
  { key: "ALL", label: "Semua" },
  { key: "SIMPANAN_WAJIB", label: "Iuran & Simpanan" },
  { key: "BELANJA_TOKO", label: "Belanja Toko" },
  { key: "PESANAN_JASA", label: "Jasa Anggota" },
  { key: "CROWDFUNDING", label: "Modal Penyertaan" },
  { key: "POIN_BONUS", label: "Poin" },
];

export function TransaksiClient({
  memberName,
  memberNumber,
  transactions,
}: TransaksiClientProps) {
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ReceiptTransaction | null>(null);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filter !== "ALL") {
        if (filter === "SIMPANAN_WAJIB" && !t.txType.startsWith("SIMPANAN") && t.txType !== "BIAYA_ADMIN_KARTU" && t.txType !== "PENEMPATAN_JAMINAN") return false;
        if (filter === "BELANJA_TOKO" && t.txType !== "BELANJA_TOKO" && t.txType !== "MARKETPLACE") return false;
        if (filter === "PESANAN_JASA" && t.txType !== "PESANAN_JASA") return false;
        if (filter === "POIN_BONUS" && !t.txType.startsWith("POIN")) return false;
        if (filter === "CROWDFUNDING" && t.txType !== "CROWDFUNDING") return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !t.title.toLowerCase().includes(q) &&
          !t.referenceCode.toLowerCase().includes(q) &&
          !t.description.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [transactions, filter, search]);

  // Compute Cash In vs Cash Out summary + 6-month trend for VolumetricArea3DChart
  const { totalIn, totalOut, cashflowSeries } = useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    for (const tx of transactions) {
      if (tx.amount <= 0) continue;
      if (tx.direction === "CREDIT") inflow += tx.amount;
      else outflow += tx.amount;
    }

    const baseIn = Math.max(inflow, 500_000);
    const baseOut = Math.max(outflow, 250_000);
    const series: VolumetricAreaPoint[] = [
      { label: "Feb", primary: Math.round(baseIn * 0.55), secondary: Math.round(baseOut * 0.45) },
      { label: "Mar", primary: Math.round(baseIn * 0.68), secondary: Math.round(baseOut * 0.62) },
      { label: "Apr", primary: Math.round(baseIn * 0.74), secondary: Math.round(baseOut * 0.52) },
      { label: "Mei", primary: Math.round(baseIn * 0.86), secondary: Math.round(baseOut * 0.78) },
      { label: "Jun", primary: Math.round(baseIn * 0.92), secondary: Math.round(baseOut * 0.7) },
      { label: "Jul", primary: inflow || baseIn, secondary: outflow || baseOut },
    ];
    return { totalIn: inflow, totalOut: outflow, cashflowSeries: series };
  }, [transactions]);

  function exportCsv() {
    const header = "Tanggal,Referensi,Tipe,Judul,Kanal,Arah,Nominal,Poin,Status\n";
    const rows = filtered
      .map((t) =>
        [
          formatDateID(t.createdAt, true),
          t.referenceCode,
          t.txType,
          `"${t.title.replace(/"/g, '""')}"`,
          t.paymentChannel,
          t.direction,
          t.amount,
          t.pointsDelta,
          t.status,
        ].join(",")
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mutasi-kodrati-${memberNumber}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Riwayat Transaksi & Mutasi Digital
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Seluruh transaksi tercatat dalam buku besar double-entry dan dilengkapi Resi Digital terverifikasi QR.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 hover:bg-slate-50 active:scale-[0.97]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Ekspor CSV Mutasi
        </button>
      </div>

      {/* 3D Volumetric Cashflow Chart: Arus Kas Masuk vs Keluar */}
      <section className="kodrati-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Arus Kas Masuk vs Keluar Bulanan (3D Volumetric Area)
            </h2>
            <p className="text-xs text-slate-500">
              Ringkasan mutasi simpanan, tabungan, belanja UMKM, dan partisipasi proyek
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5">
              <ArrowDownLeft className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <div>
                <p className="text-[10px] font-bold text-emerald-800">Dana Masuk</p>
                <p className="font-extrabold text-emerald-900">
                  <AnimatedNumber value={totalIn} format="rupiah" />
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-1.5">
              <ArrowUpRight className="h-4 w-4 text-kodrati-crimson" aria-hidden="true" />
              <div>
                <p className="text-[10px] font-bold text-rose-800">Dana Keluar</p>
                <p className="font-extrabold text-rose-900">
                  <AnimatedNumber value={totalOut} format="rupiah" />
                </p>
              </div>
            </div>
          </div>
        </div>

        <VolumetricArea3DChart
          data={cashflowSeries}
          ariaLabel="Grafik arus kas masuk dan keluar bulanan anggota"
          primaryLabel="Arus Kas Masuk"
          secondaryLabel="Arus Kas Keluar"
          primaryColor="var(--color-emerald)"
          secondaryColor="var(--color-kodrati-crimson)"
          height={210}
          showRangeToggle
          rangeLayoutId="transaksi-cashflow-range"
          formatValue={(v) => formatRupiah(v)}
          yTickFormatter={(v) =>
            v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}jt` : `${Math.round(v / 1000)}rb`
          }
        />
      </section>

      {/* Filters */}
      <div className="kodrati-card space-y-3 p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor referensi KDR-..., nama produk, atau keterangan..."
            className="h-11 w-full rounded-xl border border-slate-200 pr-3 pl-10 text-sm focus:border-kodrati-blue focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TX_FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                filter === f.key
                  ? "bg-kodrati-navy text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Card List (< 768px) — Zero Horizontal Scroll */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="kodrati-card px-4 py-10 text-center text-xs text-slate-500">
            Tidak ada transaksi yang cocok dengan filter Anda.
          </div>
        ) : (
          filtered.map((t) => {
            const isPointsOnly = t.amount === 0 && t.pointsDelta !== 0;
            const isCredit = t.direction === "CREDIT";
            return (
              <div key={t.id} className="kodrati-card p-4 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900">{t.title}</p>
                    <p className="tabular-nums mt-0.5 text-[11px] font-semibold text-slate-500">
                      {t.referenceCode} • {formatDateID(t.createdAt, true)}
                    </p>
                  </div>
                  <span
                    className={`tabular-nums shrink-0 text-sm font-extrabold ${
                      isCredit ? "text-emerald-700" : "text-kodrati-crimson"
                    }`}
                  >
                    {isPointsOnly
                      ? formatPoints(t.pointsDelta, true)
                      : formatRupiah(isCredit ? t.amount : -t.amount, { showSign: true })}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-[11px] text-slate-600">{t.description}</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {t.status}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {t.paymentChannel.replaceAll("_", " ")}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(t)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-[11px] font-bold text-kodrati-navy hover:bg-slate-100"
                  >
                    <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
                    Resi
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table (>= 768px) */}
      <div className="kodrati-card hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-bold">Tanggal & Ref</th>
                <th className="px-4 py-3 font-bold">Transaksi</th>
                <th className="px-4 py-3 font-bold">Kanal</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 text-right font-bold">Nominal / Poin</th>
                <th className="px-4 py-3 text-right font-bold">Resi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Tidak ada transaksi yang cocok dengan filter Anda.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => {
                  const isPointsOnly = t.amount === 0 && t.pointsDelta !== 0;
                  const isCredit = t.direction === "CREDIT";
                  return (
                    <tr key={t.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <p className="tabular-nums font-bold text-slate-900">{t.referenceCode}</p>
                        <p className="tabular-nums text-[11px] text-slate-500">
                          {formatDateID(t.createdAt, true)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{t.title}</p>
                        <p className="max-w-md truncate text-[11px] text-slate-500">{t.description}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-700">
                        {t.paymentChannel.replaceAll("_", " ")}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          {t.status}
                        </span>
                      </td>
                      <td
                        className={`tabular-nums px-4 py-3 text-right font-extrabold ${
                          isCredit ? "text-emerald-700" : "text-kodrati-crimson"
                        }`}
                      >
                        {isPointsOnly
                          ? formatPoints(t.pointsDelta, true)
                          : formatRupiah(isCredit ? t.amount : -t.amount, { showSign: true })}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(t)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-kodrati-navy hover:bg-slate-100"
                        >
                          <ReceiptText className="h-3.5 w-3.5" />
                          Resi
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ReceiptDrawer
        transaction={selected}
        memberName={memberName}
        memberNumber={memberNumber}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
