import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canExecuteAdminMutation, getSessionUser, recordAuditLog } from "@/lib/auth";
import { validateServicePublish } from "@/lib/domain";

const verifySchema = z.object({
  serviceId: z.string().min(1),
  decision: z.enum(["APPROVE", "REQUEST_REVISION"]),
  isPpiuVerified: z.boolean().optional(),
  note: z.string().trim().max(400).optional(),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  if (!canExecuteAdminMutation(session.roleCodes)) {
    return NextResponse.json(
      {
        error:
          "Akses ditolak: Hanya Pengelola Kota / Provinsi / Nasional pada Garis Komando Koperasi yang berwenang memverifikasi izin jasa.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Input verifikasi jasa tidak valid." },
        { status: 400 }
      );
    }

    const service = await prisma.memberService.findUnique({
      where: { id: parsed.data.serviceId },
    });
    if (!service) {
      return NextResponse.json({ error: "Layanan jasa tidak ditemukan." }, { status: 404 });
    }

    if (parsed.data.decision === "REQUEST_REVISION") {
      const cleanNote = parsed.data.note?.trim() ?? "";
      if (cleanNote.length < 8) {
        return NextResponse.json(
          { error: "Catatan perbaikan izin wajib diisi minimal 8 karakter." },
          { status: 400 }
        );
      }

      const updated = await prisma.memberService.update({
        where: { id: service.id },
        data: {
          verificationStatus: "PERLU_PERBAIKAN",
          verificationNote: cleanNote,
          isPpiuVerified: false,
          verifiedById: session.user.id,
          verifiedAt: new Date(),
        },
      });

      await recordAuditLog({
        actorId: session.user.id,
        actorName: session.user.fullName,
        actorRole: session.roleCodes[0] ?? "PENGELOLA_KOTA",
        action: "VERIFY_SERVICE_REVISION",
        entityType: "MemberService",
        entityId: service.id,
        after: { verificationStatus: updated.verificationStatus, note: cleanNote },
      });

      return NextResponse.json({ ok: true, service: updated });
    }

    // APPROVE path — strictly validate license & PPIU for Umroh
    const ppiuFlag =
      service.category === "UMROH"
        ? Boolean(parsed.data.isPpiuVerified ?? service.isPpiuVerified)
        : false;

    const validation = validateServicePublish({
      category: service.category,
      licenseType: service.licenseType,
      licenseNumber: service.licenseNumber,
      isPpiuVerified: ppiuFlag,
    });

    if (!validation.valid) {
      return NextResponse.json({ error: validation.reason }, { status: 400 });
    }

    const updated = await prisma.memberService.update({
      where: { id: service.id },
      data: {
        verificationStatus: "TERVERIFIKASI",
        isPpiuVerified: ppiuFlag,
        verificationNote:
          parsed.data.note?.trim() ||
          (service.category === "UMROH"
            ? "Izin mitra PPIU Kemenag RI terverifikasi."
            : "Izin usaha jasa diperiksa & disetujui tayang di katalog."),
        verifiedById: session.user.id,
        verifiedAt: new Date(),
      },
    });

    await prisma.notification.create({
      data: {
        userId: service.providerId,
        title: `Izin Jasa Terverifikasi: ${service.title}`,
        body: `Layanan jasa Anda (${service.code}) kini tampil di Katalog Jasa Anggota KODRATI.`,
        category: "JASA",
        link: "/jasa",
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "PENGELOLA_KOTA",
      action: "VERIFY_SERVICE_APPROVE",
      entityType: "MemberService",
      entityId: service.id,
      after: {
        verificationStatus: updated.verificationStatus,
        isPpiuVerified: updated.isPpiuVerified,
      },
    });

    return NextResponse.json({ ok: true, service: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memverifikasi jasa." },
      { status: 500 }
    );
  }
}
