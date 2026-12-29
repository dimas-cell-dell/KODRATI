import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const target = body?.target === "messages" ? "messages" : "notifications";

  if (target === "messages") {
    await prisma.message.updateMany({
      where: { recipientId: session.user.id, isRead: false },
      data: { isRead: true },
    });
  } else {
    await prisma.notification.updateMany({
      where: { userId: session.user.id, isRead: false },
      data: { isRead: true },
    });
  }

  return NextResponse.json({ ok: true });
}
