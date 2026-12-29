import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";

const createSavingsSchema = z.object({
  name: z.string().min(3, "Nama pos tabungan minimal 3 karakter").max(60),
  targetAmount: z.number().min(100000, "Target minimal Rp 100.000").max(500_000_000),
  autoDebitDay: z.number().int().min(1).max(28).optional(),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createSavingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Input tidak valid." },
        { status: 400 }
      );
    }

    const account = await prisma.savingsAccount.create({
      data: {
        userId: session.user.id,
        accountType: "TABUNGAN_KUSTOM",
        capitalBucket: "ALOKASI_SUKARELA_ANGGOTA",
        name: parsed.data.name.trim(),
        balance: 0,
        targetAmount: Math.round(parsed.data.targetAmount),
        autoDebitDay: parsed.data.autoDebitDay ?? null,
        status: "AKTIF",
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: "OPEN_SAVINGS_GOAL",
      entityType: "SavingsAccount",
      entityId: account.id,
      after: { name: account.name, targetAmount: account.targetAmount },
    });

    return NextResponse.json({ ok: true, account });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membuka pos tabungan baru." },
      { status: 500 }
    );
  }
}
