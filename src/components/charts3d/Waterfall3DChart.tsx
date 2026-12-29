"use client";

import React, { useId, useMemo, useState } from "react";
import { formatRupiah } from "@/lib/format";

export interface WaterfallStep3D {
  id: string;
  label: string;
  shortLabel?: string;
  value: number; // positive adds, negative subtracts, or final total when isTotal=true
  kind: "start" | "add" | "subtract" | "total";
  note?: string;
}

interface Waterfall3DChartProps {
  steps: WaterfallStep3D[];
  ariaLabel: string;
  height?: number;
}

const STEP_COLORS = {
  start: {
    frontTop: "var(--chart-navy-top)",
    frontBottom: "var(--chart-navy-bottom)",
    topCap: "var(--chart-navy-cap)",
    sideFace: "var(--chart-navy-side)",
    badge: "bg-blue-50 text-kodrati-navy",
  },
  add: {
    frontTop: "var(--chart-teal-top)",
    frontBottom: "var(--chart-teal-bottom)",
    topCap: "var(--chart-teal-cap)",
    sideFace: "var(--chart-teal-side)",
    badge: "bg-teal-50 text-teal-800",
  },
  subtract: {
    frontTop: "var(--chart-rose-top)",
    frontBottom: "var(--chart-rose-bottom)",
    topCap: "var(--chart-rose-cap)",
    sideFace: "var(--chart-rose-side)",
    badge: "bg-rose-50 text-rose-800",
  },
  total: {
    frontTop: "var(--chart-emerald-top)",
    frontBottom: "var(--chart-emerald-bottom)",
    topCap: "var(--chart-emerald-cap)",
    sideFace: "var(--chart-emerald-side)",
    badge: "bg-emerald-50 text-emerald-800",
  },
  negativeTotal: {
    frontTop: "var(--chart-crimson-top)",
    frontBottom: "var(--chart-crimson-bottom)",
    topCap: "var(--chart-crimson-cap)",
    sideFace: "var(--chart-crimson-side)",
    badge: "bg-red-50 text-red-800",
  },
};

