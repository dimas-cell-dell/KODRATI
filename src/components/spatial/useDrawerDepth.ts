"use client";

import { useEffect } from "react";

let openDrawerCount = 0;

/**
 * Adds `kodrati-drawer-open` to document.body while a drawer is mounted/open,
 * enabling smooth perspective depth scaling on the background workspace.
 */
export function useDrawerDepth(isOpen: boolean) {
  useEffect(() => {
    if (!isOpen) return;
    openDrawerCount += 1;
    document.body.classList.add("kodrati-drawer-open");
    return () => {
      openDrawerCount = Math.max(0, openDrawerCount - 1);
      if (openDrawerCount === 0) {
        document.body.classList.remove("kodrati-drawer-open");
      }
    };
  }, [isOpen]);
}
