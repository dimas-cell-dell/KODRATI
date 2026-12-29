"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useDrawerDepth } from "./spatial/useDrawerDepth";
import { useSpatialCapabilities } from "./spatial/useSpatialCapabilities";
import { PortalOverlay } from "./spatial/PortalOverlay";
import {
  X,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  ArrowLeftRight,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { formatRupiah, parseForgivingRupiah } from "@/lib/format";
import { useToast } from "./ToastProvider";

export type QuickActionMode = "SETOR" | "TARIK" | "BAYAR" | "TRANSFER" | null;

export interface DrawerAccountOption {
  id: string;
  name: string;
  accountType: string;
  capitalBucket: string;
  balance: number;
}

interface QuickActionDrawerProps {
  mode: QuickActionMode;
  accounts: DrawerAccountOption[];
  defaultAccountId?: string;
  onClose: () => void;
}

const PRESET_AMOUNTS = [50000, 100000, 250000, 500000];
const WAJIB_PRESETS = [
  { amount: 10000, label: "Rp 10.000 (1 Bln)" },
  { amount: 20000, label: "Rp 20.000 (2 Bln)" },
  { amount: 30000, label: "Rp 30.000 (3 Bln)" },
  { amount: 60000, label: "Rp 60.000 (6 Bln)" },
];

export function QuickActionDrawer({
  mode,
  accounts,
  defaultAccountId,
  onClose,
}: QuickActionDrawerProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const { reducedMotion } = useSpatialCapabilities();
  useDrawerDepth(Boolean(mode));

  const voluntaryAccounts = accounts.filter((a) => a.capitalBucket === "ALOKASI_SUKARELA_ANGGOTA");
  const depositAccounts = accounts.filter(
    (a) => a.accountType !== "SIMPANAN_POKOK" || a.balance === 0
  );

  const [accountId, setAccountId] = useState("");
  const [targetAccountId, setTargetAccountId] = useState("");
  const [amountInput, setAmountInput] = useState("250000");
  const [paymentChannel, setPaymentChannel] = useState<"VA_MANDIRI" | "VA_BCA" | "VA_BRI" | "QRIS" | "INTERNAL_POS" | "BANK_TRANSFER">("VA_MANDIRI");
  const [note, setNote] = useState("");
  const [txPin, setTxPin] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const requiresPin = mode === "TARIK" || mode === "BAYAR" || mode === "TRANSFER";

  useEffect(() => {
    if (!mode) return;
    setError(null);
    setNote("");
    setTxPin("");
    setIdempotencyKey(`tx-${mode}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
    if (mode === "SETOR") {
      const initialAccId = defaultAccountId || depositAccounts[0]?.id || "";
      const initialAcc = accounts.find((a) => a.id === initialAccId);
      setAccountId(initialAccId);
      setPaymentChannel("VA_MANDIRI");
      if (initialAcc?.accountType === "SIMPANAN_POKOK") {
        setAmountInput("25000");
      } else if (initialAcc?.accountType === "SIMPANAN_WAJIB") {
        setAmountInput("10000");
      } else {
        setAmountInput("100000");
      }
    } else if (mode === "TARIK") {
      setAccountId(defaultAccountId || voluntaryAccounts[0]?.id || "");
      setPaymentChannel("BANK_TRANSFER");
      setAmountInput("100000");
    } else if (mode === "BAYAR") {
      setAccountId(voluntaryAccounts[0]?.id || "");
      setPaymentChannel("QRIS");
      setAmountInput("85000");
    } else if (mode === "TRANSFER") {
      setAccountId(voluntaryAccounts[0]?.id || "");
      setTargetAccountId(voluntaryAccounts[1]?.id || "");
      setPaymentChannel("INTERNAL_POS");
      setAmountInput("150000");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, defaultAccountId]);

  if (!mode) return null;

  const selectableAccounts = mode === "SETOR" ? depositAccounts : voluntaryAccounts;
  const selectedAcc = accounts.find((a) => a.id === accountId);

  const meta = {
    SETOR: {
      title: "Setor Simpanan / Top Up Tabungan",
      subtitle: "Diproses melalui Virtual Account Bank / QRIS berizin (rekening resmi koperasi).",
      icon: ArrowDownLeft,
      color: "bg-blue-600",
      cta: "Konfirmasi Setoran",
    },
    TARIK: {
      title: "Tarik Simpanan Sukarela",
      subtitle: "Pencairan pos tabungan sukarela ke rekening bank terdaftar atas nama anggota.",
      icon: ArrowUpRight,
      color: "bg-teal-600",
      cta: "Proses Penarikan",
    },
    BAYAR: {
      title: "Bayar Tagihan / QRIS Koperasi",
      subtitle: "Pembayaran pesanan UMKM, iuran kegiatan, atau tagihan mitra KODRATI.",
      icon: Receipt,
      color: "bg-amber-500",
      cta: "Bayar Sekarang",
    },
    TRANSFER: {
      title: "Transfer Antar-Pos Tabungan",
      subtitle: "Realokasi dana antar pos tabungan terencana milik Anda tanpa biaya admin.",
      icon: ArrowLeftRight,
      color: "bg-rose-600",
      cta: "Kirim Realokasi",
    },
  }[mode];

  const Icon = meta.icon;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const amount = parseForgivingRupiah(amountInput);
    if (amount < 10000) {
      setError("Nominal transaksi minimal Rp 10.000.");
      return;
    }
    if (!accountId) {
      setError("Pilih rekening atau pos tabungan terlebih dahulu.");
      return;
    }
    if (mode === "TRANSFER" && (!targetAccountId || targetAccountId === accountId)) {
      setError("Pilih pos tabungan tujuan yang berbeda dari pos asal.");
      return;
    }
    if (requiresPin && !/^\d{6}$/.test(txPin.trim())) {
      setError("Masukkan 6 digit PIN Transaksi untuk verifikasi keamanan (PIN demo: 123456).");
      return;
    }

    const txType =
      mode === "SETOR"
        ? selectedAcc?.accountType === "SIMPANAN_POKOK"
          ? "SIMPANAN_POKOK"
          : selectedAcc?.accountType === "SIMPANAN_WAJIB"
            ? "SIMPANAN_WAJIB"
            : "TABUNGAN_SETOR"
        : mode === "TARIK"
          ? "TABUNGAN_TARIK"
          : mode === "BAYAR"
            ? "BAYAR"
            : "TRANSFER";

    setSubmitting(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: idempotencyKey || `tx-${mode}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          accountId,
          targetAccountId: mode === "TRANSFER" ? targetAccountId : undefined,
          txType,
          amount,
          paymentChannel,
          note: note.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Transaksi gagal diproses.");
        return;
      }

      pushToast({
        type: "success",
        title: `${meta.title} Berhasil`,
        description: `Ref ${data.transaction.referenceCode} • ${formatRupiah(amount)} tercatat pada buku besar koperasi.`,
      });
      onClose();
      router.refresh();
    } catch {
      setError("Koneksi terputus. Nilai formulir Anda tetap tersimpan, silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PortalOverlay>
      <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-label={meta.title}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[3px]"
        onClick={onClose}
      />
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { x: 40, opacity: 0.92 }}
        animate={reducedMotion ? { opacity: 1 } : { x: 0, opacity: 1 }}
        transition={reducedMotion ? { duration: 0.01 } : { type: "spring", stiffness: 340, damping: 32 }}
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${meta.color}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{meta.title}</h2>
              <p className="mt-0.5 text-xs text-slate-500">{meta.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel transaksi"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col justify-between overflow-y-auto p-5">
          <div className="space-y-4">
            {error && (
              <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="qa-account" className="block text-xs font-bold text-slate-700">
                {mode === "SETOR" ? "Tujuan Simpanan / Pos Tabungan *" : "Sumber Dana (Pos Sukarela Anggota) *"}
              </label>
              <select
                id="qa-account"
                value={accountId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setAccountId(nextId);
                  setError(null);
                  if (mode === "SETOR") {
                    const nextAcc = accounts.find((a) => a.id === nextId);
                    if (nextAcc?.accountType === "SIMPANAN_POKOK") setAmountInput("25000");
                    else if (nextAcc?.accountType === "SIMPANAN_WAJIB") setAmountInput("10000");
                  }
                }}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-900 focus:border-kodrati-blue focus:outline-none"
              >
                {selectableAccounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} — Saldo: {formatRupiah(acc.balance)}
                  </option>
                ))}
              </select>
              {mode === "TARIK" && (
                <p className="mt-1 text-[11px] text-slate-500">
                  Simpanan Pokok & Wajib merupakan Modal Sendiri AD/ART sehingga tidak tersedia untuk penarikan harian.
                </p>
              )}
            </div>

            {mode === "TRANSFER" && (
              <div>
                <label htmlFor="qa-target" className="block text-xs font-bold text-slate-700">
                  Pos Tabungan Tujuan *
                </label>
                <select
                  id="qa-target"
                  value={targetAccountId}
                  onChange={(e) => {
                    setTargetAccountId(e.target.value);
                    setError(null);
                  }}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-900 focus:border-kodrati-blue focus:outline-none"
                >
                  {voluntaryAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} — Saldo: {formatRupiah(acc.balance)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="qa-amount" className="block text-xs font-bold text-slate-700">
                Nominal Transaksi (Rupiah) *
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-bold text-slate-500">
                  Rp
                </span>
                <input
                  id="qa-amount"
                  type="text"
                  inputMode="numeric"
                  value={new Intl.NumberFormat("id-ID").format(parseForgivingRupiah(amountInput))}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    setError(null);
                  }}
                  className="tabular-nums h-12 w-full rounded-xl border border-slate-200 pr-4 pl-10 text-base font-extrabold text-slate-900 focus:border-kodrati-blue focus:outline-none"
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {mode === "SETOR" && selectedAcc?.accountType === "SIMPANAN_POKOK" ? (
                  <span className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-kodrati-navy">
                    Nominal Tetap: Rp 25.000 (Sekali Bayar)
                  </span>
                ) : mode === "SETOR" && selectedAcc?.accountType === "SIMPANAN_WAJIB" ? (
                  WAJIB_PRESETS.map((p) => (
                    <button
                      key={p.amount}
                      type="button"
                      onClick={() => setAmountInput(String(p.amount))}
                      className="tabular-nums rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-kodrati-blue hover:bg-blue-50 hover:text-kodrati-blue"
                    >
                      {p.label}
                    </button>
                  ))
                ) : (
                  PRESET_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmountInput(String(amt))}
                      className="tabular-nums rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-kodrati-blue hover:bg-blue-50 hover:text-kodrati-blue"
                    >
                      {formatRupiah(amt)}
                    </button>
                  ))
                )}
              </div>
            </div>

            {mode !== "TRANSFER" && (
              <div>
                <label htmlFor="qa-channel" className="block text-xs font-bold text-slate-700">
                  Kanal Bank / Payment Gateway Berizin *
                </label>
                <select
                  id="qa-channel"
                  value={paymentChannel}
                  onChange={(e) => setPaymentChannel(e.target.value as typeof paymentChannel)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-900 focus:border-kodrati-blue focus:outline-none"
                >
                  <option value="VA_MANDIRI">Virtual Account Bank Mandiri</option>
                  <option value="VA_BCA">Virtual Account Bank BCA</option>
                  <option value="VA_BRI">Virtual Account Bank BRI</option>
                  <option value="QRIS">QRIS Nasional Terverifikasi</option>
                  <option value="BANK_TRANSFER">Transfer Rekening Bank Terdaftar</option>
                </select>
              </div>
            )}

            <div>
              <label htmlFor="qa-note" className="block text-xs font-bold text-slate-700">
                Catatan Transaksi (Opsional)
              </label>
              <input
                id="qa-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Misal: Iuran bulan Agustus 2026 atau alokasi pendidikan"
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-kodrati-blue focus:outline-none"
              />
            </div>

            {requiresPin && (
              <div>
                <label htmlFor="qa-pin" className="block text-xs font-bold text-slate-700">
                  Verifikasi PIN Transaksi (6 Digit) *
                </label>
                <input
                  id="qa-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  value={txPin}
                  onChange={(e) => {
                    setTxPin(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setError(null);
                  }}
                  placeholder="Masukkan 6 digit PIN (Demo: 123456)"
                  className="tabular-nums mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-bold tracking-widest text-slate-900 placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 focus:border-kodrati-blue focus:outline-none"
                />
              </div>
            )}

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-[11px] leading-relaxed text-emerald-900">
              <p className="flex items-center gap-1.5 font-bold">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
                Kepatuhan Pembukuan & Sistem Pembayaran
              </p>
              <p className="mt-1">
                KODRATI bukan PJP. Transaksi ini dicatat otomatis dalam buku besar double-entry dan dilengkapi Audit Trail SPI.
              </p>
            </div>
          </div>

          <div className="mt-6 flex gap-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-kodrati-navy text-sm font-bold text-white transition hover:bg-kodrati-navy-hover disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                meta.cta
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
    </PortalOverlay>
  );
}
