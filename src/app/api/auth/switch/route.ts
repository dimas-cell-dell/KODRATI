import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  canAccessPortal,
  getAllowedPortals,
  getSessionUser,
  PortalId,
  recordAuditLog,
  setSessionCookie,
} from "@/lib/auth";

const switchSchema = z.object({
  email: z.string().email().optional(),
  portal: z.enum(["anggota", "admin", "spi", "logistik"]).optional(),
});

const DEMO_ACCOUNTS = [
  {
    email: "oza.hotama@kodrati.id",
    label: "Oza Hotama",
    roleBadge: "Anggota • Cabang Jakarta Selatan",
    defaultPortal: "anggota" as PortalId,
  },
  {
    email: "kota.jaksel@kodrati.id",
    label: "Rina Wulandari",
    roleBadge: "Pengelola Kota (Jakarta Selatan)",
    defaultPortal: "admin" as PortalId,
  },
  {
    email: "provinsi.dki@kodrati.id",
    label: "Hendra Kusuma",
    roleBadge: "Pengelola Provinsi (DKI Jakarta)",
    defaultPortal: "admin" as PortalId,
  },
  {
    email: "engeline.kawilarang@kodrati.id",
    label: "Engeline Kawilarang",
    roleBadge: "Pengelola Nasional & Ketua Pusat",
    defaultPortal: "admin" as PortalId,
  },
  {
    email: "suparmaji.spi@kodrati.id",
    label: "S. Suparmaji",
    roleBadge: "Pengawas & SPI Independen",
    defaultPortal: "spi" as PortalId,
  },
  {
    email: "logistik.nusantara@kodrati.id",
    label: "Budi Santoso",
    roleBadge: "Mitra Logistik (Kelompok C)",
    defaultPortal: "logistik" as PortalId,
  },
];

export async function GET() {
  const session = await getSessionUser();
  return NextResponse.json({
    session: session
      ? {
          userId: session.user.id,
          email: session.user.email,
          fullName: session.user.fullName,
          roleCodes: session.roleCodes,
          activePortal: session.activePortal,
          allowedPortals: session.allowedPortals,
        }
      : null,
    demoAccounts: DEMO_ACCOUNTS,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = switchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Format permintaan perpindahan akun/portal tidak valid." },
        { status: 400 }
      );
    }

    const current = await getSessionUser();
    let targetUser = current?.user ?? null;

    if (parsed.data.email) {
      targetUser = await prisma.user.findUnique({
        where: { email: parsed.data.email },
        include: { memberProfile: { include: { regionalUnit: true } }, roles: { include: { regionalUnit: true } } },
      });
    }

    if (!targetUser) {
      return NextResponse.json({ error: "Akun pengguna tidak ditemukan." }, { status: 404 });
    }

    const roleCodes = targetUser.roles.map((r) => r.role);
    const allowedPortals = getAllowedPortals(roleCodes);
    const requestedPortal = parsed.data.portal ?? allowedPortals[0] ?? "anggota";

    if (!canAccessPortal(roleCodes, requestedPortal)) {
      return NextResponse.json(
        {
          error: `Akses ditolak: Akun ${targetUser.fullName} tidak memiliki hak akses ke Portal ${requestedPortal.toUpperCase()}.`,
        },
        { status: 403 }
      );
    }

    await setSessionCookie({ userId: targetUser.id, activePortal: requestedPortal });

    await recordAuditLog({
      actorId: targetUser.id,
      actorName: targetUser.fullName,
      actorRole: roleCodes[0] ?? "ANGGOTA",
      action: "SWITCH_SESSION_PORTAL",
      entityType: "Session",
      entityId: targetUser.id,
      after: { email: targetUser.email, activePortal: requestedPortal },
    });

    return NextResponse.json({
      ok: true,
      user: {
        id: targetUser.id,
        fullName: targetUser.fullName,
        email: targetUser.email,
        roleCodes,
        activePortal: requestedPortal,
        allowedPortals,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengganti sesi." },
      { status: 500 }
    );
  }
}
