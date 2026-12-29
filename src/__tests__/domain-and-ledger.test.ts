import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterAll } from "vitest";
import {
  calculateKoinMerahPutihExchange,
  calculateMarginSensitivity,
  calculateSHUEstimate,
  computeTierProgress,
  getEffectiveRetailPrice,
  isValidEvidencePhotoUrl,
  KOIN_MERAH_PUTIH_POINTS_RATE,
  REWARD_CATALOG,
  SIMPANAN_POKOK_AMOUNT,
  SIMPANAN_WAJIB_MONTHLY_AMOUNT,
  validateDoubleEntry,
  validateLogisticsStepTransition,
  validateStageEvidence,
  validateStageTransition,
} from "@/lib/domain";
import { formatPoints, formatRupiah, parseForgivingRupiah } from "@/lib/format";
import {
  canAccessPortal,
  canExecuteAdminMutation,
  canExecuteSpiMutation,
  decodeSession,
  encodeSession,
} from "@/lib/auth";
import { executeMemberTransaction } from "@/lib/ledger";
import { prisma } from "@/lib/prisma";

describe("KODRATI Formatting & Forgiving Input", () => {
  it("formats zero, standard, negative, and multi-billion Rupiah accurately", () => {
    expect(formatRupiah(0)).toBe("Rp 0");
    expect(formatRupiah(2750000)).toBe("Rp 2.750.000");
    expect(formatRupiah(1500000000)).toBe("Rp 1.500.000.000");
    expect(formatRupiah(250000, { showSign: true })).toBe("+ Rp 250.000");
    expect(formatRupiah(-85000, { showSign: true })).toBe("- Rp 85.000");
    expect(formatPoints(2450)).toBe("2.450 Poin");
    expect(formatPoints(150, true)).toBe("+ 150 Poin");
  });

  it("parses forgiving Rupiah strings with spaces, dots, hyphens, and symbols", () => {
    expect(parseForgivingRupiah("Rp 250.000")).toBe(250000);
    expect(parseForgivingRupiah("  1 500-000 ")).toBe(1500000);
    expect(parseForgivingRupiah("")).toBe(0);
    expect(parseForgivingRupiah("abc")).toBe(0);
  });
});

describe("Double-Entry Ledger Validation", () => {
  it("accepts balanced entries across separated capital instruments", () => {
    const res = validateDoubleEntry([
      {
        accountCode: "1101",
        accountName: "Kas VA Mandiri",
        capitalInstrument: "MODAL_SENDIRI",
        debit: 250000,
        credit: 0,
        memo: "Simpanan Wajib",
      },
      {
        accountCode: "3102",
        accountName: "Simpanan Wajib",
        capitalInstrument: "MODAL_SENDIRI",
        debit: 0,
        credit: 250000,
        memo: "Simpanan Wajib",
      },
    ]);
    expect(res.valid).toBe(true);
    expect(res.totalDebit).toBe(250000);
    expect(res.totalCredit).toBe(250000);
  });

  it("rejects unbalanced, empty, or negative ledger entries", () => {
    expect(validateDoubleEntry([]).valid).toBe(false);
    expect(
      validateDoubleEntry([
        {
          accountCode: "1101",
          accountName: "Kas",
          capitalInstrument: "OPERASIONAL",
          debit: 100000,
          credit: 0,
          memo: "Unbalanced",
        },
        {
          accountCode: "4101",
          accountName: "Pendapatan",
          capitalInstrument: "OPERASIONAL",
          debit: 0,
          credit: 90000,
          memo: "Unbalanced",
        },
      ]).valid
    ).toBe(false);
    expect(
      validateDoubleEntry([
        {
          accountCode: "1101",
          accountName: "Kas",
          capitalInstrument: "OPERASIONAL",
          debit: -5000,
          credit: 0,
          memo: "Negative",
        },
      ]).valid
    ).toBe(false);
  });
});

