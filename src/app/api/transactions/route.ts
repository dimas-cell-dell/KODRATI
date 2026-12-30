import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { executeMemberTransaction } from "@/lib/ledger";

const allowedTxTypes = [
  "SIMPANAN_POKOK",
  "SIMPANAN_WAJIB",
  "BIAYA_ADMIN_KARTU",
  "PENEMPATAN_JAMINAN",
] as const;

const retiredBankingTypes = new Set(["TABUNGAN_SETOR", "TABUNGAN_TARIK", "TRANSFER", "BAYAR"]);

const txSchema = z.object({
  idempotencyKey: z.string().min(6),
  accountId: z.string().optional().nullable(),
  txType: z.enum(allowedTxTypes),
  amount: z.number().positive().max(1_000_000_000),
  paymentChannel: z.enum(["VA_BCA", "VA_MANDIRI", "VA_BRI", "QRIS", "BANK_TRANSFER"]),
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

    // Explicit regulatory rejection for retired banking/KSP transaction types
    if (typeof body?.txType === "string" && retiredBankingTypes.has(body.txType)) {
      return NextResponse.json(
        {
          error:
            "Kepatuhan Permenkop UKM No. 8/2021 & No. 8/2023: KODRATI adalah Koperasi Pemasaran Multi Pihak (bukan bank dan bukan KSP). Aksi setor/tarik tabungan bebas dan transfer antar-tabungan tidak dijalankan di sistem ini.",
        },
        { status: 400 }
      );
    }

    const parsed = txSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data transaksi iuran tidak lengkap atau nominal tidak valid.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { idempotencyKey, accountId, txType, amount, paymentChannel, note } = parsed.data;

    const titleMap: Record<typeof txType, string> = {
      SIMPANAN_POKOK: "Simpanan Pokok Anggota (Sekali Bayar)",
      SIMPANAN_WAJIB:
        amount >= 120_000
          ? "Simpanan Wajib 12 Bulan di Muka (Syarat Tier 2 Silver)"
          : "Iuran Simpanan Wajib Bulanan",
      BIAYA_ADMIN_KARTU: "Usulan Administrasi & Kartu Anggota (Rp 15.000)",
      PENEMPATAN_JAMINAN:
        amount >= 5_000_000
          ? "Penempatan Jaminan Tier 4 Platinum (Terkunci)"
          : "Penempatan Jaminan Tier 3 Gold (Terkunci)",
    };

    const pointsAwarded =
      txType === "SIMPANAN_POKOK" ? 100 : txType === "SIMPANAN_WAJIB" ? 50 : 0;

    const result = await executeMemberTransaction({
      idempotencyKey,
      userId: session.user.id,
      accountId: accountId ?? null,
      txType,
      direction: txType === "BIAYA_ADMIN_KARTU" ? "DEBIT" : "CREDIT",
      amount,
      paymentChannel,
      title: note?.trim() ? `${titleMap[txType]} — ${note.trim()}` : titleMap[txType],
      description:
        note?.trim() ||
        `Diproses melalui kanal ${paymentChannel.replace("_", " ")} (penyedia pembayaran berizin).`,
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
