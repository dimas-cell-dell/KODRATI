import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canExecuteSpiMutation, getSessionUser, recordAuditLog } from "@/lib/auth";

const createFindingSchema = z.object({
  title: z.string().min(6, "Judul temuan minimal 6 karakter").max(160),
  directorate: z.string().min(3),
  severity: z.enum(["MINOR", "MAYOR", "KRITIKAL"]),
  description: z.string().min(10, "Deskripsi temuan minimal 10 karakter").max(500),
  capaPlan: z.string().min(10, "Rencana tindak lanjut (CAPA) minimal 10 karakter").max(500),
});

const patchFindingSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["TERBUKA", "PROSES_CAPA", "SELESAI"]),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session || !canExecuteSpiMutation(session.roleCodes)) {
    return NextResponse.json(
      { error: "Akses ditolak: Hanya Pengawas Independen atau SPI yang dapat mencatat temuan audit." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createFindingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data temuan audit tidak valid." },
        { status: 400 }
      );
    }

    const code = `SPI-2026-${randomUUID().slice(0, 4).toUpperCase()}`;
    const finding = await prisma.auditFinding.create({
      data: {
        code,
        title: parsed.data.title.trim(),
        directorate: parsed.data.directorate,
        severity: parsed.data.severity,
        description: parsed.data.description.trim(),
        capaPlan: parsed.data.capaPlan.trim(),
        status: "TERBUKA",
        reportedTo: `Pengawas Independen (${session.user.fullName})`,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: "SPI",
      action: "CREATE_SPI_AUDIT_FINDING",
      entityType: "AuditFinding",
      entityId: finding.id,
      after: { code, severity: finding.severity, directorate: finding.directorate },
    });

    return NextResponse.json({ ok: true, finding });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mencatat temuan audit." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const session = await getSessionUser();
  if (!session || !canExecuteSpiMutation(session.roleCodes)) {
    return NextResponse.json({ error: "Akses ditolak: Khusus Pengawas & SPI." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = patchFindingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Status CAPA tidak valid." }, { status: 400 });
    }

    const prev = await prisma.auditFinding.findUnique({ where: { id: parsed.data.id } });
    if (!prev) return NextResponse.json({ error: "Temuan tidak ditemukan." }, { status: 404 });

    const updated = await prisma.auditFinding.update({
      where: { id: prev.id },
      data: { status: parsed.data.status },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: "SPI",
      action: "UPDATE_SPI_CAPA_STATUS",
      entityType: "AuditFinding",
      entityId: prev.id,
      before: { status: prev.status },
      after: { status: updated.status },
    });

    return NextResponse.json({ ok: true, finding: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui CAPA." },
      { status: 500 }
    );
  }
}
