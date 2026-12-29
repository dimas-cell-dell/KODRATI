"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Gift,
  Shield,
  Store,
  Truck,
  GraduationCap,
  Sprout,
  Loader2,
  CheckCircle2,
  ArrowRightLeft,
  Coins,
} from "lucide-react";
import {
  computeTierProgress,
  KOIN_MERAH_PUTIH_PACKS,
  KOIN_MERAH_PUTIH_POINTS_RATE,
  REWARD_CATALOG,
} from "@/lib/domain";
import { formatDateID, formatNumber, formatPoints } from "@/lib/format";
import { useToast } from "./ToastProvider";
import { Coin3DEmblem } from "./spatial/Coin3DEmblem";
import { AnimatedNumber } from "./spatial/AnimatedNumber";
import { SpatialCard3D } from "./spatial/SpatialCard3D";
import { ExtrudedBar3DChart, ExtrudedBarDatum } from "./charts3d/ExtrudedBar3DChart";
import { VolumetricProgress3D } from "./charts3d/VolumetricProgress3D";

interface PoinClientProps {
  pointsBalance: number;
  koinMerahPutih: number;
  tierLevel: string;
  history: {
    id: string;
    title: string;
    description: string;
    pointsDelta: number;
    referenceCode: string;
    createdAt: string;
  }[];
}

const REWARD_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "rew-kmp-5": Coins,
  "rew-umkm-50": Store,
  "rew-ongkir": Truck,
  "rew-training": GraduationCap,
  "rew-project": Sprout,
};

const REWARDS = REWARD_CATALOG.map((r) => ({
  ...r,
  icon: REWARD_ICONS[r.id] ?? Gift,
}));

