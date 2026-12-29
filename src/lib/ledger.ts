import { randomUUID } from "crypto";
import { prisma } from "./prisma";
import {
  computeTierProgress,
  LedgerEntryInput,
  SIMPANAN_POKOK_AMOUNT,
  SIMPANAN_WAJIB_MONTHLY_AMOUNT,
  validateDoubleEntry,
} from "./domain";

export interface ExecuteMemberTransactionInput {
  idempotencyKey: string;
  userId: string;
  accountId: string;
  txType:
    | "SIMPANAN_POKOK"
    | "SIMPANAN_WAJIB"
    | "TABUNGAN_SETOR"
    | "TABUNGAN_TARIK"
    | "BAYAR"
    | "TRANSFER"
    | "CROWDFUNDING"
    | "MARKETPLACE";
  direction: "CREDIT" | "DEBIT";
  amount: number;
  paymentChannel: string;
  title: string;
  description: string;
  targetAccountId?: string;
  pointsAwarded?: number;
  actorName: string;
  actorRole: string;
}

export async function executeMemberTransaction(input: ExecuteMemberTransactionInput) {
  const amount = Math.round(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Nominal transaksi harus lebih dari Rp 0.");
  }

  // Idempotency check — prevent duplicate execution on double click or network retry
  const existing = await prisma.savingsTransaction.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
  });
  if (existing) {
    return { transaction: existing, deduplicated: true };
  }

  const account = await prisma.savingsAccount.findFirst({
    where: { id: input.accountId, userId: input.userId },
  });
  if (!account) {
    throw new Error("Rekening simpanan/tabungan tidak ditemukan.");
  }

  // Account-type vs transaction-type compliance validation
  if (input.txType === "SIMPANAN_POKOK") {
    if (account.accountType !== "SIMPANAN_POKOK") {
      throw new Error("Setoran Simpanan Pokok hanya dapat dicatat pada rekening Simpanan Pokok.");
    }
    if (account.balance > 0) {
      throw new Error(
        "Simpanan Pokok (Rp 25.000) hanya dibayarkan sekali saja dan sudah tercatat lunas."
      );
    }
    if (amount !== SIMPANAN_POKOK_AMOUNT) {
      throw new Error("Nominal Simpanan Pokok ditetapkan tepat sebesar Rp 25.000 (sekali bayar).");
    }
  }
  if (input.txType === "SIMPANAN_WAJIB") {
    if (account.accountType !== "SIMPANAN_WAJIB") {
      throw new Error("Setoran Simpanan Wajib hanya dapat dicatat pada rekening Simpanan Wajib.");
    }
    if (amount < SIMPANAN_WAJIB_MONTHLY_AMOUNT || amount % SIMPANAN_WAJIB_MONTHLY_AMOUNT !== 0) {
      throw new Error(
        "Nominal Simpanan Wajib adalah Rp 10.000 per bulan (atau kelipatan Rp 10.000 untuk pembayaran beberapa bulan sekaligus)."
      );
    }
  }
  if (
    input.txType === "TABUNGAN_SETOR" &&
    (account.accountType === "SIMPANAN_POKOK" || account.accountType === "SIMPANAN_WAJIB")
  ) {
    throw new Error("Top up tabungan hanya berlaku untuk pos simpanan sukarela anggota.");
  }

  // Permenkop compliance: Simpanan Pokok & Simpanan Wajib cannot be withdrawn casually
  if (
    input.direction === "DEBIT" &&
    (account.accountType === "SIMPANAN_POKOK" || account.accountType === "SIMPANAN_WAJIB")
  ) {
    throw new Error(
      "Simpanan Pokok dan Simpanan Wajib merupakan Modal Sendiri Koperasi sesuai AD/ART dan tidak dapat ditarik selama masih berstatus anggota aktif."
    );
  }

  if (input.direction === "DEBIT" && account.balance < amount) {
    throw new Error(
      `Saldo pada ${account.name} tidak mencukupi (tersedia Rp ${new Intl.NumberFormat("id-ID").format(account.balance)}).`
    );
  }

  let targetAccount = null;
  if (input.txType === "TRANSFER") {
    if (!input.targetAccountId) {
      throw new Error("Pos tabungan tujuan wajib dipilih untuk transfer antar-pos.");
    }
    targetAccount = await prisma.savingsAccount.findFirst({
      where: {
        id: input.targetAccountId,
        userId: input.userId,
        capitalBucket: "ALOKASI_SUKARELA_ANGGOTA",
      },
    });
    if (!targetAccount) {
      throw new Error("Pos tabungan tujuan tidak ditemukan atau bukan pos simpanan sukarela.");
    }
    if (targetAccount.id === account.id) {
      throw new Error("Pos asal dan pos tujuan tidak boleh sama.");
    }
  }

  const capitalInstrument: LedgerEntryInput["capitalInstrument"] =
    account.capitalBucket === "MODAL_SENDIRI"
      ? "MODAL_SENDIRI"
      : input.txType === "CROWDFUNDING"
        ? "MODAL_PENYERTAAN"
        : "OPERASIONAL";

  const entries: LedgerEntryInput[] =
    input.direction === "CREDIT"
      ? [
          {
            accountCode: "1101",
            accountName: `Kas Bank / Payment Gateway (${input.paymentChannel})`,
            capitalInstrument,
            debit: amount,
            credit: 0,
            memo: input.title,
          },
          {
            accountCode: account.capitalBucket === "MODAL_SENDIRI" ? "3101" : "2102",
            accountName: account.name,
            capitalInstrument,
            debit: 0,
            credit: amount,
            memo: input.title,
          },
        ]
      : [
          {
            accountCode: "2102",
            accountName: account.name,
            capitalInstrument,
            debit: amount,
            credit: 0,
            memo: input.title,
          },
          {
            accountCode:
              input.txType === "CROWDFUNDING"
                ? "3301"
                : input.txType === "TRANSFER" && targetAccount
                  ? "2102"
                  : "1101",
            accountName:
              input.txType === "CROWDFUNDING"
                ? "Modal Penyertaan Proyek Produktif"
                : input.txType === "TRANSFER" && targetAccount
                  ? targetAccount.name
                  : `Kas Bank / Payment Gateway (${input.paymentChannel})`,
            capitalInstrument,
            debit: 0,
            credit: amount,
            memo: input.title,
          },
        ];

  const check = validateDoubleEntry(entries);
  if (!check.valid) {
    throw new Error(check.error || "Jurnal double-entry tidak valid.");
  }

  const txGroupId = `JRN-${Date.now()}-${randomUUID().slice(0, 6).toUpperCase()}`;
  const referenceCode = `KDR-${Date.now().toString().slice(-7)}-${randomUUID().slice(0, 4).toUpperCase()}`;
  const balanceBefore = account.balance;
  const balanceAfter =
    input.direction === "CREDIT" ? balanceBefore + amount : balanceBefore - amount;
  const pointsAwarded = input.pointsAwarded ?? 0;

  const result = await prisma.$transaction(async (tx) => {
    await tx.savingsAccount.update({
      where: { id: account.id },
      data: {
        balance: balanceAfter,
        status: account.accountType === "SIMPANAN_WAJIB" ? "LANCAR" : "AKTIF",
      },
    });

    if (targetAccount) {
      await tx.savingsAccount.update({
        where: { id: targetAccount.id },
        data: { balance: targetAccount.balance + amount },
      });
    }

    const createdTx = await tx.savingsTransaction.create({
      data: {
        idempotencyKey: input.idempotencyKey,
        userId: input.userId,
        accountId: account.id,
        txType: input.txType,
        direction: input.direction,
        amount,
        pointsDelta: pointsAwarded,
        balanceBefore,
        balanceAfter,
        paymentChannel: input.paymentChannel,
        referenceCode,
        status: "BERHASIL",
        title: input.title,
        description: input.description,
      },
    });

    await tx.ledgerEntry.createMany({
      data: entries.map((e) => ({
        txGroupId,
        accountCode: e.accountCode,
        accountName: e.accountName,
        capitalInstrument: e.capitalInstrument,
        debit: e.debit,
        credit: e.credit,
        memo: `${referenceCode} — ${e.memo}`,
      })),
    });

    if (pointsAwarded !== 0) {
      const profile = await tx.memberProfile.findUnique({ where: { userId: input.userId } });
      if (profile) {
        const nextPoints = Math.max(0, profile.pointsBalance + pointsAwarded);
        const tier = computeTierProgress(nextPoints);
        await tx.memberProfile.update({
          where: { userId: input.userId },
          data: { pointsBalance: nextPoints, tierLevel: tier.currentTier },
        });
      }
    }

    await tx.auditLog.create({
      data: {
        actorId: input.userId,
        actorName: input.actorName,
        actorRole: input.actorRole,
        action: `TX_${input.txType}`,
        entityType: "SavingsTransaction",
        entityId: createdTx.id,
        beforeJson: JSON.stringify({ accountId: account.id, balance: balanceBefore }),
        afterJson: JSON.stringify({
          accountId: account.id,
          balance: balanceAfter,
          amount,
          channel: input.paymentChannel,
          txGroupId,
        }),
      },
    });

    return createdTx;
  });

  return { transaction: result, deduplicated: false };
}
