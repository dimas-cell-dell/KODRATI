import { randomUUID } from "crypto";
import { prisma } from "./prisma";
import {
  ADMIN_CARD_FEE_AMOUNT,
  LedgerEntryInput,
  SIMPANAN_POKOK_AMOUNT,
  SIMPANAN_WAJIB_ANNUAL_AMOUNT,
  SIMPANAN_WAJIB_MONTHLY_AMOUNT,
  validateDoubleEntry,
} from "./domain";

export type CooperativeTxType =
  | "SIMPANAN_POKOK"
  | "SIMPANAN_WAJIB"
  | "BIAYA_ADMIN_KARTU"
  | "PENEMPATAN_JAMINAN"
  | "BELANJA_TOKO"
  | "PESANAN_JASA"
  | "CROWDFUNDING"
  | "PENGEMBALIAN_SIMPANAN"
  | "TABUNGAN_SETOR"
  | "TABUNGAN_TARIK"
  | "TRANSFER";

export interface ExecuteMemberTransactionInput {
  idempotencyKey: string;
  userId: string;
  accountId?: string | null;
  txType: CooperativeTxType;
  direction: "CREDIT" | "DEBIT";
  amount: number;
  paymentChannel: string;
  title: string;
  description: string;
  pointsAwarded?: number;
  actorName: string;
  actorRole: string;
}

