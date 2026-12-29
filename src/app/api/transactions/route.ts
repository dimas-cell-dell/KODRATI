import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { executeMemberTransaction } from "@/lib/ledger";

const txSchema = z.object({
  idempotencyKey: z.string().min(6),
  accountId: z.string().min(1),
  txType: z.enum([
    "SIMPANAN_POKOK",
    "SIMPANAN_WAJIB",
    "TABUNGAN_SETOR",
    "TABUNGAN_TARIK",
    "BAYAR",
    "TRANSFER",
  ]),
  amount: z.number().positive().max(1_000_000_000),
  paymentChannel: z.enum(["VA_BCA", "VA_MANDIRI", "VA_BRI", "QRIS", "INTERNAL_POS", "BANK_TRANSFER"]),
  targetAccountId: z.string().optional(),
  note: z.string().max(200).optional(),
});

export async function GET(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  const url = new URL(req.url);
  const type = url.searchParams.get("type");
  const q = url.searchParams.get("q")?.trim();

  const transactions = await prisma.savingsTransaction.findMany({
    where: {
      userId: session.user.id,
      ...(type && type !== "ALL" ? { txType: type } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { description: { contains: q } },
              { referenceCode: { contains: q } },
            ],
          }
        : {}),
    },
    include: { account: { select: { name: true, accountType: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ transactions });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = txSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data transaksi tidak lengkap atau nominal tidak valid.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { idempotencyKey, accountId, txType, amount, paymentChannel, targetAccountId, note } =
      parsed.data;

    const isCredit =
      txType === "SIMPANAN_POKOK" || txType === "SIMPANAN_WAJIB" || txType === "TABUNGAN_SETOR";
    const titleMap: Record<typeof txType, string> = {
      SIMPANAN_POKOK: "Setoran Simpanan Pokok (Sekali Bayar)",
      SIMPANAN_WAJIB: "Setoran Simpanan Wajib Bulanan",
      TABUNGAN_SETOR: "Setoran Pos Tabungan Anggota",
      TABUNGAN_TARIK: "Penarikan Simpanan Sukarela",
      BAYAR: "Pembayaran Tagihan / QRIS Koperasi",
      TRANSFER: "Transfer Antar-Pos Tabungan",
    };

    const pointsAwarded =
      txType === "SIMPANAN_POKOK"
        ? 100
        : txType === "SIMPANAN_WAJIB"
          ? 50
          : txType === "TABUNGAN_SETOR"
            ? Math.min(100, Math.floor(amount / 10000))
            : 0;

    const result = await executeMemberTransaction({
      idempotencyKey,
      userId: session.user.id,
      accountId,
      txType,
      direction: isCredit ? "CREDIT" : "DEBIT",
      amount,
      paymentChannel,
      targetAccountId,
      title: note?.trim() ? `${titleMap[txType]} — ${note.trim()}` : titleMap[txType],
      description:
        note?.trim() ||
        `Diproses melalui kanal ${paymentChannel.replace("_", " ")} (Payment Gateway Berizin / Pencatatan Rekening Koperasi).`,
      pointsAwarded,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
    });

    return NextResponse.json({
      ok: true,
      deduplicated: result.deduplicated,
      transaction: result.transaction,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Transaksi gagal diproses." },
      { status: 400 }
    );
  }
}
