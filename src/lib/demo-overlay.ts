import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";

const OVERLAY_COOKIE = "kodrati_demo_overlay";
const SECRET = process.env.SESSION_SECRET || "kodrati-dev-secret-key-2026-change-in-production";

export interface OverlayOrderItem {
  id: string;
  code: string;
  kind: "TOKO" | "JASA";
  title: string;
  compactMeta: string;
  subtotal: number;
  amount: number;
  statusLabel: string;
  storeTier: string;
  createdAt: string;
}

export interface DemoOverlayPayload {
  userId: string;
  orders: OverlayOrderItem[];
}

function sign(data: string): string {
  return createHmac("sha256", SECRET).update(data).digest("base64url");
}

function encodeOverlay(payload: DemoOverlayPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

function decodeOverlay(token: string): DemoOverlayPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = sign(encoded);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as DemoOverlayPayload;
    if (!parsed.userId || !Array.isArray(parsed.orders)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getDemoOverlay(userId: string): Promise<DemoOverlayPayload> {
  try {
    const store = await cookies();
    const raw = store.get(OVERLAY_COOKIE)?.value;
    if (!raw) return { userId, orders: [] };
    const decoded = decodeOverlay(raw);
    if (!decoded || decoded.userId !== userId) return { userId, orders: [] };
    return decoded;
  } catch {
    return { userId, orders: [] };
  }
}

export async function appendOverlayOrder(userId: string, order: OverlayOrderItem) {
  try {
    const current = await getDemoOverlay(userId);
    const deduped = [order, ...current.orders.filter((o) => o.code !== order.code)].slice(0, 8);
    const store = await cookies();
    store.set(OVERLAY_COOKIE, encodeOverlay({ userId, orders: deduped }), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
  } catch {
    // Ignore if headers are immutable
  }
}
