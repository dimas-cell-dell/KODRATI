"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";

export function TabunganClient() {
  return (
    <div className="kodrati-card mx-auto max-w-xl p-6 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
        <ShieldCheck className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="mt-4 text-lg font-extrabold text-slate-900">
        KODRATI Tidak Menggunakan Pola Tabungan Bank
      </h1>
      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        Sesuai konsep Koperasi Pemasaran Multi Pihak (Permenkop UKM No. 8/2021 &amp; No. 8/2023), seluruh modal anggota dicatat melalui Simpanan Pokok dan Simpanan Wajib.
      </p>
      <Link
        href="/simpanan"
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-kodrati-navy px-4 text-xs font-extrabold text-white hover:bg-kodrati-navy-hover"
      >
        Buka Iuran &amp; Simpanan
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
