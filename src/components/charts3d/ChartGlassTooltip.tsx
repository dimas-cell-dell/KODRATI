"use client";

import React from "react";

export interface ChartTooltipRow {
  label: string;
  value: string;
  color?: string;
  badge?: string;
}

interface ChartGlassTooltipProps {
  title?: string;
  subtitle?: string;
  rows: ChartTooltipRow[];
  className?: string;
}

export function ChartGlassTooltip({
  title,
  subtitle,
  rows,
  className = "",
}: ChartGlassTooltipProps) {
  return (
    <div
      className={`min-w-[168px] rounded-2xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 text-xs shadow-[0_14px_30px_-8px_rgba(10,34,64,0.22),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md ${className}`}
    >
      {title && <p className="font-extrabold text-slate-900">{title}</p>}
      {subtitle && <p className="mt-0.5 text-[11px] font-medium text-slate-500">{subtitle}</p>}
      <div className="mt-2 space-y-1.5">
        {rows.map((row, idx) => (
          <div key={`${row.label}-${idx}`} className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
              {row.color && (
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-slate-900/10"
                  style={{ backgroundColor: row.color }}
                  aria-hidden="true"
                />
              )}
              {row.label}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="tabular-nums font-extrabold text-slate-900">{row.value}</span>
              {row.badge && (
                <span className="tabular-nums rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  {row.badge}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
