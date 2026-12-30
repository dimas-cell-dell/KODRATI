import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canExecuteAdminMutation, getSessionUser, recordAuditLog } from "@/lib/auth";
import { isValidEvidencePhotoUrl } from "@/lib/domain";

const submitClaimSchema = z.object({
  mode: z.literal("SUBMIT").default("SUBMIT"),
  claimType: z.enum(["BENCANA_ALAM", "SAKIT_BERAT", "PHK_MASSAL", "KAHAR_LAIN"]),
  documentType: z.string().trim().min(4, "Jenis dokumen bukti tertulis wajib diisi").max(120),
  documentRef: z.string().trim().min(4, "Nomor surat/dokumen wajib diisi minimal 4 karakter").max(80),
  documentPhotoUrl: z.string().optional().nullable(),
  description: z.string().trim().min(12, "Kronologi keadaan kahar minimal 12 karakter").max(500),
  proposedRelief: z
    .enum(["JADWAL_ULANG", "PENUNDAAN_PULIH", "CICILAN_RINGAN", "KEPUTUSAN_PENGURUS"])
    .default("JADWAL_ULANG"),
});

const reviewClaimSchema = z.object({
  mode: z.literal("REVIEW"),
  claimId: z.string().min(1),
  decision: z.enum(["DISETUJUI", "DITOLAK"]),
  reviewNotes: z.string().trim().min(8, "Catatan keputusan wajib diisi minimal 8 karakter").max(400),
});

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  const isPrivileged =
    canExecuteAdminMutation(session.roleCodes) ||
    session.roleCodes.some((r) => ["PENGAWAS", "SPI"].includes(r));

  const claims = await prisma.forceMajeureClaim.findMany({
    where: isPrivileged ? {} : { userId: session.user.id },
    include: {
      user: { select: { fullName: true, memberProfile: { select: { memberNumber: true } } } },
      reviewedBy: { select: { fullName: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ claims });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  try {
    const body = await req.json();

    if (body?.mode === "REVIEW") {
      if (!canExecuteAdminMutation(session.roleCodes)) {
        return NextResponse.json(
          { error: "Akses ditolak: Hanya Pengelola Wilayah atau Pengurus yang dapat memutuskan keringanan force majeure." },
          { status: 403 }
        );
      }

      const parsed = reviewClaimSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Data review force majeure tidak valid." },
          { status: 400 }
        );
      }

      const claim = await prisma.forceMajeureClaim.findUnique({
        where: { id: parsed.data.claimId },
      });
      if (!claim) {
        return NextResponse.json({ error: "Pengajuan force majeure tidak ditemukan." }, { status: 404 });
      }

      const updated = await prisma.$transaction(async (tx) => {
        const u = await tx.forceMajeureClaim.update({
          where: { id: claim.id },
          data: {
            status: parsed.data.decision,
            reviewedById: session.user.id,
            reviewNotes: parsed.data.reviewNotes,
          },
        });

        if (parsed.data.decision === "DISETUJUI") {
          await tx.memberProfile.update({
            where: { userId: claim.userId },
            data: {
              forceMajeureActive: true,
              status: "ACTIVE",
            },
          });
        }

        await tx.notification.create({
          data: {
            userId: claim.userId,
            title:
              parsed.data.decision === "DISETUJUI"
                ? "Keringanan Force Majeure Disetujui"
                : "Keputusan Pengajuan Force Majeure",
            body: `Pengajuan ${claim.documentRef} diputuskan ${parsed.data.decision}: ${parsed.data.reviewNotes}`,
            category: "SIMPANAN",
            link: "/simpanan",
          },
        });

        return u;
      });

      await recordAuditLog({
        actorId: session.user.id,
        actorName: session.user.fullName,
        actorRole: session.roleCodes[0] ?? "PENGELOLA_KOTA",
        action: `REVIEW_FORCE_MAJEURE_${parsed.data.decision}`,
        entityType: "ForceMajeureClaim",
        entityId: claim.id,
        before: { status: claim.status },
        after: { status: updated.status, reviewNotes: parsed.data.reviewNotes },
      });

      return NextResponse.json({ ok: true, claim: updated });
    }

    // Member submitting force majeure written evidence
    const parsed = submitClaimSchema.safeParse({ ...body, mode: "SUBMIT" });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data bukti tertulis force majeure tidak lengkap." },
        { status: 400 }
      );
    }

    if (parsed.data.documentPhotoUrl && !isValidEvidencePhotoUrl(parsed.data.documentPhotoUrl)) {
      return NextResponse.json(
        { error: "Lampiran foto bukti force majeure harus berformat JPG, PNG, atau WEBP." },
        { status: 400 }
      );
    }

    const created = await prisma.forceMajeureClaim.create({
      data: {
        userId: session.user.id,
        claimType: parsed.data.claimType,
        documentType: parsed.data.documentType,
        documentRef: parsed.data.documentRef,
        documentPhotoUrl: parsed.data.documentPhotoUrl ?? null,
        description: parsed.data.description,
        proposedRelief: parsed.data.proposedRelief,
        status: "DIAJUKAN",
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: "SUBMIT_FORCE_MAJEURE_CLAIM",
      entityType: "ForceMajeureClaim",
      entityId: created.id,
      after: {
        claimType: created.claimType,
        documentRef: created.documentRef,
        proposedRelief: created.proposedRelief,
      },
    });

    return NextResponse.json({ ok: true, claim: created });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memproses pengajuan force majeure." },
      { status: 500 }
    );
  }
}