describe("5-Stage Trade Control & Segregation of Duties", () => {
  it("enforces strictly sequential transitions", () => {
    expect(
      validateStageTransition({
        currentStage: "PO",
        nextStage: "QC_RECEIPT",
        actorId: "dir-usaha",
        actorRoles: ["KEPALA_DIREKTORAT"],
      }).allowed
    ).toBe(true);

    expect(
      validateStageTransition({
        currentStage: "PO",
        nextStage: "INVOICE_AGING",
        actorId: "ketua",
        actorRoles: ["PENGURUS_PUSAT"],
      }).allowed
    ).toBe(false);
  });

  it("blocks SPI/Pengawas/Pembina/Anggota from executing ANY commercial operational stage including SHIPMENT_POD", () => {
    for (const roles of [["SPI", "PENGAWAS"], ["PEMBINA"], ["ANGGOTA"]]) {
      expect(
        validateStageTransition({
          currentStage: "PO",
          nextStage: "QC_RECEIPT",
          actorId: "readonly-1",
          actorRoles: roles,
        }).allowed
      ).toBe(false);

      expect(
        validateStageTransition({
          currentStage: "QC_RECEIPT",
          nextStage: "SHIPMENT_POD",
          actorId: "readonly-1",
          actorRoles: roles,
        }).allowed
      ).toBe(false);
    }
  });

  it("enforces Segregation of Duties: PO creator cannot self-approve Stage 5 Reconciliation", () => {
    const res = validateStageTransition({
      currentStage: "INVOICE_AGING",
      nextStage: "RECONCILIATION",
      poCreatorId: "dir-04",
      actorId: "dir-04",
      actorRoles: ["KEPALA_DIREKTORAT"],
    });
    expect(res.allowed).toBe(false);
  });

  it("rejects stage transition when evidence reference, notes, photo, QC qty, or POD receiver is missing", () => {
    const samplePhoto = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQg=";

    expect(isValidEvidencePhotoUrl("")).toBe(false);
    expect(isValidEvidencePhotoUrl("data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=")).toBe(false);
    expect(isValidEvidencePhotoUrl("https://evil.example/x.jpg")).toBe(false);
    expect(isValidEvidencePhotoUrl(samplePhoto)).toBe(true);
    expect(isValidEvidencePhotoUrl("/images/products/kopi-gayo.jpg")).toBe(true);

    // Missing photo
    expect(
      validateStageEvidence({
        nextStage: "QC_RECEIPT",
        evidenceRef: "BA-QC-2026-01",
        notes: "Barang dicek kadar air dan segel utuh.",
        evidencePhotoUrl: "",
        qcPassedQty: 10,
        qcRejectedQty: 0,
      }).valid
    ).toBe(false);

    // Zero QC passed
    expect(
      validateStageEvidence({
        nextStage: "QC_RECEIPT",
        evidenceRef: "BA-QC-2026-01",
        notes: "Barang dicek kadar air dan segel utuh.",
        evidencePhotoUrl: samplePhoto,
        qcPassedQty: 0,
        qcRejectedQty: 2,
      }).valid
    ).toBe(false);

    // INVOICE_AGING without existing POD and without podReceiverName
    expect(
      validateStageEvidence({
        nextStage: "INVOICE_AGING",
        evidenceRef: "INV-2026-01",
        notes: "Verifikasi tagihan dan pengiriman selesai.",
        evidencePhotoUrl: samplePhoto,
        existingPodReady: false,
        podReceiverName: "",
      }).valid
    ).toBe(false);

    // Valid QC evidence with photo
    expect(
      validateStageEvidence({
        nextStage: "QC_RECEIPT",
        evidenceRef: "BA-QC-2026-01",
        notes: "Seluruh 10 unit lulus QC kadar air & kemasan.",
        evidencePhotoUrl: samplePhoto,
        qcPassedQty: 10,
        qcRejectedQty: 0,
      }).valid
    ).toBe(true);
  });

  it("enforces sequential logistics step progression with mandatory evidence and photo", () => {
    const samplePhoto = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQg=";

    // Blocked when order is still in QC_RECEIPT
    expect(
      validateLogisticsStepTransition({
        currentOrderStage: "QC_RECEIPT",
        currentShipmentStatus: "MENUNGGU_JEMPUT",
        nextShipmentStatus: "DIJEMPUT",
        evidenceRef: "MNF-001",
        notes: "Penjemputan barang dari gudang produsen.",
        evidencePhotoUrl: samplePhoto,
      }).allowed
    ).toBe(false);

    // Blocked when skipping from MENUNGGU_JEMPUT directly to DALAM_PENGIRIMAN
    expect(
      validateLogisticsStepTransition({
        currentOrderStage: "SHIPMENT_POD",
        currentShipmentStatus: "MENUNGGU_JEMPUT",
        nextShipmentStatus: "DALAM_PENGIRIMAN",
        evidenceRef: "ARM-001",
        notes: "Melompati tahap jemput & hub QC.",
        evidencePhotoUrl: samplePhoto,
      }).allowed
    ).toBe(false);

    // Blocked when photo is missing
    expect(
      validateLogisticsStepTransition({
        currentOrderStage: "SHIPMENT_POD",
        currentShipmentStatus: "MENUNGGU_JEMPUT",
        nextShipmentStatus: "DIJEMPUT",
        evidenceRef: "MNF-001",
        notes: "Penjemputan barang dari gudang produsen.",
        evidencePhotoUrl: "",
      }).allowed
    ).toBe(false);

    // Allowed when sequential + complete evidence + photo
    expect(
      validateLogisticsStepTransition({
        currentOrderStage: "SHIPMENT_POD",
        currentShipmentStatus: "MENUNGGU_JEMPUT",
        nextShipmentStatus: "DIJEMPUT",
        evidenceRef: "MNF-2026-0106",
        notes: "20 pouch kopi dijemput dari gudang dalam kondisi segel utuh.",
        evidencePhotoUrl: samplePhoto,
      }).allowed
    ).toBe(true);

    // TERKIRIM requires podReceiverName
    expect(
      validateLogisticsStepTransition({
        currentOrderStage: "SHIPMENT_POD",
        currentShipmentStatus: "DALAM_PENGIRIMAN",
        nextShipmentStatus: "TERKIRIM",
        evidenceRef: "POD-2026-0104",
        notes: "Barang diterima lengkap tanpa kerusakan kemasan.",
        evidencePhotoUrl: samplePhoto,
        podReceiverName: "",
      }).allowed
    ).toBe(false);

    expect(
      validateLogisticsStepTransition({
        currentOrderStage: "SHIPMENT_POD",
        currentShipmentStatus: "DALAM_PENGIRIMAN",
        nextShipmentStatus: "TERKIRIM",
        evidenceRef: "POD-2026-0104",
        notes: "Barang diterima lengkap tanpa kerusakan kemasan.",
        evidencePhotoUrl: samplePhoto,
        podReceiverName: "Oza Hotama",
      }).allowed
    ).toBe(true);
  });
});

