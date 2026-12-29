"use client";

import React from "react";

interface VolumetricProgress3DProps {
  percent: number;
  label: string;
  tone?: "gold" | "amber" | "blue" | "emerald" | "rose";
  heightClass?: string;
}

const TONES = {
  gold: {
    track: "bg-amber-100/90",
    fill: "bg-gradient-to-r from-kodrati-gold-dark via-kodrati-gold to-kodrati-gold-bright",
  },
  amber: {
    track: "bg-orange-100/90",
    fill: "bg-gradient-to-r from-kodrati-amber-hover via-kodrati-amber to-amber-400",
  },
  blue: {
    track: "bg-blue-100/90",
    fill: "bg-gradient-to-r from-kodrati-blue-hover via-kodrati-blue to-blue-400",
  },
  emerald: {
    track: "bg-emerald-100/90",
    fill: "bg-gradient-to-r from-teal-700 via-emerald-600 to-emerald-400",
  },
  rose: {
    track: "bg-rose-100/90",
    fill: "bg-gradient-to-r from-rose-800 via-kodrati-rose to-rose-400",
  },
};

export function VolumetricProgress3D({
  percent,
  label,
  tone = "amber",
  heightClass = "h-2.5",
}: VolumetricProgress3DProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const style = TONES[tone];

  return (
    <div
      className={`progress-3d-track w-full overflow-hidden rounded-full ${heightClass} ${style.track}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className={`progress-3d-fill h-full rounded-full transition-all duration-500 ${style.fill}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

interface RadialGauge3DProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  depthColor?: string;
  label?: string;
}

export function RadialGauge3D({
  percent,
  size = 76,
  strokeWidth = 8,
  color = "var(--color-kodrati-amber)",
  depthColor = "var(--chart-amber-side)",
  label = "Progres pendanaan",
}: RadialGauge3DProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const r = (size - strokeWidth) / 2 - 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size + 4 }}
      role="img"
      aria-label={`${label}: ${clamped}%`}
    >
      <svg width={size} height={size + 4} viewBox={`0 0 ${size} ${size + 4}`} className="overflow-visible">
        {/* Track Base */}
        <circle
          cx={cx}
          cy={cy + 3}
          r={r}
          fill="none"
          stroke="rgba(15,23,42,0.08)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="var(--chart-amber-track)"
          strokeWidth={strokeWidth}
        />

        {/* 3D Extruded Arc Shadow Layer */}
        <circle
          cx={cx}
          cy={cy + 3}
          r={r}
          fill="none"
          stroke={depthColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${cx} ${cy + 3})`}
          opacity={0.75}
        />

        {/* Top Illuminated Arc */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      </svg>
      <span className="tabular-nums absolute text-xs font-extrabold text-kodrati-navy">
        {clamped}%
      </span>
    </div>
  );
}
