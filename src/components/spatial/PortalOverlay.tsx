"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface PortalOverlayProps {
  children: React.ReactNode;
}

/**
 * Renders modals and drawers directly into document.body so they never get trapped
 * inside ancestor z-index, overflow-hidden, or CSS transform stacking contexts.
 */
export function PortalOverlay({ children }: PortalOverlayProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(children, document.body);
}
