"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  FileSearch,
  CheckCircle2,
  Download,
  Plus,
  Loader2,
  Scale,
  Radar,
} from "lucide-react";
import { DIRECTORATES } from "@/lib/domain";
import { formatDateID } from "@/lib/format";
import { useToast } from "./ToastProvider";
import { useSpatialCapabilities } from "./spatial/useSpatialCapabilities";
import { RiskRadar3DChart, RiskRadarDimension } from "./charts3d/RiskRadar3DChart";

interface SpiPortalProps {
  risks: {
    id: string;
    code: string;
    category: string;
    title: string;
    severity: string;
    indicator: string;
    threshold: string;
    mitigation: string;
    ownerDir: string;
    status: string;
  }[];
  findings: {
    id: string;
    code: string;
    title: string;
    directorate: string;
    severity: string;
    description: string;
    capaPlan: string;
    status: string;
    reportedTo: string;
    dueDate: string;
  }[];
  coiList: {
    id: string;
    fullName: string;
    roleTitle: string;
    relatedParty: string;
    description: string;
    mitigation: string;
    status: string;
    declaredAt: string;
  }[];
  auditLogs: {
    id: string;
    actorName: string;
    actorRole: string;
    action: string;
    entityType: string;
    entityId: string;
    beforeJson: string | null;
    afterJson: string | null;
    createdAt: string;
  }[];
}

const SHORT_RISK_LABELS: Record<string, string> = {
  PIUTANG_MACET: "Piutang Macet",
  HARGA_STOK: "Harga & Stok",
  PENDANAAN_MITRA: "Pendanaan Mitra",
  KONFLIK_KEPENTINGAN: "Konflik Kepentingan",
  DATA_TRANSAKSI_DIGITAL: "Data & Digital",
  IZIN_OPERASIONAL: "Izin & Operasional",
};

