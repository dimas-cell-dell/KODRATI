import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canExecuteAdminMutation, getSessionUser, recordAuditLog } from "@/lib/auth";
import { getNextServiceOrderStatus } from "@/lib/domain";

const advanceServiceOrderSchema = z.object({
  serviceOrderId: z.string().min(1),
  note: z.string().trim().max(300).optional(),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  if (!canExecuteAdminMutation(session.roleCodes)) {
    return NextResponse.json(
      { error: "Akses ditolak: Hanya Pengelola Wilayah / Pengurus yang dapat memajukan status pesanan jasa." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = advanceServiceOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "ID pesanan jasa tidak valid." }, { status: 400 });
    }

    const existing = await prisma.serviceOrder.findUnique({
      where: { id: parsed.data.serviceOrderId },
      include: { service: { select: { title: true } } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Pesanan jasa tidak ditemukan." }, { status: 404 });
    }

    const nextStatus = getNextServiceOrderStatus(existing.status);
    if (!nextStatus) {
      return NextResponse.json(
        { error: "Pesanan jasa ini sudah mencapai tahap akhir (Bagi Hasil)." },
        { status: 400 }
      );
    }

    const updated = await prisma.serviceOrder.update({
      where: { id: existing.id },
      data: {
        status: nextStatus,
        notes: parsed.data.note ? `${existing.notes ? `${existing.notes} | ` : ""}${parsed.data.note}` : existing.notes,
      },
    });

    await prisma.notification.create({
      data: {
        userId: existing.buyerId,
        title: `Update Pesanan Jasa ${existing.orderCode}: ${nextStatus.replaceAll("_", " ")}`,
        body: `Status layanan ${existing.service.title} telah diperbarui oleh ${session.user.fullName}.`,
        category: "JASA",
        link: "/jasa",
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "PENGELOLA_KOTA",
      action: `ADVANCE_SERVICE_ORDER_${nextStatus}`,
      entityType: "ServiceOrder",
      entityId: existing.id,
      before: { status: existing.status },
      after: { status: updated.status, orderCode: existing.orderCode },
    });

    return NextResponse.json({ ok: true, serviceOrder: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memajukan status pesanan jasa." },
      { status: 500 }
    );
  }
}