describe("SHU Estimator, Margin Sensitivity & Tier Progress", () => {
  it("separates Jasa Usaha and Partisipasi Modal accurately", () => {
    const res = calculateSHUEstimate({
      memberModalSendiri: 1_000_000,
      totalKoperasiModalSendiri: 100_000_000,
      memberTransactionVolume: 10_000_000,
      totalKoperasiTransactionVolume: 1_000_000_000,
      shuNetPool: 500_000_000,
      jasaModalPercent: 25,
      jasaUsahaPercent: 40,
    });
    expect(res.memberJasaModal).toBe(1_250_000);
    expect(res.memberJasaUsaha).toBe(2_000_000);
    expect(res.totalEstimatedSHU).toBe(3_250_000);
  });

  it("calculates net contribution for Trading Margin vs Marketing Commission", () => {
    const trading = calculateMarginSensitivity({
      revenue: 100_000_000,
      baseHpp: 80_000_000,
      baseLogistics: 5_000_000,
      hppDeltaPct: 10,
      logisticsDeltaPct: 0,
      revenueModel: "TRADING_MARGIN",
    });
    expect(trading.adjustedHpp).toBe(88_000_000);
    expect(trading.netContribution).toBe(7_000_000);

    const commission = calculateMarginSensitivity({
      revenue: 100_000_000,
      baseHpp: 80_000_000,
      baseLogistics: 2_000_000,
      hppDeltaPct: 20, // HPP doesn't reduce cooperative commission
      logisticsDeltaPct: 0,
      revenueModel: "MARKETING_COMMISSION",
      commissionRate: 0.1,
    });
    expect(commission.netContribution).toBe(8_000_000);
  });

  it("computes accurate membership tier progress", () => {
    expect(computeTierProgress(0).currentTier).toBe("BRONZE");
    expect(computeTierProgress(2450).currentTier).toBe("SILVER");
    expect(computeTierProgress(2450).percent).toBe(49);
    expect(computeTierProgress(5000).currentTier).toBe("GOLD");
    expect(computeTierProgress(15000).currentTier).toBe("PLATINUM");
  });
});