export async function executeMemberTransaction(input: ExecuteMemberTransactionInput) {
  // Hard compliance block: KODRATI is a Koperasi Pemasaran Multi Pihak — NOT a bank or KSP
  if (
    input.txType === "TABUNGAN_SETOR" ||
    input.txType === "TABUNGAN_TARIK" ||
    input.txType === "TRANSFER"
  ) {
    throw new Error(
      "Kepatuhan Permenkop UKM No. 8/2021 & No. 8/2023: KODRATI adalah Koperasi Pemasaran Multi Pihak (bukan bank dan bukan KSP). Transaksi setor/tarik tabungan bebas dan transfer antar-tabungan tidak dijalankan di aplikasi ini."
    );
  }

  const amount = Math.round(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Nominal transaksi harus lebih dari Rp 0.");
  }

  // Idempotency check
  const existing = await prisma.savingsTransaction.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
  });
  if (existing) {
    return { transaction: existing, deduplicated: true };
  }

  let account = input.accountId
    ? await prisma.savingsAccount.findFirst({
        where: { id: input.accountId, userId: input.userId },
      })
    : null;

  if (input.txType === "SIMPANAN_POKOK") {
    if (!account) {
      account = await prisma.savingsAccount.findFirst({
        where: { userId: input.userId, accountType: "SIMPANAN_POKOK" },
      });
    }
    if (!account || account.accountType !== "SIMPANAN_POKOK") {
      throw new Error("Rekening Simpanan Pokok tidak ditemukan.");
    }
    if (account.balance > 0) {
      throw new Error(
        "Simpanan Pokok (Rp 25.000) hanya dibayarkan sekali saja saat pendaftaran dan sudah tercatat lunas."
      );
    }
    if (amount !== SIMPANAN_POKOK_AMOUNT) {
      throw new Error("Nominal Simpanan Pokok ditetapkan tepat sebesar Rp 25.000 (sekali bayar).");
    }
  }

  if (input.txType === "SIMPANAN_WAJIB") {
    if (!account) {
      account = await prisma.savingsAccount.findFirst({
        where: { userId: input.userId, accountType: "SIMPANAN_WAJIB" },
      });
    }
    if (!account || account.accountType !== "SIMPANAN_WAJIB") {
      throw new Error("Rekening Simpanan Wajib tidak ditemukan.");
    }
    if (amount < SIMPANAN_WAJIB_MONTHLY_AMOUNT || amount % SIMPANAN_WAJIB_MONTHLY_AMOUNT !== 0) {
      throw new Error(
        "Nominal Simpanan Wajib adalah Rp 10.000 per bulan (atau kelipatan Rp 10.000, termasuk Rp 120.000 untuk 12 bulan di muka)."
      );
    }
  }

  if (input.txType === "BIAYA_ADMIN_KARTU") {
    if (amount !== ADMIN_CARD_FEE_AMOUNT) {
      throw new Error("Usulan biaya administrasi & kartu anggota ditetapkan sebesar Rp 15.000.");
    }
  }

  if (input.txType === "PENEMPATAN_JAMINAN") {
    if (amount !== 1_000_000 && amount !== 5_000_000) {
      throw new Error(
        "Penempatan jaminan tier hanya berlaku Rp 1.000.000 (Tier 3 Gold) atau Rp 5.000.000 (Tier 4 Platinum). Istilah deposito tidak digunakan."
      );
    }
    if (!account) {
      account = await prisma.savingsAccount.findFirst({
        where: { userId: input.userId, accountType: "PENEMPATAN_JAMINAN" },
      });
    }
    if (!account) {
      account = await prisma.savingsAccount.create({
        data: {
          userId: input.userId,
          accountType: "PENEMPATAN_JAMINAN",
          capitalBucket: "JAMINAN_TERKUNCI",
          name: "Penempatan Jaminan Tier (Opsional)",
          balance: 0,
          status: "TERKUNCI",
        },
      });
    }
  }

  // Statutory savings protection: cannot be withdrawn casually while active
  if (
    input.direction === "DEBIT" &&
    account &&
    (account.accountType === "SIMPANAN_POKOK" || account.accountType === "SIMPANAN_WAJIB") &&
    input.txType !== "PENGEMBALIAN_SIMPANAN"
  ) {
    throw new Error(
      "Simpanan Pokok dan Simpanan Wajib merupakan Modal Sendiri anggota (bukan tabungan bebas tarik) dan hanya dikembalikan sesuai ART jika keanggotaan berakhir."
    );
  }

  // Determine FounderDecisionState allocation for admin card fee
  const decisionState =
    input.txType === "BIAYA_ADMIN_KARTU"
      ? await prisma.founderDecisionState.findUnique({
          where: { id: "singleton-founder-decisions" },
        })
      : null;
  const adminFeeToSocial = decisionState?.adminFeePurpose === "DANA_SOSIAL";

  // Build balanced double-entry ledger entries
  let entries: LedgerEntryInput[] = [];
  if (input.txType === "SIMPANAN_POKOK" || input.txType === "SIMPANAN_WAJIB") {
    entries = [
      {
        accountCode: "1101",
        accountName: `Kas Rekening Koperasi — ${input.paymentChannel}`,
        capitalInstrument: "MODAL_SENDIRI",
        debit: amount,
        credit: 0,
        memo: input.title,
      },
      {
        accountCode: input.txType === "SIMPANAN_POKOK" ? "3101" : "3102",
        accountName:
          input.txType === "SIMPANAN_POKOK"
            ? "Simpanan Pokok Anggota (Modal Sendiri)"
            : "Simpanan Wajib Anggota (Modal Sendiri)",
        capitalInstrument: "MODAL_SENDIRI",
        debit: 0,
        credit: amount,
        memo: input.title,
      },
    ];
  } else if (input.txType === "BIAYA_ADMIN_KARTU") {
    entries = [
      {
        accountCode: "1101",
        accountName: `Kas Rekening Koperasi — ${input.paymentChannel}`,
        capitalInstrument: "OPERASIONAL",
        debit: amount,
        credit: 0,
        memo: input.title,
      },
      {
        accountCode: adminFeeToSocial ? "2205" : "4201",
        accountName: adminFeeToSocial
          ? "Dana Sosial Anggota (Alokasi Keputusan Pendiri)"
          : "Pendapatan Administrasi & Kartu Anggota",
        capitalInstrument: "OPERASIONAL",
        debit: 0,
        credit: amount,
        memo: input.title,
      },
    ];
  } else if (input.txType === "PENEMPATAN_JAMINAN") {
    entries = [
      {
        accountCode: "1105",
        accountName: `Rekening Escrow Penempatan Jaminan (${input.paymentChannel})`,
        capitalInstrument: "OPERASIONAL",
        debit: amount,
        credit: 0,
        memo: input.title,
      },
      {
        accountCode: "2301",
        accountName: "Kewajiban Penempatan Jaminan Anggota (Terkunci)",
        capitalInstrument: "OPERASIONAL",
        debit: 0,
        credit: amount,
        memo: input.title,
      },
    ];
  } else {
    entries = [
      {
        accountCode: "1101",
        accountName: `Kas Rekening Koperasi (${input.paymentChannel})`,
        capitalInstrument: "OPERASIONAL",
        debit: amount,
        credit: 0,
        memo: input.title,
      },
      {
        accountCode: "4109",
        accountName: input.title,
        capitalInstrument: "OPERASIONAL",
        debit: 0,
        credit: amount,
        memo: input.title,
      },
    ];
  }

  const check = validateDoubleEntry(entries);
  if (!check.valid) {
    throw new Error(check.error || "Jurnal double-entry tidak valid.");
  }

  const txGroupId = `JRN-${Date.now()}-${randomUUID().slice(0, 6).toUpperCase()}`;
  const referenceCode = `KDR-${Date.now().toString().slice(-7)}-${randomUUID().slice(0, 4).toUpperCase()}`;
  const balanceBefore = account?.balance ?? 0;
  const balanceAfter = account
    ? input.direction === "CREDIT"
      ? balanceBefore + amount
      : balanceBefore - amount
    : 0;
  const pointsAwarded = input.pointsAwarded ?? 0;

  const result = await prisma.$transaction(async (tx) => {
    if (account) {
      await tx.savingsAccount.update({
        where: { id: account.id },
        data: {
          balance: balanceAfter,
          status:
            account.accountType === "SIMPANAN_WAJIB"
              ? "LANCAR"
              : account.accountType === "PENEMPATAN_JAMINAN"
                ? "TERKUNCI"
                : "TERCATAT",
        },
      });
    }

    const createdTx = await tx.savingsTransaction.create({
      data: {
        idempotencyKey: input.idempotencyKey,
        userId: input.userId,
        accountId: account?.id ?? null,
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

    // Update MemberProfile metadata (never using legacy points-based tier overwrite!)
    const profile = await tx.memberProfile.findUnique({ where: { userId: input.userId } });
    if (profile) {
      const updateData: Record<string, unknown> = {};
      if (pointsAwarded !== 0) {
        updateData.pointsBalance = Math.max(0, profile.pointsBalance + pointsAwarded);
      }
      if (input.txType === "SIMPANAN_WAJIB") {
        // Paying Simpanan Wajib clears arrears; paying 12 months upfront qualifies for Silver if Classic
        const paidMonths = Math.floor(amount / SIMPANAN_WAJIB_MONTHLY_AMOUNT);
        updateData.arrearsMonths = Math.max(0, profile.arrearsMonths - paidMonths);
        if (profile.status === "PASSIVE" && profile.arrearsMonths - paidMonths <= 0) {
          updateData.status = "ACTIVE";
        }
        if (amount >= SIMPANAN_WAJIB_ANNUAL_AMOUNT && profile.tierLevel === "CLASSIC") {
          updateData.tierLevel = "SILVER";
        }
      }
      if (input.txType === "BIAYA_ADMIN_KARTU") {
        updateData.adminCardFeePaid = true;
        updateData.adminCardFeeAllocation = adminFeeToSocial ? "DANA_SOSIAL" : "ADMIN_KARTU";
      }
      if (input.txType === "PENEMPATAN_JAMINAN") {
        const nextCollateral = profile.collateralPlacementAmount + amount;
        updateData.collateralPlacementAmount = nextCollateral;
        if (nextCollateral >= 5_000_000) {
          updateData.tierLevel = "PLATINUM";
        } else if (nextCollateral >= 1_000_000 && profile.tierLevel !== "PLATINUM") {
          updateData.tierLevel = "GOLD";
        }
      }
      if (Object.keys(updateData).length > 0) {
        await tx.memberProfile.update({
          where: { userId: input.userId },
          data: updateData,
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
        beforeJson: JSON.stringify({ accountId: account?.id ?? null, balance: balanceBefore }),
        afterJson: JSON.stringify({
          accountId: account?.id ?? null,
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
