"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { useSpatialCapabilities } from "./useSpatialCapabilities";

interface SpatialCard3DProps {
  children: React.ReactNode;
  className?: string;
  surfaceClassName?: string;
  maxTilt?: number;
  perspective?: number;
  glare?: boolean;
  glareColor?: string;
  layoutId?: string;
  layout?: boolean | "position" | "size" | "preserve-aspect";
}

export function SpatialCard3D({
  children,
  className = "",
  surfaceClassName = "",
  maxTilt = 5,
  perspective = 1000,
  glare = true,
  glareColor = "rgba(255, 255, 255, 0.24)",
  layoutId,
  layout,
}: SpatialCard3DProps) {
  const { tiltEnabled, reducedMotion } = useSpatialCapabilities();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  // Zero-rerender motion values for 60fps pointer tracking
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawGlareX = useMotionValue(50);
  const rawGlareY = useMotionValue(50);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24, mass: 0.6 });
  const glareBg = useMotionTemplate`radial-gradient(280px circle at ${rawGlareX}% ${rawGlareY}%, ${glareColor}, transparent 72%)`;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!tiltEnabled || !wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rx = (0.5 - py) * (maxTilt * 2);
    const ry = (px - 0.5) * (maxTilt * 2);

    rawRotateX.set(rx);
    rawRotateY.set(ry);
    rawGlareX.set(px * 100);
    rawGlareY.set(py * 100);
  }

  function handlePointerEnter() {
    if (!tiltEnabled) return;
    setActive(true);
  }

  function handlePointerLeave() {
    setActive(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
  }

  return (
    <motion.div
      ref={wrapperRef}
      layoutId={layoutId}
      layout={reducedMotion ? false : layout}
      transition={{ type: "spring", stiffness: 320, damping: 32 }}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={{ perspective }}
      className={`spatial-hitbox ${className}`}
    >
      {/* Inner moving surface keeps outer hitbox stationary to prevent edge flicker */}
      <motion.div
        style={
          tiltEnabled
            ? {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
                willChange: active ? "transform" : "auto",
              }
            : undefined
        }
        className={`card-3d-surface relative h-full w-full transition-shadow duration-200 ${surfaceClassName}`}
      >
        {children}
        {glare && tiltEnabled && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg }}
            className={`pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-200 ${
              active ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </motion.div>
    </motion.div>
  );
}