export function SpiPortalClient({ risks, findings, coiList, auditLogs }: SpiPortalProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const { reducedMotion } = useSpatialCapabilities();

  const [tab, setTab] = useState<"risiko" | "audit" | "capa" | "coi">("risiko");
  const [title, setTitle] = useState("");
  const [directorate, setDirectorate] = useState<string>(DIRECTORATES[2].name);
  const [severity, setSeverity] = useState<"MINOR" | "MAYOR" | "KRITIKAL">("MAYOR");
  const [description, setDescription] = useState("");
  const [capaPlan, setCapaPlan] = useState("");
  const [saving, setSaving] = useState(false);

  const radarDimensions = useMemo<RiskRadarDimension[]>(
    () =>
      risks.map((r, idx) => {
        const isControlled = r.status === "TERKENDALI";
        const baseScore = isControlled ? 86 + ((idx * 3) % 10) : 64 + ((idx * 5) % 10);
        return {
          id: r.id,
          code: r.code,
          label: SHORT_RISK_LABELS[r.category] ?? r.category.replaceAll("_", " "),
          title: r.title,
          controlScore: Math.min(96, baseScore),
          thresholdScore: 80,
          severity: r.severity,
          status: r.status,
          indicator: r.indicator,
          threshold: r.threshold,
          mitigation: r.mitigation,
          ownerDir: r.ownerDir,
        };
      }),
    [risks]
  );

  async function handleCreateFinding(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/spi/findings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, directorate, severity, description, capaPlan }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Gagal Mencatat Temuan", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title: `Temuan Audit ${data.finding.code} Diterbitkan`,
        description: "Dilaporkan langsung kepada Pengawas Independen.",
      });
      setTitle("");
      setDescription("");
      setCapaPlan("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateCapa(id: string, status: "TERBUKA" | "PROSES_CAPA" | "SELESAI") {
    const res = await fetch("/api/spi/findings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      pushToast({ type: "success", title: "Status CAPA Diperbarui", description: `Status: ${status}` });
      router.refresh();
    }
  }

  function exportRatReport() {
    const header = "Kode,Judul Temuan,Direktorat,Severity,Status,Dilaporkan Ke\n";
    const body = findings
      .map((f) =>
        [f.code, `"${f.title}"`, `"${f.directorate}"`, f.severity, f.status, `"${f.reportedTo}"`].join(",")
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "laporan-pengawasan-spi-rat-2026.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Portal Pengawas Independen & Satuan Pengawas Internal (SPI)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Jalur pelaporan independen langsung ke Pengawas & RAT (terpisah dari eksekusi Ketua/Direktur).
          </p>
        </div>
        <button
          type="button"
          onClick={exportRatReport}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-kodrati-navy px-4 text-xs font-bold text-white hover:bg-kodrati-navy-hover active:scale-[0.97]"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          Ekspor Laporan Pengawasan RAT
        </button>
      </div>

      {/* Independence Guarantee Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
        <p>
          <strong>Independensi SPI Terjaga:</strong> Pengawas (S. Suparmaji, Tri Firdaus Akbarsyah, Arsan Latif) & SPI memiliki akses penuh read-only atas seluruh transaksi, rekonsiliasi, aging piutang, dan Audit Trail immutable, serta diblokir dari eksekusi komersial untuk menjamin Segregation of Duties.
        </p>
      </div>

      {/* Navigation Tabs with Fluid layoutId pill */}
      <div
        role="tablist"
        aria-label="Navigasi Portal Pengawas dan SPI"
        className="inline-flex flex-wrap gap-1 rounded-2xl border border-slate-200 bg-white p-1 shadow-xs"
      >
        {[
          { id: "risiko" as const, label: "Radar & Matriks 6 Risiko" },
          { id: "audit" as const, label: `Immutable Audit Trail (${auditLogs.length})` },
          { id: "capa" as const, label: `Temuan Audit & CAPA (${findings.length})` },
          { id: "coi" as const, label: "Register Konflik Kepentingan" },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`relative min-h-[38px] rounded-xl px-3.5 text-xs font-bold transition-colors ${
                active ? "text-white" : "text-slate-600 hover:text-kodrati-navy"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="spi-portal-tab-pill"
                  transition={
                    reducedMotion
                      ? { duration: 0.01 }
                      : { type: "spring", stiffness: 380, damping: 30 }
                  }
                  className="absolute inset-0 rounded-xl bg-kodrati-navy shadow-xs"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "risiko" && (
        <div className="space-y-5">
          {/* Interactive 3D 6-Dimension Risk Control Radar */}
          <section className="kodrati-card p-6">
            <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <span className="squircle-3d flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-kodrati-blue">
                <Radar className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Radar 6 Dimensi Pengendalian Risiko Koperasi (Interaktif)
                </h2>
                <p className="text-xs text-slate-500">
                  Klik atau arahkan titik pada poligon 3D untuk menginspeksi indikator real-time dan mitigasi direktorat
                </p>
              </div>
            </div>
            <RiskRadar3DChart dimensions={radarDimensions} />
          </section>

          {/* Full 6-Risk Matrix Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {risks.map((r) => (
              <div key={r.id} className="kodrati-card kodrati-card-interactive p-5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums rounded-md bg-kodrati-navy px-2 py-0.5 text-[10px] font-bold text-white">
                    {r.code} • {r.category.replaceAll("_", " ")}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      r.status === "TERKENDALI"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
                <h3 className="mt-2.5 text-sm font-extrabold text-slate-900">{r.title}</h3>
                <p className="mt-2 text-slate-700">
                  <strong>Indikator Real-Time:</strong> {r.indicator}
                </p>
                <p className="mt-1 text-slate-600">
                  <strong>Ambang Batas:</strong> {r.threshold}
                </p>
                <p className="mt-1 text-slate-600">
                  <strong>Mitigasi ({r.ownerDir}):</strong> {r.mitigation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "audit" && (
        <div className="kodrati-card overflow-hidden">
          <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5">
            <FileSearch className="h-4.5 w-4.5 text-kodrati-navy" aria-hidden="true" />
            <h2 className="text-sm font-extrabold text-slate-900">
              Log Audit Append-Only (Immutable Audit Trail)
            </h2>
          </div>
          {/* Mobile card list */}
          <div className="divide-y divide-slate-100 md:hidden">
            {auditLogs.map((log) => (
              <div key={log.id} className="space-y-1.5 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-bold text-kodrati-navy">
                    {log.action}
                  </span>
                  <span className="tabular-nums text-[11px] text-slate-500">
                    {formatDateID(log.createdAt, true)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-slate-900">
                    {log.actorName}{" "}
                    <span className="font-semibold text-slate-500">({log.actorRole})</span>
                  </p>
                  <span className="font-semibold text-slate-700">{log.entityType}</span>
                </div>
                {log.afterJson && (
                  <p className="break-all rounded-lg bg-slate-50 p-2 font-mono text-[10px] text-slate-600">
                    {log.afterJson}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-bold">Waktu</th>
                  <th className="px-4 py-3 font-bold">Aktor & Peran</th>
                  <th className="px-4 py-3 font-bold">Aksi</th>
                  <th className="px-4 py-3 font-bold">Entitas</th>
                  <th className="px-4 py-3 font-bold">Diff / Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="tabular-nums whitespace-nowrap px-4 py-3 text-slate-600">
                      {formatDateID(log.createdAt, true)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{log.actorName}</p>
                      <p className="text-[10px] font-semibold text-slate-500">{log.actorRole}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-bold text-kodrati-navy">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-700">{log.entityType}</td>
                    <td className="max-w-xs truncate px-4 py-3 font-mono text-[10px] text-slate-600">
                      {log.afterJson || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "capa" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleCreateFinding} className="kodrati-card space-y-3 p-5 lg:col-span-5">
            <h2 className="text-base font-extrabold text-slate-900">Catat Temuan Audit SPI Baru</h2>
            <div>
              <label htmlFor="spi-title" className="block text-xs font-bold text-slate-700">
                Judul Temuan *
              </label>
              <input
                id="spi-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Misal: Verifikasi faktur pajak pemasok B2B..."
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="spi-dir" className="block text-xs font-bold text-slate-700">
                  Direktorat Terkait
                </label>
                <select
                  id="spi-dir"
                  value={directorate}
                  onChange={(e) => setDirectorate(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                >
                  {DIRECTORATES.map((d) => (
                    <option key={d.key} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="spi-sev" className="block text-xs font-bold text-slate-700">
                  Tingkat Risiko
                </label>
                <select
                  id="spi-sev"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as typeof severity)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                >
                  <option value="MINOR">MINOR</option>
                  <option value="MAYOR">MAYOR</option>
                  <option value="KRITIKAL">KRITIKAL</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="spi-desc" className="block text-xs font-bold text-slate-700">
                Uraian Temuan *
              </label>
              <textarea
                id="spi-desc"
                rows={2}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs"
              />
            </div>
            <div>
              <label htmlFor="spi-capa" className="block text-xs font-bold text-slate-700">
                Rekomendasi Tindak Lanjut (CAPA) *
              </label>
              <textarea
                id="spi-capa"
                rows={2}
                required
                value={capaPlan}
                onChange={(e) => setCapaPlan(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-kodrati-navy text-xs font-bold text-white hover:bg-kodrati-navy-hover"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Terbitkan Temuan Audit SPI
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {findings.map((f) => (
              <div key={f.id} className="kodrati-card p-5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums font-extrabold text-kodrati-navy">{f.code}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        f.severity === "KRITIKAL"
                          ? "bg-red-100 text-red-800"
                          : f.severity === "MAYOR"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {f.severity}
                    </span>
                  </div>
                  <span className="tabular-nums text-[11px] text-slate-500">
                    Tenggat CAPA: {formatDateID(f.dueDate)}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-extrabold text-slate-900">{f.title}</h3>
                <p className="mt-1 text-slate-600">{f.description}</p>
                <p className="mt-2 rounded-xl bg-slate-50 p-2.5 text-slate-800">
                  <strong>CAPA ({f.directorate}):</strong> {f.capaPlan}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <span className="text-[11px] font-semibold text-slate-500">
                    Dilaporkan ke: {f.reportedTo}
                  </span>
                  <div className="flex gap-1.5">
                    {(["TERBUKA", "PROSES_CAPA", "SELESAI"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleUpdateCapa(f.id, st)}
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                          f.status === st
                            ? "bg-emerald-600 text-white"
                            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {st.replace("_", " ")}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "coi" && (
        <div className="kodrati-card p-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Scale className="h-5 w-5 text-kodrati-navy" aria-hidden="true" />
            <h2 className="text-base font-extrabold text-slate-900">
              Register Deklarasi Konflik Kepentingan (COI) Pengurus & Pihak Berelasi
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            {coiList.map((c) => (
              <div key={c.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{c.fullName}</p>
                    <p className="font-semibold text-kodrati-navy">{c.roleTitle}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {c.status.replaceAll("_", " ")}
                  </span>
                </div>
                <p className="mt-2 text-slate-700">
                  <strong>Pihak Berelasi:</strong> {c.relatedParty}
                </p>
                <p className="mt-1 text-slate-600">{c.description}</p>
                <p className="mt-1 text-emerald-800">
                  <strong>Pengendalian Mitigasi:</strong> {c.mitigation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
