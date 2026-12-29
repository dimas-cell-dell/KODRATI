export function formatRupiah(amount: number, opts?: { showSign?: boolean }): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const formatted = new Intl.NumberFormat("id-ID").format(abs);
  if (opts?.showSign) {
    if (rounded > 0) return `+ Rp ${formatted}`;
    if (rounded < 0) return `- Rp ${formatted}`;
  }
  return rounded < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(Math.round(value));
}

export function formatPoints(points: number, showSign = false): string {
  const formatted = formatNumber(Math.abs(points));
  if (showSign && points > 0) return `+ ${formatted} Poin`;
  if (showSign && points < 0) return `- ${formatted} Poin`;
  return `${formatted} Poin`;
}

export function formatDateID(date: Date | string, includeTime = false): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "-";
  const datePart = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: includeTime ? "short" : "long",
    year: "numeric",
  }).format(d);
  if (!includeTime) return datePart;
  const timePart = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(d)
    .replace(".", ":");
  return `${datePart}, ${timePart}`;
}

export function parseForgivingRupiah(raw: string): number {
  const cleaned = raw.replace(/[^0-9]/g, "");
  if (!cleaned) return 0;
  const parsed = Number.parseInt(cleaned, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function maskIdentifier(value: string, visibleEnd = 4): string {
  const trimmed = value.replace(/\s+/g, "");
  if (trimmed.length <= visibleEnd) return trimmed;
  return `${"•".repeat(trimmed.length - visibleEnd)}${trimmed.slice(-visibleEnd)}`;
}
