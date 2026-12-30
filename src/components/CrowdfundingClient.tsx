"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Sprout,
  ShieldCheck,
  FileText,
  AlertTriangle,
  Users,
  Clock,
  X,
  Loader2,
  CheckCircle2,
  MapPin,
  TrendingUp,
} from "lucide-react";
import { formatDateID, formatRupiah, parseForgivingRupiah } from "@/lib/format";
import { useToast } from "./ToastProvider";
import { AnimatedNumber } from "./spatial/AnimatedNumber";
import { useDrawerDepth } from "./spatial/useDrawerDepth";
import { useSpatialCapabilities } from "./spatial/useSpatialCapabilities";
import { PortalOverlay } from "./spatial/PortalOverlay";
import { RadialGauge3D, VolumetricProgress3D } from "./charts3d/VolumetricProgress3D";
import { VolumetricArea3DChart } from "./charts3d/VolumetricArea3DChart";

interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  sector: string;
  regionalUnitName: string;
  targetAmount: number;
  collectedAmount: number;
  minParticipation: number;
  tenorMonths: number;
  projectedYieldNote: string;
  riskLevel: string;
  feasibilitySummary: string;
  progressNote: string;
  status: string;
  imageUrl: string;
  deadline: string;
  supportersCount: number;
}

interface CrowdfundingClientProps {
  projects: ProjectItem[];
  myParticipations: {
    id: string;
    projectTitle: string;
    sector: string;
    amount: number;
    agreementCode: string;
    agreedAt: string;
    status: string;
  }[];
}

