"use client";

import React, { useMemo, useState } from "react";
import { ShieldAlert, ShieldCheck, Building2 } from "lucide-react";

export interface RiskRadarDimension {
  id: string;
  code: string;
  label: string;
  title: string;
  controlScore: number; // 0-100 (higher = better controlled)
  thresholdScore: number; // 0-100 minimum target
  severity: string;
  status: string;
  indicator: string;
  threshold: string;
  mitigation: string;
  ownerDir: string;
}

interface RiskRadar3DChartProps {
  dimensions: RiskRadarDimension[];
  ariaLabel?: string;
}

export function RiskRadar3DChart({
  dimensions,
  ariaLabel = "Radar 6 dimensi pengendalian risiko koperasi KODRATI",
}: RiskRadar3DChartProps) {
  const [selectedId, setSelectedId] = useState<string>(dimensions[0]?.id ?? "");

  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 102;
  const count = Math.max(dimensions.length, 3);

  const pointAt = (idx: number, pct: number) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    const r = (pct / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const rings = [25, 50, 75, 100];

  const { actualPath, thresholdPath, nodes } = useMemo(() => {
    const ptsActual = dimensions.map((d, i) => pointAt(i, d.controlScore));
    const ptsThreshold = dimensions.map((d, i) => pointAt(i, d.thresholdScore));

    const toPoly = (pts: { x: number; y: number }[]) =>
      pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") + " Z";

    const vertexNodes = dimensions.map((d, i) => {
      const p = ptsActual[i];
      const lbl = pointAt(i, 121);
      return { ...d, x: p.x, y: p.y, lx: lbl.x, ly: lbl.y };
    });

    return {
      actualPath: toPoly(ptsActual),
      thresholdPath: toPoly(ptsThreshold),
      nodes: vertexNodes,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dimensions]);

  const active = dimensions.find((d) => d.id === selectedId) ?? dimensions[0];

  return (
    <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12" role="region" aria-label={ariaLabel}>
      {/* Left: Layered 3D Radar SVG */}
      <div className="flex flex-col items-center lg:col-span-6">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-auto w-full max-w-[330px] overflow-visible"
          role="img"
          aria-label={ariaLabel}
        >
          {/* 3D Depth Shadow Offset of Concentric Rings */}
          {rings.map((r) => {
            const poly = Array.from({ length: count }, (_, i) => pointAt(i, r))
              .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
              .join(" ") + " Z";
            return (
              <g key={r}>
                <path d={poly} transform="translate(0, 5)" fill="none" stroke="rgba(10,34,64,0.06)" strokeWidth={1.2} />
                <path
                  d={poly}
                  fill={r === 100 ? "rgba(241,245,249,0.75)" : "none"}
                  stroke="var(--chart-axis)"
                  strokeDasharray={r === 100 ? undefined : "3 3"}
                  strokeWidth={1}
                />
              </g>
            );
          })}

          {/* Spokes */}
          {dimensions.map((d, i) => {
            const end = pointAt(i, 100);
            return (
              <line
                key={`spoke-${d.id}`}
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke="var(--chart-axis)"
                strokeWidth={1}
              />
            );
          })}

          {/* Threshold Polygon Layer */}
          <path
            d={thresholdPath}
            fill="rgba(212, 160, 23, 0.14)"
            stroke="var(--color-kodrati-gold)"
            strokeDasharray="5 3"
            strokeWidth={1.6}
          />

          {/* 3D Extruded Depth Shadow of Actual Control Polygon */}
          <path
            d={actualPath}
            transform="translate(0, 7)"
            fill="rgba(10, 34, 64, 0.16)"
          />

          {/* Actual Control Score Polygon */}
          <path
            d={actualPath}
            fill="rgba(37, 99, 235, 0.22)"
            stroke="var(--color-kodrati-blue)"
            strokeWidth={2.4}
          />

          {/* Interactive Vertex Nodes + Axis Labels */}
          {nodes.map((node) => {
            const isSelected = active?.id === node.id;
            const isWarning = node.status !== "TERKENDALI";
            const fill = isWarning ? "var(--color-kodrati-amber)" : "var(--color-emerald)";
            return (
              <g key={node.id}>
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.label}: Skor pengendalian ${node.controlScore} dari 100 (${node.status})`}
                  onClick={() => setSelectedId(node.id)}
                  onFocus={() => setSelectedId(node.id)}
                  onMouseEnter={() => setSelectedId(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(node.id);
                    }
                  }}
                  style={{ cursor: "pointer", outline: "none" }}
                >
                  {isSelected && (
                    <circle cx={node.x} cy={node.y} r={13} fill={fill} fillOpacity={0.2} />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y + 2}
                    r={6}
                    fill="rgba(10, 34, 64, 0.22)"
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected ? 7.5 : 5.5}
                    fill={fill}
                    stroke="var(--chart-dot-stroke)"
                    strokeWidth={2}
                  />
                </g>

                <text
                  x={node.lx}
                  y={node.ly}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className={`text-[10px] font-extrabold ${
                    isSelected ? "fill-kodrati-navy" : "fill-slate-600"
                  }`}
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-kodrati-blue" />
            Skor Pengendalian Aktual
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-kodrati-gold" />
            Ambang Batas Minimum SPI
          </span>
        </div>
      </div>

      {/* Right: Interactive Risk Mitigation Inspector */}
      {active && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-5 shadow-xs lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="tabular-nums rounded-md bg-kodrati-navy px-2.5 py-0.5 text-[10px] font-bold text-white">
              {active.code} • {active.label}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                active.status === "TERKENDALI"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {active.status === "TERKENDALI" ? (
                <ShieldCheck className="h-3.5 w-3.5" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5" />
              )}
              {active.status}
            </span>
          </div>

          <h3 className="mt-2.5 text-base font-extrabold text-slate-900">{active.title}</h3>

          <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-[11px] font-semibold text-slate-500">Skor Pengendalian</p>
              <p className="tabular-nums mt-0.5 text-xl font-extrabold text-kodrati-blue">
                {active.controlScore}
                <span className="text-xs font-semibold text-slate-400"> / 100</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-[11px] font-semibold text-slate-500">Target Ambang SPI</p>
              <p className="tabular-nums mt-0.5 text-xl font-extrabold text-kodrati-gold-dark">
                {active.thresholdScore}
                <span className="text-xs font-semibold text-slate-400"> / 100</span>
              </p>
            </div>
          </div>

          <dl className="mt-3 space-y-2 text-xs">
            <div className="rounded-xl bg-white p-2.5">
              <dt className="font-bold text-slate-500">Indikator Real-Time</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{active.indicator}</dd>
            </div>
            <div className="rounded-xl bg-white p-2.5">
              <dt className="font-bold text-slate-500">Ambang Batas Pengendalian</dt>
              <dd className="mt-0.5 text-slate-700">{active.threshold}</dd>
            </div>
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-2.5">
              <dt className="flex items-center gap-1 font-bold text-emerald-900">
                <Building2 className="h-3.5 w-3.5" />
                Mitigasi ({active.ownerDir})
              </dt>
              <dd className="mt-0.5 leading-relaxed text-emerald-950">{active.mitigation}</dd>
            </div>
          </dl>

          {/* Quick dimension selector pills for keyboard/touch convenience */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {dimensions.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedId(d.id)}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition ${
                  active.id === d.id
                    ? "bg-kodrati-navy text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                {d.code}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