describe("Session Security & Portal RBAC", () => {
  it("detects tampered session tokens via HMAC verification", () => {
    const token = encodeSession({ userId: "user-1", activePortal: "anggota" });
    expect(decodeSession(token)).toEqual({ userId: "user-1", activePortal: "anggota" });
    expect(decodeSession(`${token}tampered`)).toBeNull();
  });

  it("enforces strict portal access boundaries across 4 portals", () => {
    expect(canAccessPortal(["ANGGOTA"], "anggota")).toBe(true);
    expect(canAccessPortal(["ANGGOTA"], "admin")).toBe(false);
    expect(canAccessPortal(["ANGGOTA"], "spi")).toBe(false);
    expect(canAccessPortal(["ANGGOTA"], "logistik")).toBe(false);

    expect(canAccessPortal(["SPI", "PENGAWAS"], "spi")).toBe(true);
    expect(canAccessPortal(["SPI", "PENGAWAS"], "admin")).toBe(false);

    expect(canAccessPortal(["MITRA_LOGISTIK"], "logistik")).toBe(true);
    expect(canAccessPortal(["MITRA_LOGISTIK"], "spi")).toBe(false);

    expect(canAccessPortal(["PENGURUS_PUSAT"], "admin")).toBe(true);

    // Pembina has strategic read-only access, never operational or SPI mutation rights
    expect(canAccessPortal(["PEMBINA"], "admin")).toBe(true);
    expect(canAccessPortal(["PEMBINA"], "spi")).toBe(true);
    expect(canExecuteAdminMutation(["PEMBINA"])).toBe(false);
    expect(canExecuteSpiMutation(["PEMBINA"])).toBe(false);
    expect(canExecuteAdminMutation(["PENGURUS_PUSAT"])).toBe(true);
    expect(canExecuteSpiMutation(["SPI"])).toBe(true);
    expect(canExecuteSpiMutation(["PENGURUS_PUSAT"])).toBe(false);
  });

  it("computes effective discounted retail prices and preserves authoritative reward catalog", () => {
    expect(getEffectiveRetailPrice(85000, 10)).toBe(76500);
    expect(getEffectiveRetailPrice(85000, 0)).toBe(85000);
    expect(getEffectiveRetailPrice(100000, -15)).toBe(100000);
    expect(REWARD_CATALOG.length).toBeGreaterThanOrEqual(4);
    expect(REWARD_CATALOG.every((r) => r.cost >= 100)).toBe(true);
    expect(SIMPANAN_POKOK_AMOUNT).toBe(25_000);
    expect(SIMPANAN_WAJIB_MONTHLY_AMOUNT).toBe(10_000);
    expect(KOIN_MERAH_PUTIH_POINTS_RATE).toBe(100);

    // Koin Merah Putih exchange rules
    expect(calculateKoinMerahPutihExchange(0).valid).toBe(false);
    expect(calculateKoinMerahPutihExchange(2.5).valid).toBe(false);
    expect(calculateKoinMerahPutihExchange(5)).toEqual({
      valid: true,
      koinQty: 5,
      pointsCost: 500,
    });
  });
});

