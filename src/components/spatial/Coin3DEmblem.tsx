"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSpatialCapabilities } from "./useSpatialCapabilities";

interface Coin3DEmblemProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Tactile 3D Metallic Brushed Gold Coin with embossed cooperative sprout motif,
 * matching the warm metallic emblem of KODRATI Poin Investasi.
 */
export function Coin3DEmblem({ size = "md", className = "" }: Coin3DEmblemProps) {
  const { reducedMotion } = useSpatialCapabilities();
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const dim = size === "lg" ? "h-16 w-16" : size === "sm" ? "h-11 w-11" : "h-14 w-14";
  const shouldAnimate = inView && !reducedMotion;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`group/coin relative shrink-0 select-none ${dim} ${className}`}
      style={{ perspective: "600px" }}
    >
      <div className="pointer-events-none absolute -bottom-1 left-1/2 h-2.5 w-4/5 -translate-x-1/2 rounded-full bg-amber-700/25 blur-sm" />

      <div
        className="relative h-full w-full transition-transform duration-300 ease-out group-hover/coin:[transform:rotateY(18deg)_rotateX(10deg)_scale(1.05)]"
        style={{ transformStyle: "preserve-3d" }}
      >
        <span
          className="absolute inset-0 rounded-full bg-gradient-to-b from-amber-500 via-amber-600 to-amber-800 shadow-sm"
          style={{ transform: "translateZ(-4px) translateY(2.5px)" }}
        />

        <div
          className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-amber-200/95 shadow-[inset_0_2px_3px_rgba(255,255,255,0.88),inset_0_-3px_6px_rgba(146,64,14,0.45),0_6px_14px_rgba(180,83,9,0.28)]"
          style={{
            background:
              "radial-gradient(circle at 28% 24%, var(--chart-gold-pale) 0%, var(--chart-gold-top) 45%, var(--chart-gold-bottom) 100%)",
          }}
        >
          <svg
            viewBox="0 0 64 64"
            className="h-full w-full p-0.5"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="32" cy="32" r="26" stroke="rgba(254, 249, 195, 0.85)" strokeWidth="1.6" />
            <circle
              cx="32"
              cy="32"
              r="22"
              fill="url(#goldSproutFace)"
              stroke="rgba(146, 64, 14, 0.35)"
              strokeWidth="1.2"
            />
            <path d="M32 45V26" stroke="var(--chart-gold-side)" strokeWidth="2.8" strokeLinecap="round" />
            <path
              d="M32 34C24.5 34 20 29 20 21.5C27.5 21.5 32 26 32 34Z"
              fill="var(--chart-gold-cap-hi)"
              stroke="var(--chart-gold-side)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M32 30C39.5 30 44 25 44 17.5C36.5 17.5 32 22 32 30Z"
              fill="var(--chart-gold-pale)"
              stroke="var(--chart-gold-side)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M32 22C29.5 18 29.8 14.2 32 11.8C34.2 14.2 34.5 18 32 22Z"
              fill="var(--chart-gold-cap-hi)"
              stroke="var(--chart-gold-side)"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="goldSproutFace" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
                <stop stopColor="var(--chart-gold-pale)" />
                <stop offset="0.5" stopColor="var(--chart-gold-top)" />
                <stop offset="1" stopColor="var(--color-kodrati-gold-mid)" />
              </linearGradient>
            </defs>
          </svg>

          {shouldAnimate && (
            <span className="coin-glint-sweep pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent" />
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 3D Metallic Silver Winged Shield Emblem for Membership Tier Widget.
 */
export function SilverShield3D({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex h-11 w-11 shrink-0 items-center justify-center select-none ${className}`}
    >
      <svg viewBox="0 0 56 56" className="h-full w-full drop-shadow-[0_3px_6px_rgba(15,23,42,0.16)]" fill="none">
        <path
          d="M11 21C7.5 23.5 7 29 10.5 33.5C12.5 36 16 37.5 18.5 38L16 20.5L11 21Z"
          fill="url(#silverWingL)"
        />
        <path
          d="M45 21C48.5 23.5 49 29 45.5 33.5C43.5 36 40 37.5 37.5 38L40 20.5L45 21Z"
          fill="url(#silverWingR)"
        />
        <path
          d="M28 6L43 12.2V26.8C43 36.6 36.4 44.8 28 48.5C19.6 44.8 13 36.6 13 26.8V12.2L28 6Z"
          fill="url(#silverOuter)"
          stroke="var(--chart-axis)"
          strokeWidth="1.4"
        />
        <path
          d="M28 10.5L39 15.1V26.5C39 34.1 34 40.5 28 43.5C22 40.5 17 34.1 17 26.5V15.1L28 10.5Z"
          fill="url(#silverInner)"
        />
        <path
          d="M28 35V22M28 28.5C24.2 28.5 22 26 22 22.5C25.8 22.5 28 24.8 28 28.5ZM28 26.5C31.8 26.5 34 24 34 20.5C30.2 20.5 28 22.8 28 26.5Z"
          stroke="var(--chart-tick)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient id="silverOuter" x1="13" y1="6" x2="43" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--chart-dot-stroke)" />
            <stop offset="0.48" stopColor="var(--chart-axis)" />
            <stop offset="1" stopColor="var(--chart-tick-muted)" />
          </linearGradient>
          <linearGradient id="silverInner" x1="17" y1="11" x2="39" y2="43" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--chart-dot-stroke)" />
            <stop offset="0.52" stopColor="var(--chart-grid)" />
            <stop offset="1" stopColor="var(--chart-connector)" />
          </linearGradient>
          <linearGradient id="silverWingL" x1="8" y1="20" x2="18" y2="38" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--chart-grid)" />
            <stop offset="1" stopColor="var(--chart-connector)" />
          </linearGradient>
          <linearGradient id="silverWingR" x1="48" y1="20" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--chart-grid)" />
            <stop offset="1" stopColor="var(--chart-connector)" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
