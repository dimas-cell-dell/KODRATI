"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  CheckCircle2,
  Maximize2,
  Printer,
  X,
  ShieldCheck,
  RotateCw,
  Copy,
  Check,
  Lock,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { formatDateID } from "@/lib/format";
import { useToast } from "./ToastProvider";
import { useSpatialCapabilities } from "./spatial/useSpatialCapabilities";
import { PortalOverlay } from "./spatial/PortalOverlay";

interface MemberEKtaCardProps {
  fullName: string;
  memberNumber: string;
  joinedAt: string;
  stakeholderLabel: string;
  regionalUnitName: string;
  status: string;
  tierLevel?: string;
}

export function MemberEKtaCard({
  fullName,
  memberNumber,
  joinedAt,
  stakeholderLabel,
  regionalUnitName,
  status,
  tierLevel = "SILVER",
}: MemberEKtaCardProps) {
  const { pushToast } = useToast();
  const { tiltEnabled, reducedMotion } = useSpatialCapabilities();

  const [expanded, setExpanded] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [copied, setCopied] = useState(false);

  const hitboxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded]);

  // Subtle authoritative 3D micro-tilt (±6°) with zero React re-renders
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rawSheenX = useMotionValue(50);
  const rawSheenY = useMotionValue(50);

  const rotateX = useSpring(rawRx, { stiffness: 220, damping: 24, mass: 0.7 });
  const rotateY = useSpring(rawRy, { stiffness: 220, damping: 24, mass: 0.7 });

  const tierKey = (tierLevel || "SILVER").toUpperCase();

  const specularBg = useMotionTemplate`radial-gradient(280px circle at ${rawSheenX}% ${rawSheenY}%, rgba(254, 240, 138, 0.22), rgba(255,255,255,0.05) 45%, transparent 72%)`;

  const qrPayload = JSON.stringify({
    org: "KOPERASI KODRATI",
    memberNo: memberNumber,
    name: fullName,
    status,
    tier: tierKey,
    verified: true,
  });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!tiltEnabled || !hitboxRef.current) return;
    const rect = hitboxRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRx.set((0.5 - py) * 12); // ±6°
    rawRy.set((px - 0.5) * 12); // ±6°
    rawSheenX.set((1 - px) * 100);
    rawSheenY.set((1 - py) * 100);
  }

  function handlePointerLeave() {
    setHovered(false);
    rawRx.set(0);
    rawRy.set(0);
  }

  async function handleCopyMemberNumber(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(memberNumber);
      setCopied(true);
      pushToast({
        type: "success",
        title: "Nomor Anggota Disalin",
        description: `${memberNumber} siap ditempel untuk verifikasi atau transaksi.`,
      });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      pushToast({
        type: "info",
        title: "Nomor Anggota",
        description: memberNumber,
      });
    }
  }

  return (
    <>
      <div className="relative w-full">
        {/* Outer Stationary Hitbox — Hover Stability Rule */}
        <div
          ref={hitboxRef}
          onPointerMove={handlePointerMove}
          onPointerEnter={() => tiltEnabled && setHovered(true)}
          onPointerLeave={handlePointerLeave}
          className="spatial-hitbox-hero relative w-full"
        >
          <motion.div
            style={
              tiltEnabled
                ? {
                    rotateX,
                    rotateY,
                    transformStyle: "preserve-3d",
                    willChange: hovered ? "transform" : "auto",
                  }
                : undefined
            }
            className="relative aspect-[1.66/1] w-full"
          >
            <motion.div
              animate={reducedMotion ? { rotateY: 0 } : { rotateY: flipped ? 180 : 0 }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : { type: "spring", stiffness: 210, damping: 24, mass: 0.85 }
              }
              style={{ transformStyle: "preserve-3d" }}
              className="relative h-full w-full"
            >
              {/* ============ FRONT FACE (Exact Gambar 2 + Official Logo) ============ */}
              <div
                aria-hidden={flipped}
                className={`kodrati-ekta-surface backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[18px] border border-white/25 p-4 text-white shadow-[0_14px_34px_-8px_rgba(7,26,51,0.52),inset_0_1px_0_rgba(255,255,255,0.28)] sm:p-5 ${
                  reducedMotion && flipped ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
                style={{ transformStyle: "preserve-3d" }}
              >
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-95"
                  style={tiltEnabled ? { transform: "translateZ(10px)" } : undefined}
                  viewBox="0 0 420 256"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <g opacity="0.14" fill="var(--color-kodrati-gold-light)">
                    <path d="M300 220 C275 180 265 135 288 86 C315 112 328 158 300 220 Z" />
                    <path d="M294 218 C252 195 224 166 226 128 C262 138 286 168 294 218 Z" />
                    <path d="M306 218 C346 196 372 164 368 128 C334 138 312 168 306 218 Z" />
                  </g>
                  <path
                    d="M-20 232 C 95 188, 195 245, 322 184 C 365 162, 405 142, 440 128 L 440 164 C 388 188, 336 214, 272 232 C 165 262, 74 215, -20 254 Z"
                    fill="url(#kodratiGoldRibbonClean)"
                    fillOpacity="0.48"
                  />
                  <path
                    d="M-12 240 C 102 198, 204 252, 335 190 C 378 168, 412 152, 440 140"
                    stroke="url(#kodratiGoldRibbonClean)"
                    strokeWidth="2.5"
                    strokeOpacity="0.95"
                  />
                  <defs>
                    <linearGradient
                      id="kodratiGoldRibbonClean"
                      x1="0"
                      y1="230"
                      x2="420"
                      y2="130"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop stopColor="var(--color-kodrati-gold-dark)" />
                      <stop offset="0.52" stopColor="var(--color-kodrati-gold-light)" />
                      <stop offset="1" stopColor="var(--color-kodrati-gold)" />
                    </linearGradient>
                  </defs>
                </svg>

                {tiltEnabled && (
                  <motion.div
                    aria-hidden="true"
                    style={{ background: specularBg }}
                    className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-200 ${
                      hovered ? "opacity-100" : "opacity-0"
                    }`}
                  />
                )}

                <div
                  className="relative z-20 flex items-start justify-between gap-2"
                  style={tiltEnabled ? { transform: "translateZ(18px)" } : undefined}
                >
                  <BrandLogo variant="ekta" />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFlipped((f) => !f)}
                      aria-pressed={flipped}
                      aria-label="Balik Kartu e-KTA 180 derajat"
                      title="Balik Kartu 3D"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white/90 ring-1 ring-white/25 transition hover:bg-white/25"
                    >
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="inline-flex items-center rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-extrabold tracking-wider text-white shadow-sm">
                      {status === "ACTIVE" ? "AKTIF" : status}
                    </span>
                  </div>
                </div>

                <div
                  className="relative z-20 flex items-end justify-between gap-3"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div
                    className="min-w-0"
                    style={tiltEnabled ? { transform: "translateZ(22px)" } : undefined}
                  >
                    <p className="truncate text-[17px] font-extrabold tracking-wide text-white uppercase sm:text-[19px]">
                      {fullName}
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-slate-200/85">Nomor Anggota</p>
                    <p className="tabular-nums text-[13px] font-bold tracking-wider text-white sm:text-[14px]">
                      {memberNumber}
                    </p>
                    <p className="mt-1.5 text-[10px] font-medium text-slate-200/85">Anggota Sejak</p>
                    <p className="tabular-nums text-[12px] font-bold text-white">
                      {formatDateID(joinedAt)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    aria-label="Perbesar QR Code Kartu Anggota Digital e-KTA"
                    style={tiltEnabled ? { transform: "translateZ(28px)" } : undefined}
                    className="group/qr relative shrink-0 rounded-xl bg-white p-1.5 shadow-[0_10px_20px_rgba(0,0,0,0.38)] ring-1 ring-white transition hover:scale-[1.04] active:scale-[0.97]"
                  >
                    <QRCodeSVG
                      value={qrPayload}
                      size={64}
                      level="M"
                      fgColor="var(--color-kodrati-navy)"
                    />
                    <span className="sr-only">Lihat QR penuh</span>
                    <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-kodrati-blue text-white shadow">
                      <Maximize2 className="h-2.5 w-2.5" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              </div>

              {/* ============ BACK FACE (180° Flipped) ============ */}
              <div
                aria-hidden={!flipped}
                style={
                  reducedMotion
                    ? undefined
                    : { transform: "rotateY(180deg)", transformStyle: "preserve-3d" }
                }
                className={`kodrati-ekta-surface backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[18px] border border-white/25 p-4 text-white shadow-[0_14px_34px_-8px_rgba(7,26,51,0.52),inset_0_1px_0_rgba(255,255,255,0.28)] sm:p-5 ${
                  reducedMotion && !flipped ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-3.5 h-6 bg-gradient-to-r from-slate-950/75 via-kodrati-gold/30 to-slate-950/75"
                />

                <div className="relative z-10 mt-5 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200 ring-1 ring-emerald-400/40">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      Dilindungi UU PDP No. 27/2022
                    </div>
                    <p className="truncate text-xs font-extrabold text-white">{regionalUnitName}</p>
                    <p className="truncate text-[11px] font-semibold text-kodrati-gold-light">
                      {stakeholderLabel}
                    </p>
                    <p className="tabular-nums text-[11px] text-slate-200">
                      ID: <strong className="text-white">{memberNumber}</strong>
                    </p>
                  </div>

                  <div className="shrink-0 rounded-xl bg-white p-1.5 shadow-lg">
                    <QRCodeSVG
                      value={qrPayload}
                      size={74}
                      level="H"
                      fgColor="var(--color-kodrati-navy)"
                    />
                  </div>
                </div>

                <div className="relative z-10 flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    tabIndex={flipped ? 0 : -1}
                    onClick={() => setFlipped(false)}
                    className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-xl bg-white/15 px-2.5 text-[11px] font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25"
                  >
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Depan
                  </button>
                  <button
                    type="button"
                    tabIndex={flipped ? 0 : -1}
                    onClick={handleCopyMemberNumber}
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/15 px-2.5 text-[11px] font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {copied ? "Tersalin" : "Salin No."}
                  </button>
                  <button
                    type="button"
                    tabIndex={flipped ? 0 : -1}
                    onClick={() => setExpanded(true)}
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-kodrati-gold px-2.5 text-[11px] font-extrabold text-kodrati-navy shadow transition hover:bg-kodrati-gold-light"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    Cetak QR
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Expanded e-KTA Digital Verification Dialog — Rendered via Portal at document.body */}
      {expanded && (
        <PortalOverlay>
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Kartu Anggota Digital e-KTA KODRATI"
            onClick={() => setExpanded(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Kartu Anggota Digital (e-KTA)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Tutup tampilan e-KTA"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center text-center">
              <BrandLogo variant="full" size="sm" className="mb-3" />
              <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-sm">
                <QRCodeSVG
                  value={qrPayload}
                  size={180}
                  level="H"
                  fgColor="var(--color-kodrati-navy)"
                />
              </div>
              <p className="mt-4 text-lg font-extrabold text-slate-900 uppercase">{fullName}</p>
              <p className="tabular-nums text-sm font-bold text-kodrati-navy">{memberNumber}</p>
              <p className="mt-1 text-xs text-slate-600">
                {stakeholderLabel} • {regionalUnitName}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Terverifikasi Multi Pihak • Level {tierKey}
              </span>
              <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                Tunjukkan QR ini untuk absensi Rapat Kelompok Pihak / RAT, verifikasi serah terima pasokan QC, atau diskon transaksi UMKM di Unit Daerah KODRATI.
              </p>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-kodrati-navy text-xs font-bold text-white hover:bg-kodrati-navy-hover"
              >
                <Printer className="h-4 w-4" />
                Cetak / Simpan PDF
              </button>
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  className="h-11 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </PortalOverlay>
      )}
    </>
  );
}
