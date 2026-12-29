"use client";

import React, { useId, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { ChartGlassTooltip } from "./ChartGlassTooltip";
import { useSpatialCapabilities } from "@/components/spatial/useSpatialCapabilities";

export interface VolumetricAreaPoint {
  label: string;
  primary: number;
  secondary?: number;
}

interface VolumetricArea3DChartProps {
  data: VolumetricAreaPoint[];
  ariaLabel: string;
  primaryLabel: string;
  secondaryLabel?: string;
  primaryColor?: string;
  secondaryColor?: string;
  height?: number;
  formatValue?: (val: number) => string;
  yTickFormatter?: (val: number) => string;
  showRangeToggle?: boolean;
  rangeLayoutId?: string;
  compact?: boolean;
}

type RangeKey = "3B" | "6B" | "1T";

export function VolumetricArea3DChart({
  data,
  ariaLabel,
  primaryLabel,
  secondaryLabel,
  primaryColor = "var(--color-kodrati-blue)",
  secondaryColor = "var(--color-kodrati-crimson)",
  height = 200,
  formatValue = (v) => String(v),
  yTickFormatter,
  showRangeToggle = false,
  rangeLayoutId = "area-range-pill",
  compact = false,
}: VolumetricArea3DChartProps) {
  const uid = useId().replace(/:/g, "");
  const { reducedMotion } = useSpatialCapabilities();
  const [range, setRange] = useState<RangeKey>("6B");

  const visibleData = useMemo(() => {
    if (!showRangeToggle) return data;
    if (range === "3B") return data.slice(-3);
    if (range === "6B") return data.slice(-6);
    return data;
  }, [data, range, showRangeToggle]);

  const hasSecondary = Boolean(secondaryLabel && visibleData.some((d) => typeof d.secondary === "number"));

  return (
    <div role="img" aria-label={ariaLabel} className="w-full">
      {showRangeToggle && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: primaryColor }} />
              {primaryLabel}
            </span>
            {hasSecondary && secondaryLabel && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: secondaryColor }} />
                {secondaryLabel}
              </span>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter rentang waktu grafik"
            className="inline-flex items-center gap-0.5 rounded-xl border border-slate-200 bg-slate-50 p-0.5"
          >
            {(["3B", "6B", "1T"] as const).map((r) => {
              const active = range === r;
              return (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRange(r)}
                  className={`relative rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    active ? "text-white" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={rangeLayoutId}
                      transition={reducedMotion ? { duration: 0.01 } : { type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-kodrati-navy"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{r}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={visibleData}
            margin={compact ? { top: 8, right: 6, left: -24, bottom: 0 } : { top: 10, right: 12, left: -8, bottom: 0 }}
          >
            <defs>
              <linearGradient id={`${uid}-primary`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={primaryColor} stopOpacity={0.34} />
                <stop offset="62%" stopColor={primaryColor} stopOpacity={0.12} />
                <stop offset="100%" stopColor={primaryColor} stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id={`${uid}-secondary`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={secondaryColor} stopOpacity={0.26} />
                <stop offset="100%" stopColor={secondaryColor} stopOpacity={0.01} />
              </linearGradient>
              <filter id={`${uid}-glow`} x="-10%" y="-20%" width="120%" height="150%">
                <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor={primaryColor} floodOpacity="0.28" />
              </filter>
            </defs>

            <CartesianGrid strokeDasharray="3 4" stroke="var(--chart-grid)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fontWeight: 600, fill: "var(--chart-tick)" }}
              axisLine={false}
              tickLine={false}
            />
            {!compact && (
              <YAxis
                tick={{ fontSize: 11, fontWeight: 600, fill: "var(--chart-tick-muted)" }}
                tickFormatter={yTickFormatter}
                axisLine={false}
                tickLine={false}
              />
            )}
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload as VolumetricAreaPoint;
                const rows = [
                  {
                    label: primaryLabel,
                    value: formatValue(d.primary),
                    color: primaryColor,
                  },
                ];
                if (hasSecondary && secondaryLabel && typeof d.secondary === "number") {
                  rows.push({
                    label: secondaryLabel,
                    value: formatValue(d.secondary),
                    color: secondaryColor,
                  });
                }
                return <ChartGlassTooltip title={d.label} rows={rows} />;
              }}
            />

            <Area
              type="monotone"
              dataKey="primary"
              stroke={primaryColor}
              strokeWidth={2.75}
              fill={`url(#${uid}-primary)`}
              filter={`url(#${uid}-glow)`}
              isAnimationActive={false}
              activeDot={{
                r: 6,
                fill: primaryColor,
                stroke: "var(--chart-dot-stroke)",
                strokeWidth: 2.5,
              }}
            />

            {hasSecondary && (
              <Area
                type="monotone"
                dataKey="secondary"
                stroke={secondaryColor}
                strokeWidth={2.25}
                strokeDasharray="4 3"
                fill={`url(#${uid}-secondary)`}
                isAnimationActive={false}
                activeDot={{
                  r: 5,
                  fill: secondaryColor,
                  stroke: "var(--chart-dot-stroke)",
                  strokeWidth: 2,
                }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