export function CrowdfundingClient({
  projects,
  myParticipations,
}: CrowdfundingClientProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const { reducedMotion } = useSpatialCapabilities();

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [paymentChannel, setPaymentChannel] = useState<"VA_MANDIRI" | "VA_BCA" | "VA_BRI" | "QRIS">("VA_MANDIRI");
  const [amountInput, setAmountInput] = useState("250000");
  const [acceptedAgreement, setAcceptedAgreement] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Live Yield Projection Simulator State
  const [simProjectId, setSimProjectId] = useState(projects[0]?.id ?? "");
  const [simNominal, setSimNominal] = useState(1_000_000);

  useDrawerDepth(Boolean(selectedProject));

  const simProject = projects.find((p) => p.id === simProjectId) ?? projects[0];

  // Dynamic cumulative projection curve (base case vs conservative case — illustrative non-fixed)
  const buildProjectionCurve = (principal: number, tenor: number) => {
    const steps = Math.max(4, Math.min(6, Math.ceil(tenor / 3)));
    const annualOptimistic = 0.125; // Illustrative performance-based ratio
    const annualConservative = 0.075;
    return Array.from({ length: steps + 1 }, (_, i) => {
      const months = Math.round((tenor / steps) * i);
      const frac = months / 12;
      return {
        label: months === 0 ? "Bln 0" : `Bln ${months}`,
        primary: Math.round(principal + principal * annualOptimistic * frac),
        secondary: Math.round(principal + principal * annualConservative * frac),
      };
    });
  };

  const simCurve = useMemo(
    () => buildProjectionCurve(simNominal, simProject?.tenorMonths ?? 18),
    [simNominal, simProject?.tenorMonths]
  );

  const drawerAmount = Math.max(100_000, parseForgivingRupiah(amountInput));
  const drawerCurve = useMemo(
    () => buildProjectionCurve(drawerAmount, selectedProject?.tenorMonths ?? 18),
    [drawerAmount, selectedProject?.tenorMonths]
  );

  async function handleParticipate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProject) return;
    setError(null);
    const amount = parseForgivingRupiah(amountInput);
    if (amount < selectedProject.minParticipation) {
      setError(`Partisipasi minimal adalah ${formatRupiah(selectedProject.minParticipation)}.`);
      return;
    }
    if (!acceptedAgreement) {
      setError("Centang persetujuan Perjanjian Modal Penyertaan & Profil Risiko PP No. 33/1998.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/crowdfunding/participate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: `cf-${selectedProject.id}-${Date.now()}`,
          projectId: selectedProject.id,
          paymentChannel,
          amount,
          acceptedAgreement: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memproses partisipasi.");
        return;
      }
      pushToast({
        type: "success",
        title: "Partisipasi Modal Penyertaan Tercatat!",
        description: `Nomor Perjanjian ${data.agreementCode}. Anda memperoleh +${data.pointsAwarded} Poin Investasi.`,
      });
      setSelectedProject(null);
      setAcceptedAgreement(false);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Crowdfunding & Proyek Produktif (Modal Penyertaan)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pendanaan gotong-royong proyek usaha riil anggota berbasis perjanjian PP No. 33/1998 dengan pembukuan terpisah dan bagi hasil berbasis kinerja nyata.
          </p>
        </div>
      </div>

      {/* Compliance Disclosure Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-950">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
        <div>
          <p className="font-extrabold">Kepatuhan Skema Modal Penyertaan (PP No. 33 Tahun 1998)</p>
          <p className="mt-0.5 text-amber-900">
            Program ini bukan penghimpunan dana masyarakat umum dan tidak menjanjikan imbal hasil tetap (non-fixed). Setiap proyek dikurasi oleh Direktorat Investasi & Pengembangan Usaha (Muhamad Aditya), memiliki studi kelayakan, profil risiko, serta diaudit berkala oleh SPI.
          </p>
        </div>
      </div>

      {/* Project Catalog with 3D Cards + Radial Ring Gauge + Volumetric Progress */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {projects.map((p) => {
          const pct = Math.min(100, Math.round((p.collectedAmount / Math.max(p.targetAmount, 1)) * 100));
          return (
            <article
              key={p.id}
              className="kodrati-card kodrati-card-interactive group flex h-full flex-col overflow-hidden"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img src={p.imageUrl} alt={p.title} className="kodrati-photo-vivid h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                <div
                  className="absolute inset-0 flex flex-col justify-between p-3.5"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(15,23,42,0.42) 0%, rgba(15,23,42,0) 26%, rgba(15,23,42,0) 68%, rgba(15,23,42,0.78) 100%)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold text-kodrati-navy">
                      {p.sector}
                    </span>
                    <span className="rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-extrabold text-white">
                      Risiko: {p.riskLevel}
                    </span>
                  </div>
                  <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-white">
                    <MapPin className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    {p.regionalUnitName}
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-base font-extrabold leading-snug text-slate-900">{p.title}</h2>
                    <RadialGauge3D
                      percent={pct}
                      size={62}
                      strokeWidth={7}
                      label={`Pendanaan ${p.title}`}
                    />
                  </div>

                  {/* Volumetric 3D Progress */}
                  <div className="mt-3">
                    <div className="mb-1.5 flex items-baseline justify-between text-xs">
                      <span className="tabular-nums font-extrabold text-kodrati-amber">
                        {formatRupiah(p.collectedAmount)}
                      </span>
                      <span className="tabular-nums text-[11px] font-semibold text-slate-500">
                        Target {formatRupiah(p.targetAmount)}
                      </span>
                    </div>
                    <VolumetricProgress3D
                      percent={pct}
                      label={`Progres dana terkumpul ${p.title}`}
                      tone="amber"
                      heightClass="h-2.5"
                    />
                    <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3" aria-hidden="true" /> {p.supportersCount} partisipan
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" /> Tenor {p.tenorMonths} bln
                      </span>
                    </div>
                  </div>

                  {/* Feasibility & Non-fixed Yield */}
                  <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3 text-xs">
                    <p className="font-semibold text-slate-800">{p.projectedYieldNote}</p>
                    <p className="text-[11px] leading-relaxed text-slate-600">{p.feasibilitySummary}</p>
                    <p className="border-t border-slate-200 pt-2 text-[11px] text-emerald-800">
                      <strong>Progres Lapangan:</strong> {p.progressNote}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <div className="mb-3 flex items-center justify-between text-[11px] text-slate-600">
                    <span>Minimal Partisipasi</span>
                    <span className="tabular-nums font-bold text-slate-800">
                      {formatRupiah(p.minParticipation)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProject(p);
                      setAmountInput(String(Math.max(250000, p.minParticipation)));
                      setError(null);
                      setAcceptedAgreement(false);
                    }}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-kodrati-amber text-xs font-bold text-white shadow-sm transition hover:bg-kodrati-amber-hover active:scale-[0.97]"
                  >
                    <Sprout className="h-4 w-4" aria-hidden="true" />
                    Dukung Proyek (Modal Penyertaan)
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive 3D Volumetric Area Simulator: Proyeksi Bagi Hasil Proyek Produktif */}
      {simProject && (
        <section className="kodrati-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="squircle-3d flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-kodrati-amber">
                <TrendingUp className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Simulasi Proyeksi Bagi Hasil Proyek Produktif (3D Volumetric Area)
                </h2>
                <p className="text-xs text-slate-500">
                  Ilustrasi rentang kinerja aktual (non-fixed) selama tenor proyek — grafik bereaksi langsung saat nominal diubah
                </p>
              </div>
            </div>
            <select
              aria-label="Pilih proyek untuk simulasi bagi hasil"
              value={simProject.id}
              onChange={(e) => setSimProjectId(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.tenorMonths} bln)
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <label htmlFor="cf-sim-nominal">Nominal Partisipasi Modal Penyertaan</label>
                  <span className="tabular-nums text-kodrati-amber">{formatRupiah(simNominal)}</span>
                </div>
                <input
                  id="cf-sim-nominal"
                  type="range"
                  min={250_000}
                  max={25_000_000}
                  step={250_000}
                  value={simNominal}
                  onChange={(e) => setSimNominal(Number(e.target.value))}
                  className="mt-2 w-full accent-kodrati-amber"
                />
                <div className="tabular-nums flex justify-between text-[11px] text-slate-400">
                  <span>Rp 250 rb</span>
                  <span>Rp 10 jt</span>
                  <span>Rp 25 jt</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                  <p className="text-[11px] font-bold text-emerald-800">Skenario Kinerja Optimal</p>
                  <p className="mt-1 text-lg font-extrabold text-kodrati-navy">
                    <AnimatedNumber
                      value={simCurve[simCurve.length - 1]?.primary ?? simNominal}
                      format="rupiah"
                    />
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <p className="text-[11px] font-bold text-amber-800">Skenario Konservatif</p>
                  <p className="mt-1 text-lg font-extrabold text-kodrati-navy">
                    <AnimatedNumber
                      value={simCurve[simCurve.length - 1]?.secondary ?? simNominal}
                      format="rupiah"
                    />
                  </p>
                </div>
              </div>

              <p className="text-[11px] leading-relaxed text-slate-500">
                Catatan regulasi: Grafik merupakan ilustrasi proyeksi berdasarkan studi kelayakan {simProject.title} (Tenor {simProject.tenorMonths} bulan). Bagi hasil riil mengikuti laporan laba bersih proyek yang diaudit SPI.
              </p>
            </div>

            <div className="lg:col-span-7">
              <VolumetricArea3DChart
                data={simCurve}
                ariaLabel={`Grafik proyeksi bagi hasil ${simProject.title}`}
                primaryLabel="Proyeksi Kinerja Optimal"
                secondaryLabel="Proyeksi Konservatif"
                primaryColor="var(--color-kodrati-amber)"
                secondaryColor="var(--color-emerald)"
                height={220}
                formatValue={(v) => formatRupiah(v)}
                yTickFormatter={(v) =>
                  v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}jt` : `${Math.round(v / 1000)}rb`
                }
              />
            </div>
          </div>
        </section>
      )}

      {/* My Participations Portfolio */}
      <section className="kodrati-card p-5">
        <h2 className="text-base font-extrabold text-slate-900">
          Portofolio Partisipasi Modal Penyertaan Anda ({myParticipations.length})
        </h2>
        <div className="mt-3 divide-y divide-slate-100">
          {myParticipations.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              Anda belum berpartisipasi pada proyek produktif. Pilih proyek di atas untuk mendukung usaha anggota.
            </p>
          ) : (
            myParticipations.map((mp) => (
              <div key={mp.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <p className="font-bold text-slate-900">{mp.projectTitle}</p>
                  <p className="tabular-nums mt-0.5 text-slate-500">
                    Perjanjian: <strong>{mp.agreementCode}</strong> • {formatDateID(mp.agreedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    {mp.status}
                  </span>
                  <span className="tabular-nums text-sm font-extrabold text-kodrati-navy">
                    {formatRupiah(mp.amount)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Participation Slide-Over Drawer with Live Mini Projection Chart */}
      {selectedProject && (
        <PortalOverlay>
          <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-label="Formulir Partisipasi Modal Penyertaan">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[3px]"
            onClick={() => setSelectedProject(null)}
          />
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { x: 40, opacity: 0.92 }}
            animate={reducedMotion ? { opacity: 1 } : { x: 0, opacity: 1 }}
            transition={reducedMotion ? { duration: 0.01 } : { type: "spring", stiffness: 340, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Partisipasi Modal Penyertaan</h2>
                <p className="text-xs text-slate-500">{selectedProject.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Tutup formulir partisipasi"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleParticipate} className="flex flex-1 flex-col justify-between overflow-y-auto p-5">
              <div className="space-y-4">
                {error && (
                  <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="cf-account" className="block text-xs font-bold text-slate-700">
                    Kanal Pembayaran Escrow Proyek (Penyedia Berizin) *
                  </label>
                  <select
                    id="cf-account"
                    value={paymentChannel}
                    onChange={(e) => setPaymentChannel(e.target.value as typeof paymentChannel)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"
                  >
                    <option value="VA_MANDIRI">Virtual Account Bank Mandiri</option>
                    <option value="VA_BCA">Virtual Account Bank BCA</option>
                    <option value="VA_BRI">Virtual Account Bank BRI</option>
                    <option value="QRIS">QRIS Terverifikasi</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="cf-amount" className="block text-xs font-bold text-slate-700">
                    Nominal Partisipasi (Min. {formatRupiah(selectedProject.minParticipation)}) *
                  </label>
                  <div className="relative mt-1.5">
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-bold text-slate-500">
                      Rp
                    </span>
                    <input
                      id="cf-amount"
                      type="text"
                      inputMode="numeric"
                      value={new Intl.NumberFormat("id-ID").format(parseForgivingRupiah(amountInput))}
                      onChange={(e) => {
                        setAmountInput(e.target.value);
                        setError(null);
                      }}
                      className="tabular-nums h-12 w-full rounded-xl border border-slate-200 pr-4 pl-10 text-base font-extrabold text-slate-900"
                    />
                  </div>
                </div>

                {/* Live Mini Projection Area inside Drawer */}
                <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3">
                  <p className="mb-1 text-[11px] font-bold text-amber-950">
                    Ilustrasi Akumulasi Kinerja ({selectedProject.tenorMonths} bulan)
                  </p>
                  <VolumetricArea3DChart
                    data={drawerCurve}
                    ariaLabel="Ilustrasi proyeksi partisipasi proyek"
                    primaryLabel="Estimasi Optimal"
                    secondaryLabel="Konservatif"
                    primaryColor="var(--color-kodrati-amber)"
                    secondaryColor="var(--color-emerald)"
                    height={115}
                    compact
                    formatValue={(v) => formatRupiah(v)}
                  />
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                  <p className="flex items-center gap-1.5 font-bold text-slate-900">
                    <FileText className="h-4 w-4 text-kodrati-amber" />
                    Ringkasan Perjanjian Digital (PP No. 33/1998)
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px]">
                    <li>Dana dicatat terpisah pada pos Akuntansi Modal Penyertaan proyek ini.</li>
                    <li>Bagi hasil didasarkan pada kinerja laba bersih riil proyek (bukan bunga/return tetap).</li>
                    <li>Laporan perkembangan & audit penggunaan dana tersedia transparan di Portal Anggota & SPI.</li>
                  </ul>
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 p-3 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={acceptedAgreement}
                    onChange={(e) => {
                      setAcceptedAgreement(e.target.checked);
                      setError(null);
                    }}
                    className="mt-0.5 h-4 w-4 accent-kodrati-amber"
                  />
                  <span>
                    Saya telah membaca studi kelayakan, memahami profil risiko ({selectedProject.riskLevel}), dan menyetujui Perjanjian Modal Penyertaan Koperasi KODRATI.
                  </span>
                </label>
              </div>

              <div className="mt-5 flex gap-2.5 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="h-11 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-kodrati-amber text-xs font-bold text-white hover:bg-kodrati-amber-hover disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Tandatangani & Dukung Proyek"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
        </PortalOverlay>
      )}
    </div>
  );
}
