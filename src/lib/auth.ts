import { cookies } from "next/headers";
import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { prisma } from "./prisma";

const SESSION_COOKIE = "kodrati_session";
const SECRET = process.env.SESSION_SECRET || "kodrati-dev-secret-key-2026-change-in-production";

export type PortalId = "anggota" | "admin" | "spi" | "logistik";

export interface SessionPayload {
  userId: string;
  activePortal: PortalId;
}

function sign(data: string): string {
  return createHmac("sha256", SECRET).update(data).digest("base64url");
}

/** Generate cryptographically random opaque QR token without any PII (UU PDP No. 27/2022). */
export function generateOpaqueQrToken(): string {
  return `KDRQ-${randomBytes(16).toString("hex")}`;
}

export function encodeSession(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = sign(encoded);
  return `${encoded}.${sig}`;
}

export function decodeSession(token: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = sign(encoded);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.userId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  let userId: string | null = null;
  let activePortal: PortalId = "anggota";

  if (raw) {
    const decoded = decodeSession(raw);
    if (decoded) {
      userId = decoded.userId;
      activePortal = decoded.activePortal;
    }
  }

  let user = userId
    ? await prisma.user.findUnique({
        where: { id: userId },
        include: {
          memberProfile: { include: { regionalUnit: true } },
          roles: { include: { regionalUnit: true } },
        },
      })
    : null;

  // Fallback to default seeded demo user Oza Hotama
  if (!user) {
    user = await prisma.user.findUnique({
      where: { email: "oza.hotama@kodrati.id" },
      include: {
        memberProfile: { include: { regionalUnit: true } },
        roles: { include: { regionalUnit: true } },
      },
    });
    activePortal = "anggota";
  }

  if (!user) return null;

  const roleCodes = user.roles.map((r) => r.role);

  return {
    user,
    roleCodes,
    activePortal,
    allowedPortals: getAllowedPortals(roleCodes),
  };
}

export function getAllowedPortals(roleCodes: string[]): PortalId[] {
  const portals = new Set<PortalId>(["anggota"]);
  if (
    roleCodes.some((r) =>
      [
        "PENGELOLA_KOTA",
        "PENGELOLA_PROVINSI",
        "PENGELOLA_NASIONAL",
        "PENGURUS_PUSAT",
        "KEPALA_DIREKTORAT",
        "PEMBINA",
      ].includes(r)
    )
  ) {
    portals.add("admin");
  }
  if (roleCodes.some((r) => ["PENGAWAS", "SPI", "PEMBINA"].includes(r))) {
    portals.add("spi");
  }
  if (roleCodes.some((r) => ["MITRA_LOGISTIK", "PENGURUS_PUSAT", "PENGELOLA_NASIONAL"].includes(r))) {
    portals.add("logistik");
  }
  return Array.from(portals);
}

export function canAccessPortal(roleCodes: string[], portal: PortalId): boolean {
  return getAllowedPortals(roleCodes).includes(portal);
}

/**
 * Only Cooperative Command Line roles may execute operational mutations.
 * Mitra Pembina (DPP/DPD/DPC), Pengawas, and SPI NEVER have operational mutation rights.
 */
export function canExecuteAdminMutation(roleCodes: string[]): boolean {
  return roleCodes.some((r) =>
    [
      "PENGELOLA_KOTA",
      "PENGELOLA_PROVINSI",
      "PENGELOLA_NASIONAL",
      "PENGURUS_PUSAT",
      "KEPALA_DIREKTORAT",
    ].includes(r)
  );
}

/** Only authorized store officers & regional managers may resolve e-KTA opaque QR tokens. */
export function canVerifyKtaQr(roleCodes: string[]): boolean {
  return canExecuteAdminMutation(roleCodes);
}

/** Determine default regional manager view level from roles. */
export function getRegionalManagerLevel(roleCodes: string[]): "kota" | "provinsi" | "nasional" {
  if (roleCodes.includes("PENGELOLA_NASIONAL") || roleCodes.includes("PENGURUS_PUSAT")) {
    return "nasional";
  }
  if (roleCodes.includes("PENGELOLA_PROVINSI")) {
    return "provinsi";
  }
  if (roleCodes.includes("PENGELOLA_KOTA")) {
    return "kota";
  }
  return "nasional";
}

/** Only independent Pengawas & SPI can issue or update SPI audit findings (not Pembina or Pengurus). */
export function canExecuteSpiMutation(roleCodes: string[]): boolean {
  return roleCodes.some((r) => ["PENGAWAS", "SPI"].includes(r));
}

export async function setSessionCookie(payload: SessionPayload) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, encodeSession(payload), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function recordAuditLog(params: {
  actorId?: string | null;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
}) {
  return prisma.auditLog.create({
    data: {
      actorId: params.actorId ?? null,
      actorName: params.actorName,
      actorRole: params.actorRole,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      beforeJson: params.before !== undefined ? JSON.stringify(params.before) : null,
      afterJson: params.after !== undefined ? JSON.stringify(params.after) : null,
    },
  });
}
