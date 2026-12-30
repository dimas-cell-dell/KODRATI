import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";
import { ProductCurationStatus, validateProductPromotion } from "@/lib/domain";

const curateSchema = z.object({
  productId: z.string().min(1),
  action: z.enum(["APPROVE_KOTA", "RETURN_FOR_REVISION", "PROMOTE_PROVINSI", "PROMOTE_NASIONAL"]),
  feedback: z.string().max(400).optional(),
});

const ACTION_TO_STATUS: Record<z.infer<typeof curateSchema>["action"], ProductCurationStatus> = {
  APPROVE_KOTA: "LOLOS_KOTA",
  RETURN_FOR_REVISION: "PERLU_PERBAIKAN",
  PROMOTE_PROVINSI: "TAMPIL_PROVINSI",
  PROMOTE_NASIONAL: "TAMPIL_NASIONAL",
};

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = curateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data kurasi produk tidak valid." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
    if (!product) {
      return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
    }

    const targetStatus = ACTION_TO_STATUS[parsed.data.action];
    const check = validateProductPromotion({
      currentStatus: product.curationStatus,
      targetStatus,
      actorRoles: session.roleCodes,
      feedback: parsed.data.feedback,
    });

    if (!check.allowed || !check.nextStoreTier) {
      return NextResponse.json({ error: check.reason }, { status: 403 });
    }

    const cleanFeedback = parsed.data.feedback?.trim() || null;
    const nextQcStatus =
      targetStatus === "PERLU_PERBAIKAN"
        ? "PERLU_REVISI"
        : "LOLOS_QC";

    const updated = await prisma.product.update({
      where: { id: product.id },
      data: {
        curationStatus: targetStatus,
        storeTier: check.nextStoreTier,
        qcStatus: nextQcStatus,
        curationFeedback: targetStatus === "PERLU_PERBAIKAN" ? cleanFeedback : null,
      },
    });

    await prisma.notification.create({
      data: {
        userId: product.producerId,
        title:
          targetStatus === "PERLU_PERBAIKAN"
            ? `Catatan Perbaikan Kurasi: ${product.name}`
            : `Produk Naik Tingkat: ${product.name} → Toko ${check.nextStoreTier}`,
        body:
          targetStatus === "PERLU_PERBAIKAN"
            ? `Produk Anda dikembalikan dengan catatan perbaikan oleh ${session.user.fullName}: ${cleanFeedback}`
            : `Selamat! Produk ${product.name} telah disetujui tampil di Toko ${check.nextStoreTier} oleh ${session.user.fullName}.`,
        category: "MARKETPLACE",
        link: "/marketplace?tab=titip",
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "PENGELOLA_KOTA",
      action: `CURATE_PRODUCT_${parsed.data.action}`,
      entityType: "Product",
      entityId: product.id,
      before: {
        storeTier: product.storeTier,
        curationStatus: product.curationStatus,
        qcStatus: product.qcStatus,
      },
      after: {
        storeTier: updated.storeTier,
        curationStatus: updated.curationStatus,
        qcStatus: updated.qcStatus,
        curationFeedback: updated.curationFeedback,
      },
    });

    return NextResponse.json({ ok: true, product: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memproses kurasi produk." },
      { status: 500 }
    );
  }
}
