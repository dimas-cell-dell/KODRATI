"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { X, Wallet, Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import { useDrawerDepth } from "./spatial/useDrawerDepth";
import { useSpatialCapabilities } from "./spatial/useSpatialCapabilities";
import { PortalOverlay } from "./spatial/PortalOverlay";
import { formatRupiah, parseForgivingRupiah } from "@/lib/format";
import { useToast } from "./ToastProvider";

export type QuickActionMode = "SETOR" | null;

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

const WAJIB_PRESETS = [
  { amount: 10000, label: "1 bulan (Rp 10.000)" },
  { amount: 30000, label: "3 bulan (Rp 30.000)" },
  { amount: 60000, label: "6 bulan (Rp 60.000)" },
  { amount: 120000, label: "12 bulan di muka (Rp 120.000 • Tier 2 Silver)" },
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

  const payableAccounts = accounts.filter(
    (a) =>
      a.accountType === "SIMPANAN_WAJIB" ||
      (a.accountType === "SIMPANAN_POKOK" && a.balance === 0)
  );

  const [accountId, setAccountId] = useState("");
  const [amountInput, setAmountInput] = useState("10000");
  const [paymentChannel, setPaymentChannel] = useState<"VA_MANDIRI" | "VA_BCA" | "VA_BRI" | "QRIS">(
    "VA_MANDIRI"
  );
  const [note, setNote] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!mode) return;
    setError(null);
    setNote("");
    setIdempotencyKey(`iuran-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
    const initialAccId = defaultAccountId || payableAccounts[0]?.id || "";
    const initialAcc = accounts.find((a) => a.id === initialAccId);
    setAccountId(initialAccId);
    setPaymentChannel("VA_MANDIRI");
    if (initialAcc?.accountType === "SIMPANAN_POKOK") {
      setAmountInput("25000");
    } else {
      setAmountInput("10000");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, defaultAccountId]);

  if (!mode) return null;

  const selectedAcc = accounts.find((a) => a.id === accountId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const amount = parseForgivingRupiah(amountInput);
    if (amount < 10000) {
      setError("Nominal iuran minimal Rp 10.000.");
      return;
    }
    if (!selectedAcc) {
      setError("Pilih jenis simpanan terlebih dahulu.");
      return;
    }

    const txType =
      selectedAcc.accountType === "SIMPANAN_POKOK" ? "SIMPANAN_POKOK" : "SIMPANAN_WAJIB";

    setSubmitting(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          accountId: selectedAcc.id,
          txType,
          amount,
          paymentChannel,
          note: note.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Pembayaran iuran gagal diproses.");
        return;
      }

      pushToast({
        type: "success",
        title: "Pembayaran Iuran Tercatat!",
        description: `${selectedAcc.name} sebesar ${formatRupiah(amount)} tercatat sebagai Modal Sendiri anggota (Ref: ${data.transaction.referenceCode}).`,
      });
      onClose();
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PortalOverlay>
      <div
        className="fixed inset-0 z-[100] flex justify-end"
        role="dialog"
        aria-modal="true"
        aria-label="Bayar Simpanan Wajib dan Pokok"
      >
        <div
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
          onClick={onClose}
        />
        <motion.div
          initial={reducedMotion ? false : { x: 40, opacity: 0.7 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-kodrati-blue text-white">
                <Wallet className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Bayar Simpanan Anggota
                </h2>
                <p className="text-xs text-slate-500">
                  Modal Sendiri via VA Bank / QRIS berizin
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel pembayaran iuran"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-1 flex-col justify-between overflow-y-auto p-5">
            <div className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-kodrati-crimson">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="iuran-acc" className="block text-xs font-bold text-slate-700">
                  Jenis Simpanan (Modal Sendiri)
                </label>
                <select
                  id="iuran-acc"
                  value={accountId}
                  onChange={(e) => {
                    setAccountId(e.target.value);
                    const acc = accounts.find((a) => a.id === e.target.value);
                    if (acc?.accountType === "SIMPANAN_POKOK") setAmountInput("25000");
                    else setAmountInput("10000");
                  }}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-900"
                >
                  {payableAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} (Saldo tercatat: {formatRupiah(acc.balance)})
                    </option>
                  ))}
                </select>
              </div>

              {selectedAcc?.accountType === "SIMPANAN_WAJIB" && (
                <div>
                  <p className="text-xs font-bold text-slate-700">Pilih Periode Simpanan Wajib</p>
                  <div className="mt-2 grid grid-cols-1 gap-2">
                    {WAJIB_PRESETS.map((preset) => {
                      const active = parseForgivingRupiah(amountInput) === preset.amount;
                      return (
                        <button
                          key={preset.amount}
                          type="button"
                          onClick={() => setAmountInput(String(preset.amount))}
                          className={`rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition ${
                            active
                              ? "border-kodrati-blue bg-blue-50 text-kodrati-navy"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="iuran-amount" className="block text-xs font-bold text-slate-700">
                  Nominal Pembayaran (Rp)
                </label>
                <input
                  id="iuran-amount"
                  type="text"
                  inputMode="numeric"
                  readOnly={selectedAcc?.accountType === "SIMPANAN_POKOK"}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="tabular-nums mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-base font-extrabold text-slate-900"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Simpanan Pokok Rp 25.000 (sekali bayar) • Simpanan Wajib kelipatan Rp 10.000/bulan.
                </p>
              </div>

              <div>
                <label htmlFor="iuran-channel" className="block text-xs font-bold text-slate-700">
                  Kanal Pembayaran (Penyedia Berizin)
                </label>
                <select
                  id="iuran-channel"
                  value={paymentChannel}
                  onChange={(e) => setPaymentChannel(e.target.value as typeof paymentChannel)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-900"
                >
                  <option value="VA_MANDIRI">Virtual Account Bank Mandiri</option>
                  <option value="VA_BCA">Virtual Account Bank BCA</option>
                  <option value="VA_BRI">Virtual Account Bank BRI</option>
                  <option value="QRIS">QRIS Terverifikasi</option>
                </select>
              </div>

              <div>
                <label htmlFor="iuran-note" className="block text-xs font-bold text-slate-700">
                  Catatan (Opsional)
                </label>
                <input
                  id="iuran-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Misal: Simpanan Wajib Januari 2027"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                />
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-[11px] leading-relaxed text-emerald-950">
                <p className="flex items-center gap-1.5 font-bold">
                  <ShieldCheck className="h-4 w-4 text-emerald-700" />
                  Modal Sendiri Anggota (UU 25/1992)
                </p>
                <p className="mt-0.5">
                  Simpanan Pokok dan Wajib adalah modal anggota, bukan biaya, dan dikembalikan sesuai ART jika keanggotaan berakhir setelah kewajiban diselesaikan.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-kodrati-blue text-sm font-extrabold text-white hover:bg-kodrati-blue-hover disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses Pembayaran...
                </>
              ) : (
                `Konfirmasi Bayar ${formatRupiah(parseForgivingRupiah(amountInput))}`
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </PortalOverlay>
  );
}
