"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { X, PiggyBank, Loader2, AlertCircle } from "lucide-react";
import { formatRupiah, parseForgivingRupiah } from "@/lib/format";
import { useToast } from "./ToastProvider";
import { useDrawerDepth } from "./spatial/useDrawerDepth";
import { useSpatialCapabilities } from "./spatial/useSpatialCapabilities";
import { PortalOverlay } from "./spatial/PortalOverlay";

interface OpenSavingsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function OpenSavingsDrawer({ open, onClose }: OpenSavingsDrawerProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const { reducedMotion } = useSpatialCapabilities();
  useDrawerDepth(open);
  const [name, setName] = useState("");
  const [targetInput, setTargetInput] = useState("2500000");
  const [autoDebitDay, setAutoDebitDay] = useState("10");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const targetAmount = parseForgivingRupiah(targetInput);
    if (name.trim().length < 3) {
      setError("Nama pos tabungan minimal 3 karakter.");
      return;
    }
    if (targetAmount < 100000) {
      setError("Target dana minimal Rp 100.000.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/savings/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          targetAmount,
          autoDebitDay: Number(autoDebitDay) || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membuka pos tabungan baru.");
        return;
      }
      pushToast({
        type: "success",
        title: "Pos Tabungan Baru Dibuka",
        description: `${data.account.name} dengan target ${formatRupiah(targetAmount)} siap digunakan.`,
      });
      setName("");
      onClose();
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PortalOverlay>
      <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-label="Buka Pos Tabungan Baru">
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
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <PiggyBank className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Buka Tabungan Baru</h2>
              <p className="text-xs text-slate-500">Pos Simpanan Sukarela Terencana Khusus Anggota</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form buka tabungan"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col justify-between p-5">
          <div className="space-y-4">
            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="sav-name" className="block text-xs font-bold text-slate-700">
                Nama Pos Tabungan *
              </label>
              <input
                id="sav-name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                placeholder="Misal: Tabungan Modal Alat UMKM atau Tabungan Umrah"
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-900 focus:border-kodrati-blue focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="sav-target" className="block text-xs font-bold text-slate-700">
                Target Dana (Rupiah) *
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-bold text-slate-500">
                  Rp
                </span>
                <input
                  id="sav-target"
                  type="text"
                  inputMode="numeric"
                  value={new Intl.NumberFormat("id-ID").format(parseForgivingRupiah(targetInput))}
                  onChange={(e) => setTargetInput(e.target.value)}
                  className="tabular-nums h-11 w-full rounded-xl border border-slate-200 pr-3 pl-10 text-sm font-bold text-slate-900 focus:border-kodrati-blue focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="sav-day" className="block text-xs font-bold text-slate-700">
                Tanggal Pengingat Setoran Rutin (1–28)
              </label>
              <input
                id="sav-day"
                type="number"
                min={1}
                max={28}
                value={autoDebitDay}
                onChange={(e) => setAutoDebitDay(e.target.value)}
                className="tabular-nums mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-900 focus:border-kodrati-blue focus:outline-none"
              />
            </div>
          </div>

          <div className="flex gap-2.5 border-t border-slate-200 pt-4">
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
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-kodrati-navy text-sm font-bold text-white hover:bg-kodrati-navy-hover disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan & Buka Pos Tabungan"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
    </PortalOverlay>
  );
}