function KoinMerahPutihBadge({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dim =
    size === "lg" ? "h-12 w-12" : size === "sm" ? "h-6 w-6" : "h-9 w-9";
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-kodrati-gold bg-white shadow-md ${dim}`}
      aria-hidden="true"
    >
      <span className="absolute top-0 right-0 left-0 h-1/2 bg-kodrati-crimson" />
      <span className="relative z-10 rounded-full border border-kodrati-gold/70 bg-white/95 px-1 text-[8px] font-black tracking-tighter text-kodrati-navy shadow-xs">
        KMP
      </span>
    </span>
  );
}

export function PoinClient({ pointsBalance, koinMerahPutih, history }: PoinClientProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [lastVoucher, setLastVoucher] = useState<string | null>(null);

  // Direct Poin -> Koin Merah Putih Exchange state
  const [koinQty, setKoinQty] = useState<number>(5);
  const [exchangingKmp, setExchangingKmp] = useState(false);

  const tier = computeTierProgress(pointsBalance);
  const requiredPoints = koinQty * KOIN_MERAH_PUTIH_POINTS_RATE;
  const maxAffordableKoin = Math.floor(pointsBalance / KOIN_MERAH_PUTIH_POINTS_RATE);
  const canExchangeKmp = koinQty >= 1 && pointsBalance >= requiredPoints;

  const pointGrowthData = useMemo<ExtrudedBarDatum[]>(
    () => [
      { label: "Feb", value: 650, deltaLabel: "+18%" },
      { label: "Mar", value: 1120, deltaLabel: "+72%" },
      { label: "Apr", value: 1580, deltaLabel: "+41%" },
      { label: "Mei", value: 1920, deltaLabel: "+22%" },
      { label: "Jun", value: 2200, deltaLabel: "+15%" },
      { label: "Jul", value: pointsBalance, deltaLabel: "+11%" },
    ],
    [pointsBalance]
  );

  async function handleExchangeKmp(e: React.FormEvent) {
    e.preventDefault();
    if (!canExchangeKmp) {
      pushToast({
        type: "error",
        title: "Poin Belum Mencukupi",
        description: `Butuh ${formatPoints(requiredPoints)} untuk menukar ${koinQty} Koin Merah Putih.`,
      });
      return;
    }

    setExchangingKmp(true);
    try {
      const res = await fetch("/api/points/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "KOIN_MERAH_PUTIH",
          koinQty,
          idempotencyKey: `kmp-${koinQty}-${Date.now()}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Penukaran KMP Gagal", description: data.error });
        return;
      }
      setLastVoucher(
        `${data.voucherCode} — +${data.koinReceived} Koin Merah Putih (Total: ${formatNumber(data.koinMerahPutih)} KMP)`
      );
      pushToast({
        type: "success",
        title: `Berhasil Tukar ${data.koinReceived} Koin Merah Putih!`,
        description: `Saldo KMP Anda kini ${formatNumber(data.koinMerahPutih)} Koin • Sisa Poin: ${formatPoints(data.pointsBalance)}.`,
      });
      router.refresh();
    } finally {
      setExchangingKmp(false);
    }
  }

  async function handleRedeem(reward: (typeof REWARDS)[number]) {
    setRedeemingId(reward.id);
    try {
      const res = await fetch("/api/points/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rewardId: reward.id,
          idempotencyKey: `rdm-${reward.id}-${Date.now()}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Penukaran Gagal", description: data.error });
        return;
      }
      setLastVoucher(data.voucherCode);
      pushToast({
        type: "success",
        title: "Reward Berhasil Ditukar!",
        description: `Kode: ${data.voucherCode}. Sisa saldo: ${formatPoints(data.pointsBalance)}.`,
      });
      router.refresh();
    } finally {
      setRedeemingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Poin Investasi & Koin Merah Putih (KMP)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kumpulkan Poin dari transaksi UMKM & Simpanan Wajib Rp 10.000/bulan, lalu tukarkan langsung menjadi <strong>Koin Merah Putih (KMP)</strong> atau voucher ekosistem KODRATI.
        </p>
      </div>

      {/* Top Row: Gold 3D Balance + KMP Wallet + 3D Metallic Extruded Bar Chart */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="kodrati-card kodrati-gold-surface flex flex-col justify-between p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-amber-900/80">Saldo Poin Investasi Aktif</p>
              <p className="mt-1 text-4xl font-extrabold text-kodrati-navy">
                <AnimatedNumber value={pointsBalance} format="points" />
              </p>
            </div>
            <Coin3DEmblem size="lg" />
          </div>

          {/* Koin Merah Putih Balance Strip */}
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-red-200/80 bg-white/95 p-3.5 shadow-xs">
            <div className="flex items-center gap-3">
              <KoinMerahPutihBadge size="md" />
              <div>
                <p className="text-[11px] font-bold text-slate-500">Saldo Koin Merah Putih Anda</p>
                <p className="tabular-nums text-xl font-extrabold text-kodrati-crimson">
                  <AnimatedNumber value={koinMerahPutih} />{" "}
                  <span className="text-xs font-bold text-slate-700">Koin (KMP)</span>
                </p>
              </div>
            </div>
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-extrabold text-kodrati-crimson">
              100 Poin = 1 KMP
            </span>
          </div>

          <div className="mt-4 rounded-2xl border border-amber-200/80 bg-white/90 p-4 shadow-xs backdrop-blur-sm">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-extrabold text-kodrati-navy">
                <Shield className="h-4 w-4 text-kodrati-gold" aria-hidden="true" />
                Level {tier.currentTier}
              </span>
              <span className="tabular-nums font-bold text-slate-600">
                {formatNumber(tier.current)} / {formatNumber(tier.target)} Poin → {tier.nextTier}
              </span>
            </div>
            <div className="mt-2.5">
              <VolumetricProgress3D
                percent={tier.percent}
                label="Progres tier keanggotaan KODRATI"
                tone="gold"
                heightClass="h-2.5"
              />
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1 text-center text-[10px] font-bold text-slate-600">
              <span className={tier.currentTier === "BRONZE" ? "text-kodrati-navy" : ""}>Bronze</span>
              <span className={tier.currentTier === "SILVER" ? "text-kodrati-navy" : ""}>Silver (1.5k)</span>
              <span className={tier.currentTier === "GOLD" ? "text-kodrati-navy" : ""}>Gold (5k)</span>
              <span className={tier.currentTier === "PLATINUM" ? "text-kodrati-navy" : ""}>Platinum (15k)</span>
            </div>
          </div>
        </div>

        <div className="kodrati-card p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Pertumbuhan Poin 6 Bulan Terakhir (3D Gold Column)
              </h2>
              <p className="text-xs text-slate-500">
                Akumulasi poin partisipasi usaha anggota — arahkan atau ketuk batang untuk detail
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              +276% YoY
            </span>
          </div>
          <div className="mt-3">
            <ExtrudedBar3DChart
              data={pointGrowthData}
              ariaLabel="Grafik batang 3D pertumbuhan poin investasi 6 bulan terakhir"
              valueLabel="Akumulasi Poin"
              palette="gold"
              height={224}
              formatValue={(v) => `${formatNumber(v)} Poin`}
            />
          </div>
        </div>
      </div>

      {/* Dedicated Converter: Tukar Poin ke Koin Merah Putih */}
      <section className="kodrati-card overflow-hidden border-red-200/80">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-red-100 bg-red-50/50 px-5 py-4">
          <div className="flex items-center gap-3">
            <KoinMerahPutihBadge size="lg" />
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Tukar Poin Investasi ke Koin Merah Putih (KMP)
              </h2>
              <p className="text-xs text-slate-600">
                Nilai tukar resmi: <strong>{KOIN_MERAH_PUTIH_POINTS_RATE} Poin = 1 Koin Merah Putih</strong> • Maksimal penukaran saat ini:{" "}
                <strong className="tabular-nums text-kodrati-crimson">{formatNumber(maxAffordableKoin)} Koin</strong>
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-kodrati-crimson px-3 py-1 text-xs font-bold text-white shadow-xs">
            <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Konversi Instan
          </span>
        </div>

        <form onSubmit={handleExchangeKmp} className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-7">
            <p className="text-xs font-bold text-slate-700">Pilih Jumlah Koin Merah Putih:</p>
            <div className="flex flex-wrap gap-2">
              {KOIN_MERAH_PUTIH_PACKS.map((pack) => {
                const active = koinQty === pack;
                return (
                  <button
                    key={pack}
                    type="button"
                    onClick={() => setKoinQty(pack)}
                    className={`tabular-nums rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      active
                        ? "border-kodrati-crimson bg-kodrati-crimson text-white shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:border-kodrati-crimson/50 hover:bg-red-50/50"
                    }`}
                  >
                    {pack} Koin ({formatNumber(pack * KOIN_MERAH_PUTIH_POINTS_RATE)} Poin)
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <label htmlFor="kmp-qty" className="text-xs font-bold text-slate-700">
                Jumlah Kustom (KMP):
              </label>
              <input
                id="kmp-qty"
                type="number"
                min={1}
                max={1000}
                value={koinQty}
                onChange={(e) => setKoinQty(Math.max(1, Math.min(1000, Math.round(Number(e.target.value) || 1))))}
                className="tabular-nums h-10 w-28 rounded-xl border border-slate-200 px-3 text-sm font-extrabold text-slate-900 focus:border-kodrati-crimson focus:outline-none"
              />
              <span className="tabular-nums text-xs font-semibold text-slate-500">
                = {formatPoints(requiredPoints)}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:col-span-5">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Poin Ditukar</span>
              <strong className="tabular-nums text-slate-900">{formatPoints(requiredPoints)}</strong>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-600">
              <span>Anda Menerima</span>
              <strong className="tabular-nums text-base text-kodrati-crimson">
                +{formatNumber(koinQty)} Koin Merah Putih
              </strong>
            </div>
            <button
              type="submit"
              disabled={!canExchangeKmp || exchangingKmp}
              className="mt-3.5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-kodrati-crimson text-xs font-bold text-white shadow-sm transition hover:bg-kodrati-crimson-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
            >
              {exchangingKmp ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : canExchangeKmp ? (
                <>
                  <ArrowRightLeft className="h-4 w-4" aria-hidden="true" />
                  Tukar ke {formatNumber(koinQty)} Koin Merah Putih
                </>
              ) : (
                "Saldo Poin Belum Cukup"
              )}
            </button>
          </div>
        </form>
      </section>

      {lastVoucher && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <span>
              Penukaran terbaru Anda aktif: <strong className="tabular-nums">{lastVoucher}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Katalog Tukar Reward */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-kodrati-gold" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-slate-900">Katalog Tukar Reward Anggota</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {REWARDS.map((rew) => {
            const Icon = rew.icon;
            const affordable = pointsBalance >= rew.cost;
            return (
              <SpatialCard3D
                key={rew.id}
                maxTilt={4}
                surfaceClassName="kodrati-card kodrati-card-interactive flex h-full flex-col justify-between p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="squircle-3d flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                      {rew.category}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-extrabold text-slate-900">{rew.title}</h3>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="tabular-nums text-sm font-extrabold text-kodrati-gold-dark">
                    {formatPoints(rew.cost)}
                  </p>
                  <button
                    type="button"
                    disabled={redeemingId === rew.id}
                    onClick={() => handleRedeem(rew)}
                    className={`mt-2.5 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition active:scale-[0.97] ${
                      affordable
                        ? "bg-kodrati-navy text-white hover:bg-kodrati-navy-hover"
                        : "border border-slate-200 bg-slate-100 text-slate-500"
                    }`}
                  >
                    {redeemingId === rew.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : affordable ? (
                      "Tukar Sekarang"
                    ) : (
                      "Poin Belum Cukup"
                    )}
                  </button>
                </div>
              </SpatialCard3D>
            );
          })}
        </div>
      </section>

      {/* Histori Poin */}
      <section className="kodrati-card p-5">
        <h2 className="text-base font-extrabold text-slate-900">Riwayat Perolehan & Penukaran Poin</h2>
        <div className="mt-3 divide-y divide-slate-100">
          {history.map((h) => (
            <div key={h.id} className="flex items-center justify-between gap-3 py-3 text-xs">
              <div>
                <p className="font-bold text-slate-900">{h.title}</p>
                <p className="mt-0.5 text-slate-500">
                  {h.referenceCode} • {formatDateID(h.createdAt, true)}
                </p>
              </div>
              <span
                className={`tabular-nums font-extrabold ${
                  h.pointsDelta > 0 ? "text-emerald-700" : "text-kodrati-crimson"
                }`}
              >
                {formatPoints(h.pointsDelta, true)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
