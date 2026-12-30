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
  WalletCards,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useToast } from "./ToastProvider";
import { useSpatialCapabilities } from "./spatial/useSpatialCapabilities";
import { PortalOverlay } from "./spatial/PortalOverlay";
import { getMemberTier } from "@/lib/domain";

interface MemberEKtaCardProps {
  fullName: string;
  memberNumber: string;
  joinedAt: string;
  stakeholderLabel: string;
  regionalUnitName: string;
  status: string;
  tierLevel?: string;
  qrOpaqueToken: string;
  cardValidUntil?: string;
  forceMajeureActive?: boolean;
  showFlipToggleBar?: boolean;
}

export function MemberEKtaCard({
  fullName,
  memberNumber,
  stakeholderLabel,
  regionalUnitName,
  status,
  tierLevel = "CLASSIC",
  qrOpaqueToken,
  cardValidUntil = "2028-12-31",
  forceMajeureActive = false,
  showFlipToggleBar = true,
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

  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rawSheenX = useMotionValue(50);
  const rawSheenY = useMotionValue(50);

  const rotateX = useSpring(rawRx, { stiffness: 220, damping: 24, mass: 0.7 });
  const rotateY = useSpring(rawRy, { stiffness: 220, damping: 24, mass: 0.7 });

  const tierSpec = getMemberTier(tierLevel);
  const isDarkCard = tierSpec.code === "PLATINUM";

  const surfaceClass =
    tierSpec.code === "PLATINUM"
      ? "kta-card-platinum"
      : tierSpec.code === "GOLD"
        ? "kta-card-gold"
        : tierSpec.code === "SILVER"
          ? "kta-card-silver"
          : "kta-card-classic";

  const statusBadge = forceMajeureActive
    ? { label: "Keringanan", cls: "bg-amber-600 text-white" }
    : status === "ACTIVE"
      ? { label: "Aktif", cls: "bg-emerald-600 text-white" }
      : status === "PASSIVE"
        ? { label: "Pasif", cls: "bg-amber-600 text-white" }
        : { label: status, cls: "bg-kodrati-crimson text-white" };

  const validLabel = (() => {
    const d = new Date(cardValidUntil);
    if (Number.isNaN(d.getTime())) return "12/2028";
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${mm}/${d.getFullYear()}`;
  })();

  const shortBranch = regionalUnitName.replace(/^Cabang Kota\s+/i, "").replace(/^Kantor Pusat\s+/i, "Pusat ");
  const specularBg = useMotionTemplate`radial-gradient(280px circle at ${rawSheenX}% ${rawSheenY}%, rgba(254, 240, 138, 0.22), rgba(255,255,255,0.06) 45%, transparent 72%)`;

  // UU PDP No. 27/2022 Non-PII Compliance: QR ONLY encodes the opaque random token
  const qrPayload = qrOpaqueToken;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!tiltEnabled || !hitboxRef.current) return;
    const rect = hitboxRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRx.set((0.5 - py) * 10);
    rawRy.set((px - 0.5) * 10);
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
        description: `${memberNumber} siap digunakan untuk verifikasi cabang.`,
      });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      pushToast({ type: "info", title: "Nomor Anggota", description: memberNumber });
    }
  }

  return (
    <>
      <div className="relative w-full">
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
            className="relative aspect-[1.62/1] min-h-[205px] w-full"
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
              {/* ============ FRONT FACE (Exact Slide 46 Clarity + 4 Official Tier Colors) ============ */}
              <div
                aria-hidden={flipped}
                className={`${surfaceClass} backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[18px] p-4 sm:p-5 ${
                  reducedMotion && flipped ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
                style={{ transformStyle: "preserve-3d" }}
              >
                {tiltEnabled && (
                  <motion.div
                    aria-hidden="true"
                    style={{ background: specularBg }}
                    className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-200 ${
                      hovered ? "opacity-100" : "opacity-0"
                    }`}
                  />
                )}

                {/* Top Row: Compact Official Mark + Explicit Tier Name */}
                <div className="relative z-20 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white p-1 shadow-xs ring-1 ring-slate-200/80">
                      <img
                        src="/images/logo-kodrati-mark.png"
                        alt="Logo KODRATI"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="leading-tight">
                      <p
                        className={`text-xs font-extrabold tracking-wide ${
                          isDarkCard ? "text-kodrati-gold-light" : "text-kodrati-navy"
                        }`}
                      >
                        KODRATI
                      </p>
                      <p
                        className={`text-[9.5px] font-semibold ${
                          isDarkCard ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        Kartu Anggota
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 text-right">
                    <span
                      className={`text-xs font-extrabold tracking-tight ${
                        isDarkCard ? "text-kodrati-gold-light" : "text-kodrati-navy"
                      }`}
                    >
                      {tierSpec.name}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9.5px] font-extrabold ${statusBadge.cls}`}
                    >
                      {statusBadge.label}
                    </span>
                  </div>
                </div>

                {/* Bottom Row: Clean Member Identity (Zero crowding on 390px!) */}
                <div className="relative z-20 flex items-end justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-base font-extrabold leading-tight sm:text-lg ${
                        isDarkCard ? "text-white" : "text-kodrati-navy"
                      }`}
                    >
                      {fullName}
                    </p>
                    <p
                      className={`tabular-nums mt-1 truncate text-[11px] font-semibold sm:text-xs ${
                        isDarkCard ? "text-slate-200" : "text-slate-700"
                      }`}
                    >
                      NIA {memberNumber}, {shortBranch}
                    </p>
                    <p
                      className={`tabular-nums mt-0.5 text-[10.5px] font-medium ${
                        isDarkCard ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      Berlaku sampai {validLabel}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    aria-label="Perbesar QR Token e-KTA"
                    className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10.5px] font-bold transition ${
                      isDarkCard
                        ? "bg-white/15 text-kodrati-gold-light ring-1 ring-kodrati-gold/40 hover:bg-white/25"
                        : "bg-kodrati-navy text-white hover:bg-kodrati-navy-hover"
                    }`}
                  >
                    <Maximize2 className="h-3 w-3" aria-hidden="true" />
                    QR
                  </button>
                </div>
              </div>

              {/* ============ BACK FACE (Crimson KODRATI + Non-PII QR + e-Money Partner Slot) ============ */}
              <div
                aria-hidden={!flipped}
                style={
                  reducedMotion
                    ? undefined
                    : { transform: "rotateY(180deg)", transformStyle: "preserve-3d" }
                }
                className={`kta-card-back backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[18px] p-4 text-white sm:p-5 ${
                  reducedMotion && !flipped ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[9.5px] font-bold text-white">
                      <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                      QR Token Acak (UU PDP)
                    </div>
                    <p className="text-xs font-extrabold leading-snug text-white">
                      Pindai di toko — Layanan anggota KODRATI
                    </p>
                    <p className="text-[10px] leading-snug text-red-100">
                      Data dibuka via server sesuai hak akses petugas.
                    </p>
                  </div>

                  <button
                    type="button"
                    tabIndex={flipped ? 0 : -1}
                    onClick={() => setExpanded(true)}
                    aria-label="Perbesar QR Token e-KTA"
                    className="shrink-0 rounded-xl bg-white p-1.5 shadow-lg"
                  >
                    <QRCodeSVG
                      value={qrPayload}
                      size={68}
                      level="M"
                      fgColor="var(--color-kodrati-navy)"
                    />
                  </button>
                </div>

                {/* Partner e-Money Future Slot + Copy NIA */}
                <div className="flex items-center justify-between gap-2 pt-2">
                  <div className="flex min-w-0 items-center gap-1.5 rounded-lg border border-dashed border-white/55 bg-white/12 px-2.5 py-1.5 text-[10px] font-bold text-white">
                    <WalletCards className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">Ruang logo mitra e-money kelak</span>
                  </div>

                  <button
                    type="button"
                    tabIndex={flipped ? 0 : -1}
                    onClick={handleCopyMemberNumber}
                    className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 text-[10.5px] font-extrabold text-kodrati-crimson shadow"
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copied ? "Disalin" : "NIA"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Full-Width Front/Back Toggle Button Below Card (Matches Slide 46!) */}
        {showFlipToggleBar && (
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-extrabold text-kodrati-navy shadow-xs transition hover:bg-slate-50 active:scale-[0.98]"
          >
            <RotateCw className="h-3.5 w-3.5 text-kodrati-navy" aria-hidden="true" />
            {flipped ? "Lihat sisi depan" : "Lihat sisi belakang"}
          </button>
        )}
      </div>

      {/* Expanded e-KTA Digital Verification Dialog */}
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
                    QR Token e-KTA KODRATI (Non-PII)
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
                    level="M"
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
                  {tierSpec.name} • {statusBadge.label}
                </span>
                <div className="mt-3 w-full rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2.5 text-left text-[11px] leading-relaxed text-slate-700">
                  <p className="font-bold text-kodrati-navy">Keamanan UU PDP No. 27/2022:</p>
                  <p className="mt-0.5">
                    Payload QR hanya berisi token acak{" "}
                    <code className="rounded bg-white px-1 py-0.5 font-mono text-[10px] text-kodrati-navy">
                      {qrOpaqueToken.slice(0, 18)}…
                    </code>{" "}
                    tanpa data pribadi plaintext.
                  </p>
                </div>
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
