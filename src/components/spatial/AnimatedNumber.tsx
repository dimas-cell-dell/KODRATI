"use client";

import React, { useEffect, useRef, useState } from "react";
import { formatNumber, formatPoints, formatRupiah } from "@/lib/format";
import { useSpatialCapabilities } from "./useSpatialCapabilities";

interface AnimatedNumberProps {
  value: number;
  format?: "rupiah" | "points" | "number" | "percent";
  showSign?: boolean;
  decimals?: number;
  durationMs?: number;
  className?: string;
}

export function AnimatedNumber({
  value,
  format = "number",
  showSign = false,
  decimals = 0,
  durationMs = 520,
  className = "",
}: AnimatedNumberProps) {
  const { reducedMotion } = useSpatialCapabilities();
  const [display, setDisplay] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    if (reducedMotion || prevValueRef.current === value) {
      setDisplay(value);
      prevValueRef.current = value;
      return;
    }

    const from = prevValueRef.current;
    const to = value;
    prevValueRef.current = value;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Natural exponential ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + (to - from) * eased;
      setDisplay(decimals > 0 ? Number(next.toFixed(decimals)) : Math.round(next));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(to);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, durationMs, decimals, reducedMotion]);

  const formatted = (() => {
    if (format === "rupiah") {
      return formatRupiah(display, { showSign });
    }
    if (format === "points") {
      return formatPoints(display, showSign);
    }
    if (format === "percent") {
      const sign = showSign && display > 0 ? "+" : "";
      return `${sign}${display.toFixed(decimals)}%`;
    }
    const sign = showSign && display > 0 ? "+" : "";
    return `${sign}${formatNumber(display)}`;
  })();

  return <span className={`tabular-nums ${className}`}>{formatted}</span>;
}
