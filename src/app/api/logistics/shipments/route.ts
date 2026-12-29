import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canAccessPortal, getSessionUser, recordAuditLog } from "@/lib/auth";
import { LOGISTICS_STEP_CONFIG, validateLogisticsStepTransition } from "@/lib/domain";

const shipmentUpdateSchema = z.object({
  orderId: z.string().min(1),
  shipmentStatus: z.enum(["DIJEMPUT", "DI_HUB_QC", "DALAM_PENGIRIMAN", "TERKIRIM"]),
  evidenceRef: z
    .string()
    .trim()
    .min(4, "Nomor manifest / referensi bukti wajib diisi minimal 4 karakter.")
    .max(80),
  notes: z
    .string()
    .trim()
    .min(8, "Catatan kondisi muatan & pengiriman wajib diisi minimal 8 karakter.")
    .max(400),
  evidencePhotoUrl: z.string().min(10, "Foto bukti tahapan pengiriman wajib diunggah."),
  evidencePhotoName: z.string().max(140).optional(),
  podReceiverName: z.string().trim().max(100).optional(),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });

  if (!canAccessPortal(session.roleCodes, "logistik")) {
    return NextResponse.json(
      {
        error:
          "Akses ditolak: Hanya Mitra Logistik (Kelompok C) atau Pengurus yang dapat memperbarui pengiriman.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = shipmentUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data bukti pembaruan pengiriman tidak lengkap." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({ where: { id: parsed.data.orderId } });
    if (!order) {
      return NextResponse.json({ error: "Surat Jalan / Pesanan tidak ditemukan." }, { status: 404 });
    }

    const check = validateLogisticsStepTransition({
      currentOrderStage: order.currentStage,
      currentShipmentStatus: order.shipmentStatus,
      nextShipmentStatus: parsed.data.shipmentStatus,
      evidenceRef: parsed.data.evidenceRef,
      notes: parsed.data.notes,
      evidencePhotoUrl: parsed.data.evidencePhotoUrl,
      podReceiverName: parsed.data.podReceiverName,
    });

    if (!check.allowed) {
      return NextResponse.json({ error: check.reason }, { status: 400 });
    }

    const isDelivered = parsed.data.shipmentStatus === "TERKIRIM";
    const stepCfg = LOGISTICS_STEP_CONFIG[parsed.data.shipmentStatus];
    const cleanRef = parsed.data.evidenceRef.trim();
    const cleanNotes = parsed.data.notes.trim();
    const cleanPhotoName =
      parsed.data.evidencePhotoName?.trim() || `${stepCfg.evidenceType.toLowerCase()}.jpg`;
    const podSignatureCode = isDelivered
      ? `POD-SIG-${randomUUID().slice(0, 6).toUpperCase()}`
      : null;

    const updated = await prisma.$transaction(async (tx) => {
      const nextOrderStage = isDelivered ? "INVOICE_AGING" : order.currentStage;

      const res = await tx.order.update({
        where: { id: order.id },
        data: {
          shipmentStatus: parsed.data.shipmentStatus,
          currentStage: nextOrderStage,
          ...(isDelivered
            ? {
                podReceiverName: parsed.data.podReceiverName?.trim(),
                podNotes: cleanNotes,
                podDeliveredAt: new Date(),
                podSignatureCode,
                podPhotoUrl: parsed.data.evidencePhotoUrl,
                podPhotoName: cleanPhotoName,
              }
            : {}),
        },
      });

      await tx.orderStageControl.create({
        data: {
          orderId: order.id,
          stage: isDelivered ? "INVOICE_AGING" : "SHIPMENT_POD",
          status: "COMPLETED",
          actorId: session.user.id,
          actorRole: "MITRA_LOGISTIK",
          notes: isDelivered
            ? `POD Terverifikasi (${podSignatureCode}) — Diterima oleh ${parsed.data.podReceiverName?.trim()}. ${cleanNotes}`
            : `[${stepCfg.label}] ${cleanNotes}`,
          evidenceType: stepCfg.evidenceType,
          evidenceRef: cleanRef,
          evidencePhotoUrl: parsed.data.evidencePhotoUrl,
          evidencePhotoName: cleanPhotoName,
        },
      });

      return res;
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "MITRA_LOGISTIK",
      action: isDelivered
        ? "UPLOAD_POD_TRIGGER_INVOICING"
        : `LOGISTICS_STEP_${parsed.data.shipmentStatus}`,
      entityType: "Order",
      entityId: order.id,
      before: { shipmentStatus: order.shipmentStatus, currentStage: order.currentStage },
      after: {
        shipmentStatus: updated.shipmentStatus,
        currentStage: updated.currentStage,
        evidenceType: stepCfg.evidenceType,
        evidenceRef: cleanRef,
        hasEvidencePhoto: true,
        podSignatureCode,
      },
    });

    return NextResponse.json({ ok: true, order: updated, podSignatureCode });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui status pengiriman." },
      { status: 500 }
    );
  }
}