describe("Live SQLite Transaction Ledger & Compliance Integration", () => {
  const testIdempotencyKey = `vitest-idem-${Date.now()}`;
  let createdTxId: string | null = null;
  let originalBalance = 0;
  let targetAccountId = "";

  afterAll(async () => {
    // Clean up test transaction & restore Oza's exact mockup balance
    if (createdTxId) {
      await prisma.savingsTransaction.deleteMany({ where: { id: createdTxId } });
      await prisma.auditLog.deleteMany({ where: { entityId: createdTxId } });
    }
    if (targetAccountId) {
      await prisma.savingsAccount.update({
        where: { id: targetAccountId },
        data: { balance: originalBalance },
      });
    }
    await prisma.$disconnect();
  });

  it("rejects withdrawal from statutory Simpanan Pokok / Simpanan Wajib (Permenkop compliance)", async () => {
    const oza = await prisma.user.findUniqueOrThrow({ where: { email: "oza.hotama@kodrati.id" } });
    const pokok = await prisma.savingsAccount.findFirstOrThrow({
      where: { userId: oza.id, accountType: "SIMPANAN_POKOK" },
    });

    await expect(
      executeMemberTransaction({
        idempotencyKey: `vitest-block-${Date.now()}`,
        userId: oza.id,
        accountId: pokok.id,
        txType: "TABUNGAN_TARIK",
        direction: "DEBIT",
        amount: 50000,
        paymentChannel: "BANK_TRANSFER",
        title: "Coba Tarik Simpanan Pokok",
        description: "Harus ditolak regulasi",
        actorName: oza.fullName,
        actorRole: "ANGGOTA",
      })
    ).rejects.toThrow(/Modal Sendiri/i);
    await expect(
      executeMemberTransaction({
        idempotencyKey: `vitest-pokok-dup-${Date.now()}`,
        userId: oza.id,
        accountId: pokok.id,
        txType: "SIMPANAN_POKOK",
        direction: "CREDIT",
        amount: 25000,
        paymentChannel: "VA_BCA",
        title: "Coba Setor Simpanan Pokok Kedua Kali",
        description: "Harus ditolak karena sekali bayar",
        actorName: oza.fullName,
        actorRole: "ANGGOTA",
      })
    ).rejects.toThrow(/sekali saja/i);

    const wajib = await prisma.savingsAccount.findFirstOrThrow({
      where: { userId: oza.id, accountType: "SIMPANAN_WAJIB" },
    });
    await expect(
      executeMemberTransaction({
        idempotencyKey: `vitest-wajib-invalid-${Date.now()}`,
        userId: oza.id,
        accountId: wajib.id,
        txType: "SIMPANAN_WAJIB",
        direction: "CREDIT",
        amount: 15000,
        paymentChannel: "VA_BCA",
        title: "Coba Setor Simpanan Wajib Bukan Kelipatan 10rb",
        description: "Harus ditolak",
        actorName: oza.fullName,
        actorRole: "ANGGOTA",
      })
    ).rejects.toThrow(/10\.000/i);
  });

  it("rejects TRANSFER without targetAccountId and mismatched accountType deposits", async () => {
    const oza = await prisma.user.findUniqueOrThrow({ where: { email: "oza.hotama@kodrati.id" } });
    const tab = await prisma.savingsAccount.findFirstOrThrow({
      where: { userId: oza.id, accountType: "TABUNGAN_ANGGOTA" },
    });

    await expect(
      executeMemberTransaction({
        idempotencyKey: `vitest-transfer-missing-target-${Date.now()}`,
        userId: oza.id,
        accountId: tab.id,
        txType: "TRANSFER",
        direction: "DEBIT",
        amount: 50000,
        paymentChannel: "INTERNAL_POS",
        title: "Transfer tanpa tujuan",
        description: "Harus ditolak",
        actorName: oza.fullName,
        actorRole: "ANGGOTA",
      })
    ).rejects.toThrow(/tujuan wajib dipilih/i);

    await expect(
      executeMemberTransaction({
        idempotencyKey: `vitest-wrong-account-${Date.now()}`,
        userId: oza.id,
        accountId: tab.id,
        txType: "SIMPANAN_WAJIB",
        direction: "CREDIT",
        amount: 250000,
        paymentChannel: "VA_BCA",
        title: "Setoran salah pos",
        description: "Harus ditolak",
        actorName: oza.fullName,
        actorRole: "ANGGOTA",
      })
    ).rejects.toThrow(/Simpanan Wajib/i);
  });

  it("executes atomic deposit with idempotency deduplication and balanced ledger entries", async () => {
    const oza = await prisma.user.findUniqueOrThrow({ where: { email: "oza.hotama@kodrati.id" } });
    const tab = await prisma.savingsAccount.findFirstOrThrow({
      where: { userId: oza.id, accountType: "TABUNGAN_KESEHATAN" },
    });
    targetAccountId = tab.id;
    originalBalance = tab.balance;

    const first = await executeMemberTransaction({
      idempotencyKey: testIdempotencyKey,
      userId: oza.id,
      accountId: tab.id,
      txType: "TABUNGAN_SETOR",
      direction: "CREDIT",
      amount: 100000,
      paymentChannel: "VA_BCA",
      title: "Test Setor Kesehatan",
      description: "Automated integration test",
      actorName: oza.fullName,
      actorRole: "ANGGOTA",
    });

    expect(first.deduplicated).toBe(false);
    createdTxId = first.transaction.id;

    // Duplicate retry with same idempotencyKey MUST NOT double-credit!
    const second = await executeMemberTransaction({
      idempotencyKey: testIdempotencyKey,
      userId: oza.id,
      accountId: tab.id,
      txType: "TABUNGAN_SETOR",
      direction: "CREDIT",
      amount: 100000,
      paymentChannel: "VA_BCA",
      title: "Test Setor Kesehatan",
      description: "Automated integration test retry",
      actorName: oza.fullName,
      actorRole: "ANGGOTA",
    });

    expect(second.deduplicated).toBe(true);
    const updatedAcc = await prisma.savingsAccount.findUniqueOrThrow({ where: { id: tab.id } });
    expect(updatedAcc.balance).toBe(originalBalance + 100000);
  });
});

