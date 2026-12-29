"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg py-16">
      <div className="kodrati-card p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-extrabold text-slate-900">
          Terjadi Gangguan Memuat Halaman
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          {error.message || "Gagal memuat data koperasi. Data Anda tetap aman."}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-kodrati-navy px-5 text-xs font-bold text-white hover:bg-kodrati-navy-hover"
        >
          <RefreshCw className="h-4 w-4" />
          Coba Muat Ulang
        </button>
      </div>
    </div>
  );
}
