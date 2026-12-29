import React from "react";

interface BrandLogoProps {
  variant?: "full" | "sidebar" | "ekta" | "compact";
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Official KODRATI Brand Logo (Koperasi Digital Rakyat Indonesia).
 * Uses the authentic high-resolution official logo asset (Red-White R + White Tiger Head
 * + digital pixels) rather than an AI-drawn SVG approximation.
 */
export function BrandLogo({
  variant = "full",
  size = "md",
  className = "",
}: BrandLogoProps) {
  if (variant === "sidebar") {
    return (
      <div className={`inline-flex items-center justify-center select-none ${className}`}>
        <img
          src="/images/logo-kodrati.png"
          alt="Logo Resmi Koperasi Digital Rakyat Indonesia (KODRATI)"
          className="h-[64px] w-auto object-contain"
        />
      </div>
    );
  }

  if (variant === "ekta") {
    return (
      <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-[0_4px_12px_rgba(0,0,0,0.28)] ring-1 ring-white/90">
          <img
            src="/images/logo-kodrati-mark.png"
            alt="Emblem Resmi KODRATI"
            className="h-full w-full object-contain"
          />
        </span>
        <div className="flex flex-col leading-none">
          <span className="text-[13px] font-extrabold tracking-wide text-white">
            KOPERASI
          </span>
          <span className="mt-0.5 text-[14px] font-extrabold tracking-wide text-white">
            KODRATI
          </span>
        </div>
      </div>
    );
  }

  if (variant === "compact") {
    const heightClass = size === "sm" ? "h-9" : size === "lg" ? "h-12" : "h-10";
    return (
      <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
        <img
          src="/images/logo-kodrati.png"
          alt="Logo Resmi KODRATI"
          className={`${heightClass} w-auto object-contain`}
        />
      </div>
    );
  }

  const heightClass = size === "sm" ? "h-11" : size === "lg" ? "h-16" : "h-14";
  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/images/logo-kodrati.png"
        alt="Logo Resmi Koperasi Digital Rakyat Indonesia (KODRATI)"
        className={`${heightClass} w-auto object-contain`}
      />
    </div>
  );
}