export function Waterfall3DChart({
  steps,
  ariaLabel,
  height = 220,
}: Waterfall3DChartProps) {
  const uid = useId().replace(/:/g, "");
  const [activeId, setActiveId] = useState<string | null>(null);

  const computed = useMemo(() => {
    let running = 0;
    const bars = steps.map((step) => {
      let from = 0;
      let to = 0;
      if (step.kind === "start") {
        from = 0;
        to = step.value;
        running = step.value;
      } else if (step.kind === "total") {
        from = 0;
        to = step.value;
      } else {
        from = running;
        to = running + step.value;
        running = to;
      }
      return {
        ...step,
        from,
        to,
        low: Math.min(from, to),
        high: Math.max(from, to),
      };
    });

    const minVal = Math.min(0, ...bars.map((b) => b.low));
    const maxVal = Math.max(1, ...bars.map((b) => b.high));
    return { bars, minVal, maxVal };
  }, [steps]);

  const vbW = 540;
  const vbH = height;
  const padTop = 34;
  const padBottom = 38;
  const padX = 28;
  const plotH = vbH - padTop - padBottom;
  const span = Math.max(computed.maxVal - computed.minVal, 1);

  const yOf = (val: number) => padTop + ((computed.maxVal - val) / span) * plotH;
  const zeroY = yOf(0);

  const slotW = (vbW - padX * 2) / Math.max(computed.bars.length, 1);
  const barW = Math.min(72, slotW * 0.56);
  const depthX = 9;
  const depthY = 6;

  const activeBar = computed.bars.find((b) => b.id === activeId) ?? computed.bars[computed.bars.length - 1];

  return (
    <div role="region" aria-label={ariaLabel} className="w-full space-y-3">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${vbW} ${vbH}`}
          className="h-auto w-full"
          role="img"
          aria-label={ariaLabel}
        >
          {/* Baseline Zero Axis */}
          <line
            x1={padX - 8}
            y1={zeroY}
            x2={vbW - padX + 12}
            y2={zeroY}
            stroke="var(--chart-axis)"
            strokeWidth={1.2}
          />
          <line
            x1={padX - 8}
            y1={padTop}
            x2={vbW - padX + 12}
            y2={padTop}
            stroke="var(--chart-grid)"
            strokeDasharray="3 4"
            strokeWidth={1}
          />

          {/* Connector Dashed Bridges */}
          {computed.bars.map((bar, idx) => {
            if (idx === computed.bars.length - 1) return null;
            const x1 = padX + idx * slotW + (slotW - barW) / 2 + barW + depthX;
            const x2 = padX + (idx + 1) * slotW + (slotW - barW) / 2;
            const bridgeY = yOf(bar.to);
            return (
              <line
                key={`bridge-${bar.id}`}
                x1={x1}
                y1={bridgeY}
                x2={x2}
                y2={bridgeY}
                stroke="var(--chart-connector)"
                strokeDasharray="4 3"
                strokeWidth={1.3}
              />
            );
          })}

          {/* 3D Extruded Waterfall Columns */}
          {computed.bars.map((bar, idx) => {
            const x = padX + idx * slotW + (slotW - barW) / 2;
            const topY = yOf(bar.high);
            const bottomY = yOf(bar.low);
            const h = Math.max(6, bottomY - topY);
            const isActive = activeId === bar.id;
            const lift = isActive ? -3 : 0;
            const palette =
              bar.kind === "total" && bar.value < 0
                ? STEP_COLORS.negativeTotal
                : STEP_COLORS[bar.kind];
            const gradId = `${uid}-wf-${idx}`;

            return (
              <g
                key={bar.id}
                role="button"
                tabIndex={0}
                aria-label={`${bar.label}: ${formatRupiah(bar.value, { showSign: bar.kind === "subtract" || bar.kind === "add" })}`}
                onMouseEnter={() => setActiveId(bar.id)}
                onFocus={() => setActiveId(bar.id)}
                onClick={() => setActiveId(bar.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveId(bar.id);
                  }
                }}
                style={{
                  cursor: "pointer",
                  filter: isActive ? "drop-shadow(0 8px 12px rgba(10,34,64,0.22))" : "none",
                  outline: "none",
                }}
              >
                <defs>
                  <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={palette.frontTop} />
                    <stop offset="100%" stopColor={palette.frontBottom} />
                  </linearGradient>
                </defs>

                {/* Right side extrusion */}
                <polygon
                  points={`${x + barW},${topY + lift} ${x + barW + depthX},${topY + lift - depthY} ${x + barW + depthX},${topY + lift + h - depthY} ${x + barW},${topY + lift + h}`}
                  fill={palette.sideFace}
                />
                {/* Top isometric cap */}
                <polygon
                  points={`${x},${topY + lift} ${x + depthX},${topY + lift - depthY} ${x + barW + depthX},${topY + lift - depthY} ${x + barW},${topY + lift}`}
                  fill={palette.topCap}
                />
                {/* Front face */}
                <rect
                  x={x}
                  y={topY + lift}
                  width={barW}
                  height={h}
                  rx={2.5}
                  fill={`url(#${gradId})`}
                />
                <line
                  x1={x + 1}
                  y1={topY + lift + 0.8}
                  x2={x + barW - 1}
                  y2={topY + lift + 0.8}
                  stroke="rgba(255,255,255,0.68)"
                  strokeWidth={1.2}
                />

                {/* Direct numeric value label above bar */}
                <text
                  x={x + barW / 2 + depthX * 0.3}
                  y={Math.max(14, topY + lift - depthY - 6)}
                  textAnchor="middle"
                  className="tabular-nums fill-slate-900 text-[10.5px] font-extrabold"
                >
                  {formatRupiah(bar.value, {
                    showSign: bar.kind === "subtract" || bar.kind === "add",
                  })}
                </text>

                {/* X-Axis label */}
                <text
                  x={x + barW / 2}
                  y={vbH - 12}
                  textAnchor="middle"
                  className="fill-slate-600 text-[10.5px] font-bold"
                >
                  {bar.shortLabel ?? bar.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live Inspection Strip */}
      {activeBar && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/90 px-3.5 py-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900">{activeBar.label}</span>
            {activeBar.note && <span className="text-[11px] text-slate-500">• {activeBar.note}</span>}
          </div>
          <span className="tabular-nums font-extrabold text-kodrati-navy">
            {formatRupiah(activeBar.value, {
              showSign: activeBar.kind === "subtract" || activeBar.kind === "add",
            })}
          </span>
        </div>
      )}
    </div>
  );
}
