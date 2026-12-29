"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, Loader2 } from "lucide-react";
import { PortalId } from "@/lib/auth";
import { useToast } from "./ToastProvider";

interface PortalAccessGateProps {
  portalName: string;
  requiredRole: string;
  demoEmail: string;
  demoLabel: string;
  targetPortal: PortalId;
  targetHref: string;
}

export function PortalAccessGate({
  portalName,
  requiredRole,
  demoEmail,
  demoLabel,
  targetPortal,
  targetHref,
}: PortalAccessGateProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [busy, setBusy] = useState(false);

  async function handleDemoSwitch() {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, portal: targetPortal }),
      });
      if (res.ok) {
        pushToast({
          type: "success",
          title: `Berpindah ke ${portalName}`,
          description: "Hak akses RBAC berhasil diverifikasi.",
        });
        router.push(targetHref);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl py-10">
      <div className="kodrati-card p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-kodrati-navy text-white">
          <Lock className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-slate-900">
          Pembatasan Akses RBAC — {portalName}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Halaman ini dilindungi oleh kontrol akses berbasis peran (Segregation of Duties) dan hanya dapat diakses oleh{" "}
          <strong className="text-slate-900">{requiredRole}</strong>.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            disabled={busy}
            onClick={handleDemoSwitch}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-kodrati-navy px-5 text-xs font-bold text-white hover:bg-kodrati-navy-hover disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {demoLabel}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
