import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";
import { computeTierProgress } from "@/lib/domain";

const registerSchema = z.object({
  eventId: z.string().min(1),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "ID program tidak valid." }, { status: 400 });
    }

    const event = await prisma.programEvent.findUnique({ where: { id: parsed.data.eventId } });
    if (!event) {
      return NextResponse.json({ error: "Program tidak ditemukan." }, { status: 404 });
    }
    if (event.registeredCount >= event.quota) {
      return NextResponse.json({ error: "Kuota peserta untuk program ini telah penuh." }, { status: 400 });
    }

    const existing = await prisma.eventRegistration.findUnique({
      where: { eventId_userId: { eventId: event.id, userId: session.user.id } },
    });
    if (existing) {
      return NextResponse.json({ ok: true, alreadyRegistered: true, registration: existing });
    }

    const ticketCode = `TKT-KDR-${randomUUID().slice(0, 6).toUpperCase()}`;
    const reg = await prisma.$transaction(async (tx) => {
      const created = await tx.eventRegistration.create({
        data: {
          eventId: event.id,
          userId: session.user.id,
          ticketCode,
        },
      });
      await tx.programEvent.update({
        where: { id: event.id },
        data: { registeredCount: { increment: 1 } },
      });

      if (session.user.memberProfile && event.pointsReward > 0) {
        const nextPoints = session.user.memberProfile.pointsBalance + event.pointsReward;
        const tier = computeTierProgress(nextPoints);
        await tx.memberProfile.update({
          where: { userId: session.user.id },
          data: { pointsBalance: nextPoints, tierLevel: tier.currentTier },
        });
      }

      return created;
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: "REGISTER_PROGRAM_EVENT",
      entityType: "ProgramEvent",
      entityId: event.id,
      after: { ticketCode, title: event.title },
    });

    return NextResponse.json({ ok: true, registration: reg, pointsAwarded: event.pointsReward });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Pendaftaran gagal diproses." },
      { status: 500 }
    );
  }
}
