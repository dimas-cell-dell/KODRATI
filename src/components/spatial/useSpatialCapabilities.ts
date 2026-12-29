"use client";

import { useEffect, useState } from "react";

export function useSpatialCapabilities() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [canHoverFine, setCanHoverFine] = useState(false);

  useEffect(() => {
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqHover = window.matchMedia("(hover: hover) and (pointer: fine)");

    const update = () => {
      setReducedMotion(mqReduce.matches);
      setCanHoverFine(mqHover.matches);
    };

    update();
    mqReduce.addEventListener("change", update);
    mqHover.addEventListener("change", update);
    return () => {
      mqReduce.removeEventListener("change", update);
      mqHover.removeEventListener("change", update);
    };
  }, []);

  return {
    reducedMotion,
    canHoverFine,
    tiltEnabled: canHoverFine && !reducedMotion,
  };
}
