"use client";

import React from "react";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Printer, X } from "lucide-react";
import { formatDateID, formatPoints, formatRupiah } from "@/lib/format";
import { BrandLogo } from "./BrandLogo";
import { useDrawerDepth } from "./spatial/useDrawerDepth";
import { useSpatialCapabilities } from "./spatial/useSpatialCapabilities";
import { PortalOverlay } from "./spatial/PortalOverlay";

export interface ReceiptTransaction {
  id: string;
  title: string;
  description: string;
  txType: string;
  direction: string;
  amount: number;
  pointsDelta: number;
  paymentChannel: string;
  referenceCode: string;
  status: string;
  createdAt: string;
  accountName?: string | null;
}

interface ReceiptDrawerProps {
  transaction: ReceiptTransaction | null;
  memberName: string;
  memberNumber: string;
  onClose: () => void;
}

export function ReceiptDrawer({
  transaction,
  memberName,
  memberNumber,
  onClose,
}: ReceiptDrawerProps) {
  const { reducedMotion } = useSpatialCapabilities();
  useDrawerDepth(Boolean(transaction));
  if (!transaction) return null;

  const isPointsOnly = transaction.amount === 0 && transaction.pointsDelta !== 0;

  return (
    <PortalOverlay>
      <div
        className="fixed inset-0 z-[100] flex justify-end"
        role="dialog"
        aria-modal="true"
        aria-label="Resi Digital Bukti Transaksi"
      >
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
          <h2 className="text-base font-bold text-slate-900">Resi Digital Transaksi</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup resi"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-4">
              <BrandLogo variant="compact" size="sm" />
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {transaction.status}
              </span>
            </div>

            <div className="py-5 text-center">
              <p className="text-xs font-semibold text-slate-500">{transaction.title}</p>
              <p
                className={`tabular-nums mt-1.5 text-2xl font-extrabold ${
                  transaction.direction === "CREDIT" ? "text-emerald-700" : "text-slate-900"
                }`}
              >
                {isPointsOnly
                  ? formatPoints(transaction.pointsDelta, true)
                  : formatRupiah(
                      transaction.direction === "CREDIT" ? transaction.amount : -transaction.amount,
                      { showSign: true }
                    )}
              </p>
              <p className="tabular-nums mt-1 text-xs text-slate-500">
                {formatDateID(transaction.createdAt, true)} WIB
              </p>
            </div>

            <dl className="space-y-2.5 border-t border-dashed border-slate-300 pt-4 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">No. Referensi</dt>
                <dd className="tabular-nums font-bold text-slate-900">{transaction.referenceCode}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Nama Anggota</dt>
                <dd className="font-semibold text-slate-900">{memberName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Nomor Anggota</dt>
                <dd className="tabular-nums font-semibold text-slate-900">{memberNumber}</dd>
              </div>
              {transaction.accountName && (
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Pos / Rekening</dt>
                  <dd className="font-semibold text-slate-900">{transaction.accountName}</dd>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Kanal Pembayaran</dt>
                <dd className="font-semibold text-slate-900">
                  {transaction.paymentChannel.replaceAll("_", " ")}
                </dd>
              </div>
              {transaction.pointsDelta !== 0 && (
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Poin Investasi</dt>
                  <dd className="tabular-nums font-bold text-amber-700">
                    {formatPoints(transaction.pointsDelta, true)}
                  </dd>
                </div>
              )}
              <div className="pt-1">
                <dt className="text-slate-500">Keterangan</dt>
                <dd className="mt-0.5 leading-relaxed text-slate-700">{transaction.description}</dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-col items-center border-t border-dashed border-slate-300 pt-4">
              <div className="rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200">
                <QRCodeSVG
                  value={`KODRATI-RECEIPT|${transaction.referenceCode}|${memberNumber}`}
                  size={84}
                  fgColor="var(--color-kodrati-navy)"
                />
              </div>
              <p className="mt-2 text-[11px] text-slate-500">
                Bukti sah pembukuan digital Koperasi Pemasaran Multi Pihak KODRATI
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-2.5 border-t border-slate-200 p-4">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-kodrati-navy text-xs font-bold text-white hover:bg-kodrati-navy-hover"
          >
            <Printer className="h-4 w-4" />
            Cetak / Unduh Resi
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Tutup
          </button>
        </div>
      </motion.div>
    </div>
    </PortalOverlay>
  );
}
