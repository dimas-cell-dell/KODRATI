"use client";

import React, { useId, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { ChartGlassTooltip } from "./ChartGlassTooltip";

export interface ExtrudedBarDatum {
  label: string;
  value: number;
  deltaLabel?: string;
  frontTop?: string;
  frontBottom?: string;
  topCap?: string;
  sideFace?: string;
}

interface ExtrudedBar3DChartProps {
  data: ExtrudedBarDatum[];
  ariaLabel: string;
  valueLabel?: string;
  height?: number;
  palette?: "gold" | "navy" | "multi";
  formatValue?: (val: number) => string;
  yTickFormatter?: (val: number) => string;
  depth?: number;
}

const PALETTES = {
  gold: [
    {
      frontTop: "var(--chart-gold-top)",
      frontBottom: "var(--chart-gold-bottom)",
      topCap: "var(--chart-gold-cap)",
      sideFace: "var(--chart-gold-side)",
    },
  ],
  navy: [
    {
      frontTop: "var(--chart-navy-top)",
      frontBottom: "var(--chart-navy-bottom)",
      topCap: "var(--chart-navy-cap)",
      sideFace: "var(--chart-navy-side)",
    },
  ],
  multi: [
    {
      frontTop: "var(--chart-navy-deep)",
      frontBottom: "var(--chart-navy-bottom)",
      topCap: "var(--chart-navy-cap)",
      sideFace: "var(--chart-navy-side)",
    },
    {
      frontTop: "var(--chart-teal-top)",
      frontBottom: "var(--chart-teal-bottom)",
      topCap: "var(--chart-teal-cap)",
      sideFace: "var(--chart-teal-side)",
    },
    {
      frontTop: "var(--chart-amber-top)",
      frontBottom: "var(--chart-amber-bottom)",
      topCap: "var(--chart-amber-cap)",
      sideFace: "var(--chart-amber-side)",
    },
    {
      frontTop: "var(--chart-rose-top)",
      frontBottom: "var(--chart-rose-bottom)",
      topCap: "var(--chart-rose-cap)",
      sideFace: "var(--chart-rose-side)",
    },
  ],
};

interface BarShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  index?: number;
  payload?: ExtrudedBarDatum;
  activeIndex: number | null;
  palette: "gold" | "navy" | "multi";
  uid: string;
  depth: number;
  onSelect: (idx: number | null) => void;
}

function Bar3DColumn({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  index = 0,
  payload,
  activeIndex,
  palette,
  uid,
  depth,
  onSelect,
}: BarShapeProps) {
  if (height <= 0 || width <= 0) return null;

  const paletteSet = PALETTES[palette];
  const baseColors = paletteSet[index % paletteSet.length];
  const frontTop = payload?.frontTop ?? baseColors.frontTop;
  const frontBottom = payload?.frontBottom ?? baseColors.frontBottom;
  const topCap = payload?.topCap ?? baseColors.topCap;
  const sideFace = payload?.sideFace ?? baseColors.sideFace;

  const isActive = activeIndex === index;
  const isDimmed = activeIndex !== null && activeIndex !== index;
  const liftY = isActive ? -4 : 0;

  // Keep bar width visually balanced while preserving exact vertical height for honest comparison
  const barW = Math.min(width, 46);
  const bx = x + (width - barW) / 2;
  const by = y + liftY;
  const d = Math.min(depth, Math.max(5, Math.round(barW * 0.2)));
  const dy = Math.round(d * 0.62);
  const gradId = `${uid}-bar-grad-${index}`;

  const topPoints = `${bx},${by} ${bx + d},${by - dy} ${bx + barW + d},${by - dy} ${bx + barW},${by}`;
  const sidePoints = `${bx + barW},${by} ${bx + barW + d},${by - dy} ${bx + barW + d},${by + height - dy} ${bx + barW},${by + height}`;

  return (
    <g
      style={{
        opacity: isDimmed ? 0.52 : 1,
        transition: "opacity 180ms ease, filter 180ms ease",
        filter: isActive ? "drop-shadow(0 8px 12px rgba(10,34,64,0.22))" : "none",
        cursor: "pointer",
      }}
      onMouseEnter={() => onSelect(index)}
      onClick={() => onSelect(isActive ? null : index)}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={frontTop} />
          <stop offset="100%" stopColor={frontBottom} />
        </linearGradient>
      </defs>

      {/* Soft elliptical ground shadow on X-axis */}
      <ellipse
        cx={bx + barW / 2 + d * 0.45}
        cy={y + height + 3}
        rx={barW * 0.56}
        ry={3.2}
        fill="rgba(15, 23, 42, 0.12)"
      />

      {/* Right Side Extrusion Face */}
      <polygon points={sidePoints} fill={sideFace} />

      {/* Top Isometric Cap */}
      <polygon points={topPoints} fill={topCap} />

      {/* Front Face */}
      <rect
        x={bx}
        y={by}
        width={barW}
        height={height}
        rx={2}
        fill={`url(#${gradId})`}
      />

      {/* 1px Top Specular Bevel Rim */}
      <line
        x1={bx + 1}
        y1={by + 0.8}
        x2={bx + barW - 1}
        y2={by + 0.8}
        stroke="rgba(255,255,255,0.68)"
        strokeWidth={1.2}
      />
    </g>
  );
}

