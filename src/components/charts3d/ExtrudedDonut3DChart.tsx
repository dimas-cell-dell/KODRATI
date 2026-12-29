"use client";

import React, { useMemo, useState } from "react";
import { AnimatedNumber } from "@/components/spatial/AnimatedNumber";
import { useSpatialCapabilities } from "@/components/spatial/useSpatialCapabilities";

export interface DonutSlice3D {
  id: string;
  label: string;
  value: number;
  color: string;
  depthColor: string;
  sublabel?: string;
}

interface ExtrudedDonut3DChartProps {
  slices: DonutSlice3D[];
  ariaLabel: string;
  centerTitle?: string;
  valueFormat?: "rupiah" | "number" | "points";
  size?: number;
  extrusionDepth?: number;
  compact?: boolean;
  stackLegend?: boolean;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeDonutArc(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number
) {
  const safeEnd = Math.min(endAngle, startAngle + 359.4);
  const outerStart = polarToCartesian(cx, cy, outerR, safeEnd);
  const outerEnd = polarToCartesian(cx, cy, outerR, startAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, safeEnd);
  const innerEnd = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = safeEnd - startAngle <= 180 ? "0" : "1";

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 0 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 1 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

export function ExtrudedDonut3DChart({
  slices,
  ariaLabel,
  centerTitle = "Total",
  valueFormat = "rupiah",
  size = 216,
  extrusionDepth = 10,
  compact = false,
  stackLegend = false,
}: ExtrudedDonut3DChartProps) {
  const { reducedMotion } = useSpatialCapabilities();
  const [activeId, setActiveId] = useState<string | null>(null);

  const nonZero = useMemo(() => slices.filter((s) => s.value > 0), [slices]);
  const total = useMemo(() => nonZero.reduce((sum, s) => sum + s.value, 0), [nonZero]);

  const geometry = useMemo(() => {
    const cx = size / 2;
    const cy = size / 2 - 4;
    const outerR = size * 0.41;
    const innerR = size * 0.255;
    const gapDeg = nonZero.length > 1 ? 2.2 : 0;

    let cursor = 0;
    return nonZero.map((slice) => {
      const share = total > 0 ? slice.value / total : 0;
      const sweep = Math.max(share * 360 - gapDeg, 2);
      const startAngle = cursor + gapDeg / 2;
      const endAngle = startAngle + sweep;
      const midAngle = (startAngle + endAngle) / 2;
      const midRad = ((midAngle - 90) * Math.PI) / 180;
      cursor += share * 360;

      return {
        ...slice,
        percent: Math.round(share * 1000) / 10,
        path: describeDonutArc(cx, cy, outerR, innerR, startAngle, endAngle),
        explodeX: Math.cos(midRad) * 8,
        explodeY: Math.sin(midRad) * 8,
      };
    });
  }, [nonZero, total, size]);

  const activeSlice = geometry.find((s) => s.id === activeId) ?? null;

  if (total <= 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
        Belum ada data untuk divisualisasikan.
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center gap-4 ${
        stackLegend
          ? ""
          : compact
            ? "sm:flex-row sm:items-center"
            : "md:flex-row md:items-center"
      }`}
      role="region"
      aria-label={ariaLabel}
    >
      {/* 3D Extruded SVG Donut Ring */}
      <div className="relative shrink-0" style={{ width: size, height: size + 12 }}>
        <svg
          width={size}
          height={size + 12}
          viewBox={`0 0 ${size} ${size + 12}`}
          className="overflow-visible"
          role="img"
          aria-label={ariaLabel}
        >
          {/* Ground Ambient Shadow */}
          <ellipse
            cx={size / 2}
            cy={size / 2 + extrusionDepth + 4}
            rx={size * 0.36}
            ry={size * 0.08}
            fill="rgba(10, 34, 64, 0.12)"
          />

          {/* Layered 3D Cylinder Extrusion Base */}
          {geometry.map((seg) => {
            const isActive = activeId === seg.id;
            const tx = isActive && !reducedMotion ? seg.explodeX : 0;
            const ty = isActive && !reducedMotion ? seg.explodeY : 0;
            return (
              <g
                key={`${seg.id}-extrude`}
                style={{
                  transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px)`,
                  transition: reducedMotion ? "none" : "transform 220ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                {Array.from({ length: extrusionDepth }, (_, layerIdx) => {
                  const offset = extrusionDepth - layerIdx;
                  return (
                    <path
                      key={offset}
                      d={seg.path}
                      transform={`translate(0, ${offset})`}
                      fill={seg.depthColor}
                      opacity={0.94}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Top Interactive Beveled Ring Faces */}
          {geometry.map((seg) => {
            const isActive = activeId === seg.id;
            const isDimmed = activeId !== null && !isActive;
            const tx = isActive && !reducedMotion ? seg.explodeX : 0;
            const ty = isActive && !reducedMotion ? seg.explodeY : 0;
            return (
              <g
                key={`${seg.id}-top`}
                role="button"
                tabIndex={0}
                aria-label={`${seg.label}: ${seg.percent}%`}
                onMouseEnter={() => setActiveId(seg.id)}
                onMouseLeave={() => setActiveId(null)}
                onFocus={() => setActiveId(seg.id)}
                onBlur={() => setActiveId(null)}
                onClick={() => setActiveId((prev) => (prev === seg.id ? null : seg.id))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveId((prev) => (prev === seg.id ? null : seg.id));
                  }
                }}
                style={{
                  transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px)`,
                  opacity: isDimmed ? 0.55 : 1,
                  transition: reducedMotion
                    ? "opacity 120ms ease"
                    : "transform 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease",
                  cursor: "pointer",
                  outline: "none",
                }}
              >
                <path
                  d={seg.path}
                  fill={seg.color}
                  stroke="rgba(255,255,255,0.62)"
                  strokeWidth={isActive ? 1.8 : 1}
                />
              </g>
            );
          })}
        </svg>

        {/* Dynamic Center Readout */}
        <div
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
          style={{ paddingBottom: "16px" }}
        >
          <span className="max-w-[106px] truncate text-[10px] font-bold tracking-wide text-slate-500 uppercase">
            {activeSlice ? activeSlice.label : centerTitle}
          </span>
          <AnimatedNumber
            value={activeSlice ? activeSlice.value : total}
            format={valueFormat}
            className={`mt-0.5 font-extrabold text-kodrati-navy ${
              compact ? "text-xs" : "text-sm"
            }`}
          />
          <span className="tabular-nums mt-0.5 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-700">
            {activeSlice ? `${activeSlice.percent}%` : `${nonZero.length} Pos`}
          </span>
        </div>
      </div>

      {/* Synchronized Interactive Legend */}
      <div className="w-full min-w-0 flex-1 space-y-1.5">
        {geometry.map((seg) => {
          const isActive = activeId === seg.id;
          return (
            <button
              key={seg.id}
              type="button"
              onMouseEnter={() => setActiveId(seg.id)}
              onMouseLeave={() => setActiveId(null)}
              onFocus={() => setActiveId(seg.id)}
              onBlur={() => setActiveId(null)}
              onClick={() => setActiveId((prev) => (prev === seg.id ? null : seg.id))}
              className={`flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-xs transition ${
                isActive
                  ? "border-kodrati-blue bg-blue-50/75 shadow-xs"
                  : "border-slate-100 bg-slate-50/70 hover:border-slate-200 hover:bg-white"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full shadow-xs ring-2 ring-white"
                  style={{ backgroundColor: seg.color }}
                  aria-hidden="true"
                />
                <span className="truncate font-bold text-slate-800">{seg.label}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <AnimatedNumber
                  value={seg.value}
                  format={valueFormat}
                  className="font-extrabold text-slate-900"
                />
                <span className="tabular-nums w-10 text-right text-[11px] font-bold text-slate-500">
                  {seg.percent}%
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
