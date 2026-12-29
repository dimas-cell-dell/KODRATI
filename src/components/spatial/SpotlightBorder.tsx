"use client";

import React, { useRef } from "react";
import { useSpatialCapabilities } from "./useSpatialCapabilities";

interface SpotlightBorderProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}

/**
 * Wraps a grid of `.spotlight-card` children and updates per-card `--spot-x`, `--spot-y`,
 * and `--spot-opacity` CSS custom properties inside requestAnimationFrame with zero React re-renders.
 */
export function SpotlightBorder({
  children,
  className = "",
  spotlightColor = "rgba(37, 99, 235, 0.55)",
}: SpotlightBorderProps) {
  const { tiltEnabled } = useSpatialCapabilities();
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!tiltEnabled || !containerRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const root = containerRef.current;
      if (!root) return;
      const cards = root.querySelectorAll<HTMLElement>(".spotlight-card");
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", `${clientX - rect.left}px`);
        card.style.setProperty("--spot-y", `${clientY - rect.top}px`);
        card.style.setProperty("--spot-opacity", "1");
        card.style.setProperty("--spot-color", spotlightColor);
      });
    });
  }

  function handlePointerLeave() {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const root = containerRef.current;
    if (!root) return;
    const cards = root.querySelectorAll<HTMLElement>(".spotlight-card");
    cards.forEach((card) => {
      card.style.setProperty("--spot-opacity", "0");
    });
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
    >
      {children}
    </div>
  );
}