export function ExtrudedBar3DChart({
  data,
  ariaLabel,
  valueLabel = "Nilai",
  height = 228,
  palette = "gold",
  formatValue = (v) => String(v),
  yTickFormatter,
  depth = 8,
}: ExtrudedBar3DChartProps) {
  const uid = useId().replace(/:/g, "");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className="w-full"
      onMouseLeave={() => setActiveIndex(null)}
    >
      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 18, right: 16, left: -8, bottom: 4 }}
            onMouseMove={(state) => {
              if (typeof state?.activeTooltipIndex === "number") {
                setActiveIndex(state.activeTooltipIndex);
              }
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <CartesianGrid strokeDasharray="3 4" stroke="var(--chart-grid)" vertical={false} />
            <XAxis
              dataKey="label"
              interval={0}
              tick={{ fontSize: 11, fontWeight: 600, fill: "var(--chart-tick)" }}
              axisLine={{ stroke: "var(--chart-axis)" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fontWeight: 600, fill: "var(--chart-tick-muted)" }}
              tickFormatter={yTickFormatter}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload as ExtrudedBarDatum;
                const idx = data.findIndex((item) => item.label === d.label);
                const swatch =
                  d.frontTop ?? PALETTES[palette][Math.max(0, idx) % PALETTES[palette].length].frontTop;
                return (
                  <ChartGlassTooltip
                    title={d.label}
                    rows={[
                      {
                        label: valueLabel,
                        value: formatValue(d.value),
                        color: swatch,
                        badge: d.deltaLabel,
                      },
                    ]}
                  />
                );
              }}
            />
            <Bar
              dataKey="value"
              isAnimationActive={false}
              shape={(props: unknown) => {
                const p = props as Omit<BarShapeProps, "activeIndex" | "palette" | "uid" | "depth" | "onSelect">;
                return (
                  <Bar3DColumn
                    {...p}
                    activeIndex={activeIndex}
                    palette={palette}
                    uid={uid}
                    depth={depth}
                    onSelect={setActiveIndex}
                  />
                );
              }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Accessible Keyboard & Touch Tap Strip */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2">
        <div className="flex flex-wrap gap-1.5">
          {data.map((d, idx) => {
            const selected = activeIndex === idx;
            const swatch =
              d.frontTop ?? PALETTES[palette][idx % PALETTES[palette].length].frontTop;
            return (
              <button
                key={d.label}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(selected ? null : idx)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  selected
                    ? "border-kodrati-navy bg-kodrati-navy text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: swatch }}
                  aria-hidden="true"
                />
                <span>{d.label}:</span>
                <span className="tabular-nums font-bold">{formatValue(d.value)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface ExtrudedMiniBars3DProps {
  data: { label: string; value: number }[];
  formatValue?: (val: number) => string;
  ariaLabel?: string;
}

export function ExtrudedMiniBars3D({
  data,
  formatValue = (v) => `${v} Poin`,
  ariaLabel = "Grafik mini 3D pertumbuhan poin 4 bulan terakhir",
}: ExtrudedMiniBars3DProps) {
  const [activeIdx, setActiveIdx] = useState<number>(data.length - 1);
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const activeItem = data[activeIdx] ?? data[data.length - 1];

  return (
    <div
      className="flex flex-col items-end gap-1 rounded-xl border border-amber-200/80 bg-white/85 px-2.5 py-2 shadow-xs backdrop-blur-sm"
      role="region"
      aria-label={ariaLabel}
    >
      <div className="flex items-end gap-2 pt-1">
        {data.map((item, idx) => {
          const isCurrent = activeIdx === idx;
          const pct = Math.max(24, Math.round((item.value / maxVal) * 42));
          return (
            <button
              key={item.label}
              type="button"
              onMouseEnter={() => setActiveIdx(idx)}
              onFocus={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              aria-label={`${item.label}: ${formatValue(item.value)}`}
              className="group flex flex-col items-center focus-visible:rounded-md"
            >
              <svg
                width="16"
                height={pct + 8}
                viewBox={`0 0 16 ${pct + 8}`}
                className="overflow-visible transition-transform duration-150"
                style={{ transform: isCurrent ? "translateY(-2px)" : "none" }}
                aria-hidden="true"
              >
                {/* Top isometric cap */}
                <polygon
                  points={`0,5 4,1 15,1 11,5`}
                  fill={isCurrent ? "var(--chart-gold-cap-hi)" : "var(--chart-gold-cap)"}
                />
                {/* Right side extrusion */}
                <polygon
                  points={`11,5 15,1 15,${pct + 1} 11,${pct + 5}`}
                  fill={isCurrent ? "var(--chart-gold-side)" : "var(--chart-gold-bottom)"}
                />
                {/* Front face */}
                <rect
                  x="0"
                  y="5"
                  width="11"
                  height={pct}
                  rx="1.5"
                  fill={isCurrent ? "var(--color-kodrati-gold-mid)" : "var(--color-gold-bright)"}
                />
                <line x1="0.8" y1="5.6" x2="10.2" y2="5.6" stroke="rgba(255,255,255,0.75)" strokeWidth="1" />
              </svg>
              <span
                className={`mt-0.5 text-[9px] font-bold ${
                  isCurrent ? "text-kodrati-navy" : "text-slate-500"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
      {activeItem && (
        <p className="tabular-nums text-[10px] font-extrabold text-amber-900">
          {activeItem.label}: {formatValue(activeItem.value)}
        </p>
      )}
    </div>
  );
}