describe("Design System Token Discipline (PROMPT §1.B P4)", () => {
  function collectTsxFiles(dir: string): string[] {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...collectTsxFiles(full));
      else if (entry.name.endsWith(".tsx")) out.push(full);
    }
    return out;
  }

  it("declares Tailwind v4 @theme semantic KODRATI color tokens in globals.css", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf8");
    expect(css).toContain("@theme {");
    for (const token of [
      "--color-kodrati-navy",
      "--color-kodrati-blue",
      "--color-kodrati-crimson",
      "--color-kodrati-amber",
      "--color-kodrati-gold",
      "--color-kodrati-canvas",
    ]) {
      expect(css).toContain(token);
    }
  });

  it("contains zero hardcoded hex classes or inline hex literals in TSX components and pages", () => {
    const files = [
      ...collectTsxFiles(path.join(process.cwd(), "src/components")),
      ...collectTsxFiles(path.join(process.cwd(), "src/app")),
    ];
    expect(files.length).toBeGreaterThan(20);
    const violations: string[] = [];
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      if (/\[#[0-9a-fA-F]{3,8}\]/.test(content) || /#[0-9a-fA-F]{6}\b/.test(content)) {
        violations.push(path.relative(process.cwd(), file));
      }
    }
    expect(violations).toEqual([]);
  });
});
