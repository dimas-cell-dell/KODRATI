import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterAll } from "vitest";
import {
  ADMIN_CARD_FEE_AMOUNT,
  buildServiceOrderLedgerEntries,
  buildStoreOrderLedgerEntries,
  calculateKoinMerahPutihExchange,
  calculateMarginSensitivity,
  calculateSHUEstimate,
  computeCollateralCoverageRatio,
  evaluateArrearsStatus,
  getEffectiveRetailPrice,
  getMemberTier,
  isValidEvidencePhotoUrl,
  isValidOpaqueQrToken,
  KOIN_MERAH_PUTIH_POINTS_RATE,
  MEMBER_TIER_LIST,
  MEMBER_TIERS,
  REWARD_CATALOG,
  SHU_ALLOCATION_EXAMPLE,
  SHU_BASELINE_EXAMPLE,
  SIMPANAN_POKOK_AMOUNT,
  SIMPANAN_WAJIB_ANNUAL_AMOUNT,
  SIMPANAN_WAJIB_MONTHLY_AMOUNT,
  validateDoubleEntry,
  validateLogisticsStepTransition,
  validateProductPromotion,
  validateServicePublish,
  validateStageEvidence,
  validateStageTransition,
} from "@/lib/domain";
import { formatPoints, formatRupiah, parseForgivingRupiah } from "@/lib/format";
import {
  canAccessPortal,
  canExecuteAdminMutation,
  canExecuteSpiMutation,
  canVerifyKtaQr,
  decodeSession,
  encodeSession,
  generateOpaqueQrToken,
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

describe("4-Tier Cooperative Membership & Collateral Coverage (2–5%)", () => {
  it("defines 4 official tiers (Classic, Silver, Gold, Platinum) without 'deposito'", () => {
    expect(MEMBER_TIER_LIST.map((t) => t.code)).toEqual(["CLASSIC", "SILVER", "GOLD", "PLATINUM"]);
    expect(MEMBER_TIERS.CLASSIC.proposedCeiling).toBe(10_000_000);
    expect(MEMBER_TIERS.SILVER.proposedCeiling).toBe(25_000_000);
    expect(MEMBER_TIERS.GOLD.proposedCeiling).toBe(50_000_000);
    expect(MEMBER_TIERS.PLATINUM.proposedCeiling).toBe(100_000_000);

    // Collateral coverage ratios: Gold = 1jt/50jt (2%), Platinum = 5jt/100jt (5%)
    expect(computeCollateralCoverageRatio(MEMBER_TIERS.GOLD.collateralAmount, MEMBER_TIERS.GOLD.proposedCeiling)).toBe(2);
    expect(computeCollateralCoverageRatio(MEMBER_TIERS.PLATINUM.collateralAmount, MEMBER_TIERS.PLATINUM.proposedCeiling)).toBe(5);
    expect(MEMBER_TIERS.GOLD.coverageRatio).toBe(2);
    expect(MEMBER_TIERS.PLATINUM.coverageRatio).toBe(5);

    // Zero occurrence of "deposito" in tier specs
    const serialized = JSON.stringify(MEMBER_TIERS).toLowerCase();
    expect(serialized).not.toContain("deposito");
    expect(serialized).toContain("penempatan jaminan");
    expect(getMemberTier("UNKNOWN").code).toBe("CLASSIC");
  });
});

describe("6-Month Arrears & Force Majeure Evaluation (UU 25/1992 — Zero 'Hangus')", () => {
  it("evaluates months 0..6 accurately with and without force majeure", () => {
    const m0 = evaluateArrearsStatus(0, false, 145_000);
    expect(m0.status).toBe("AKTIF");
    expect(m0.forfeitedRights).toEqual([]);
    expect(m0.protectedSavingsAmount).toBe(145_000);

    const m2 = evaluateArrearsStatus(2, false, 145_000);
    expect(m2.status).toBe("AKTIF");
    expect(m2.stageLabel).toContain("Bulan 1–2");

    const m4 = evaluateArrearsStatus(4, false, 145_000);
    expect(m4.status).toBe("PERINGATAN");
    expect(m4.stageLabel).toContain("Bulan 3–5");

    // Month 6 WITH verified force majeure: stays active under relief, no forfeited rights
    const m6Relief = evaluateArrearsStatus(6, true, 145_000);
    expect(m6Relief.status).toBe("AKTIF_KERINGANAN");
    expect(m6Relief.forfeitedRights).toEqual([]);
    expect(m6Relief.protectedSavingsAmount).toBe(145_000);

    // Month 6 WITHOUT force majeure: Passive, rights forfeited, savings STILL protected & returned
    const m6Passive = evaluateArrearsStatus(6, false, 145_000);
    expect(m6Passive.status).toBe("PASIF");
    expect(m6Passive.forfeitedRights).toEqual([
      "SHU tahun berjalan",
      "Hak suara di Rapat Anggota",
      "Akses tier, promo, dan diskon",
      "Biaya administrasi Rp15.000",
    ]);
    expect(m6Passive.protectedSavingsAmount).toBe(145_000);
    expect(m6Passive.canReactivate).toBe(true);
    expect(m6Passive.canSubmitObjection).toBe(true);

    // Strict UU 25/1992 compliance: NEVER use the word "hangus"
    const allResultsText = JSON.stringify([m0, m2, m4, m6Relief, m6Passive]).toLowerCase();
    expect(allResultsText).not.toContain("hangus");
  });
});

describe("SHU Estimator (Exact Slide 30 & Demo 1 Verification)", () => {
  it("computes exact Rp 250.000 baseline and Rp 256.233 after Rp 187.000 purchase", () => {
    // Verify 6 official portions sum to 100%
    const sumPct = SHU_ALLOCATION_EXAMPLE.reduce((s, p) => s + p.percent, 0);
    expect(sumPct).toBe(100);

    // Baseline: Rp 6.000.000 volume + Rp 145.000 modal -> Rp 200.000 + Rp 50.000 = Rp 250.000
    const baseline = calculateSHUEstimate({
      memberModalSendiri: 145_000,
      totalKoperasiModalSendiri: SHU_BASELINE_EXAMPLE.totalKoperasiModalSendiri,
      memberTransactionVolume: 6_000_000,
      totalKoperasiTransactionVolume: SHU_BASELINE_EXAMPLE.totalKoperasiTransactionVolume,
      shuNetPool: SHU_BASELINE_EXAMPLE.shuNetPool,
    });
    expect(baseline.memberJasaUsaha).toBe(200_000);
    expect(baseline.memberJasaModal).toBe(50_000);
    expect(baseline.totalEstimatedSHU).toBe(250_000);

    // Demo 1 Checkout: +Rp 187.000 (Madu Rp 135rb + Sambal Roa Rp 52rb) -> Rp 6.187.000
    const afterDemo1 = calculateSHUEstimate({
      memberModalSendiri: 145_000,
      totalKoperasiModalSendiri: SHU_BASELINE_EXAMPLE.totalKoperasiModalSendiri,
      memberTransactionVolume: 6_187_000,
      totalKoperasiTransactionVolume: SHU_BASELINE_EXAMPLE.totalKoperasiTransactionVolume,
      shuNetPool: SHU_BASELINE_EXAMPLE.shuNetPool,
    });
    expect(afterDemo1.memberJasaUsaha).toBe(206_233);
    expect(afterDemo1.memberJasaModal).toBe(50_000);
    expect(afterDemo1.totalEstimatedSHU).toBe(256_233);
  });
});

describe("3-Tier Regional Product Curation & Member Service License Validation", () => {
  it("enforces Kota -> Provinsi -> Nasional product escalation and mandatory revision feedback", () => {
    // Pembina / Anggota / SPI are strictly blocked
    expect(
      validateProductPromotion({
        currentStatus: "MENUNGGU_KURASI",
        targetStatus: "LOLOS_KOTA",
        actorRoles: ["PEMBINA"],
      }).allowed
    ).toBe(false);
    expect(
      validateProductPromotion({
        currentStatus: "MENUNGGU_KURASI",
        targetStatus: "LOLOS_KOTA",
        actorRoles: ["ANGGOTA"],
      }).allowed
    ).toBe(false);

    // Returning for revision requires >= 10 char feedback
    expect(
      validateProductPromotion({
        currentStatus: "MENUNGGU_KURASI",
        targetStatus: "PERLU_PERBAIKAN",
        actorRoles: ["PENGELOLA_KOTA"],
        feedback: "kurang",
      }).allowed
    ).toBe(false);

    expect(
      validateProductPromotion({
        currentStatus: "MENUNGGU_KURASI",
        targetStatus: "PERLU_PERBAIKAN",
        actorRoles: ["PENGELOLA_KOTA"],
        feedback: "Tambahkan nomor P-IRT dan tanggal kedaluwarsa di kemasan depan.",
      }).allowed
    ).toBe(true);

    // Pengelola Kota approves to Toko Kota
    const kotaApprove = validateProductPromotion({
      currentStatus: "MENUNGGU_KURASI",
      targetStatus: "LOLOS_KOTA",
      actorRoles: ["PENGELOLA_KOTA"],
    });
    expect(kotaApprove.allowed).toBe(true);
    expect(kotaApprove.nextStoreTier).toBe("KOTA");

    // Pengelola Kota CANNOT promote directly to Provinsi
    expect(
      validateProductPromotion({
        currentStatus: "LOLOS_KOTA",
        targetStatus: "TAMPIL_PROVINSI",
        actorRoles: ["PENGELOLA_KOTA"],
      }).allowed
    ).toBe(false);

    // Pengelola Provinsi promotes LOLOS_KOTA -> TAMPIL_PROVINSI
    const provPromote = validateProductPromotion({
      currentStatus: "LOLOS_KOTA",
      targetStatus: "TAMPIL_PROVINSI",
      actorRoles: ["PENGELOLA_PROVINSI"],
    });
    expect(provPromote.allowed).toBe(true);
    expect(provPromote.nextStoreTier).toBe("PROVINSI");

    // Pengelola Provinsi CANNOT promote directly to Nasional
    expect(
      validateProductPromotion({
        currentStatus: "TAMPIL_PROVINSI",
        targetStatus: "TAMPIL_NASIONAL",
        actorRoles: ["PENGELOLA_PROVINSI"],
      }).allowed
    ).toBe(false);

    // Pengelola Nasional promotes TAMPIL_PROVINSI -> TAMPIL_NASIONAL
    const nasPromote = validateProductPromotion({
      currentStatus: "TAMPIL_PROVINSI",
      targetStatus: "TAMPIL_NASIONAL",
      actorRoles: ["PENGELOLA_NASIONAL"],
    });
    expect(nasPromote.allowed).toBe(true);
    expect(nasPromote.nextStoreTier).toBe("NASIONAL");
  });

  it("enforces mandatory PPIU verification for Umroh and valid business license for other services", () => {
    expect(
      validateServicePublish({
        category: "UMROH",
        licenseType: "Izin PPIU",
        licenseNumber: "PPIU-842-2025",
        isPpiuVerified: false,
      }).valid
    ).toBe(false);

    expect(
      validateServicePublish({
        category: "UMROH",
        licenseType: "Izin PPIU Kemenag RI",
        licenseNumber: "PPIU-842-2025",
        isPpiuVerified: true,
      }).valid
    ).toBe(true);

    expect(
      validateServicePublish({
        category: "TRAVEL",
        licenseType: "BPW",
        licenseNumber: "",
      }).valid
    ).toBe(false);

    expect(
      validateServicePublish({
        category: "EO",
        licenseType: "NIB MICE",
        licenseNumber: "NIB-02202499",
      }).valid
    ).toBe(true);
  });
});

describe("Non-PII Opaque QR Token & Double-Entry Cooperative Bookkeeping", () => {
  it("generates opaque QR tokens free of PII and rejects plaintext JSON payloads", () => {
    const token = generateOpaqueQrToken();
    expect(isValidOpaqueQrToken(token)).toBe(true);
    expect(token.startsWith("KDRQ-")).toBe(true);
    expect(token).not.toContain("Oza");
    expect(token).not.toContain("KK-2027");

    // Reject old plaintext JSON PII payloads
    expect(
      isValidOpaqueQrToken(JSON.stringify({ memberNo: "KK-2027-000001", name: "Oza Hotama" }))
    ).toBe(false);

    // RBAC check for QR resolution
    expect(canVerifyKtaQr(["ANGGOTA"])).toBe(false);
    expect(canVerifyKtaQr(["PEMBINA"])).toBe(false);
    expect(canVerifyKtaQr(["PENGELOLA_KOTA"])).toBe(true);
    expect(canVerifyKtaQr(["PENGELOLA_PROVINSI"])).toBe(true);
    expect(canVerifyKtaQr(["PENGELOLA_NASIONAL"])).toBe(true);
  });

  it("builds balanced double-entry journals for Titip Jual, Beli Putus, and Fasilitasi Jasa", () => {
    const titipJual = buildStoreOrderLedgerEntries({
      orderNumber: "PSN-001",
      cooperationScheme: "TITIP_JUAL",
      totalAmount: 187_000,
      commissionAmount: 18_700,
      hppTotal: 147_000,
      paymentMethod: "QRIS",
    });
    const tjCheck = validateDoubleEntry(titipJual);
    expect(tjCheck.valid).toBe(true);
    expect(tjCheck.totalDebit).toBe(187_000);
    expect(titipJual.some((e) => e.accountCode === "4102")).toBe(true); // Komisi Titip Jual
    expect(titipJual.some((e) => e.accountCode === "2105")).toBe(true); // Utang UMKM

    const beliPutus = buildStoreOrderLedgerEntries({
      orderNumber: "PSN-002",
      cooperationScheme: "BELI_PUTUS",
      totalAmount: 112_000,
      commissionAmount: 0,
      hppTotal: 84_000,
      paymentMethod: "VA_MANDIRI",
    });
    const bpCheck = validateDoubleEntry(beliPutus);
    expect(bpCheck.valid).toBe(true);
    expect(bpCheck.totalDebit).toBe(196_000); // 112k revenue + 84k COGS
    expect(beliPutus.some((e) => e.accountCode === "4101")).toBe(true);
    expect(beliPutus.some((e) => e.accountCode === "5101")).toBe(true);

    const jasa = buildServiceOrderLedgerEntries({
      orderCode: "JSA-001",
      amount: 650_000,
      commissionAmount: 65_000,
      paymentMethod: "QRIS",
    });
    const jasaCheck = validateDoubleEntry(jasa);
    expect(jasaCheck.valid).toBe(true);
    expect(jasaCheck.totalDebit).toBe(650_000);
    expect(jasa.some((e) => e.accountCode === "4103")).toBe(true); // Komisi Jasa SHU
    expect(jasa.some((e) => e.accountCode === "2106")).toBe(true); // Hak Penyedia Jasa
  });
});

describe("5-Stage Trade Control, Logistics & Segregation of Duties (Preserved)", () => {
  it("enforces sequential transitions, SoD, and mandatory photo evidence", () => {
    const samplePhoto = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQg=";
    expect(isValidEvidencePhotoUrl(samplePhoto)).toBe(true);
    expect(isValidEvidencePhotoUrl("https://evil.example/x.jpg")).toBe(false);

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
        nextStage: "QC_RECEIPT",
        actorId: "pembina-1",
        actorRoles: ["PEMBINA"],
      }).allowed
    ).toBe(false);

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
  });

  it("calculates margin sensitivity and session/portal RBAC boundaries", () => {
    const trading = calculateMarginSensitivity({
      revenue: 100_000_000,
      baseHpp: 80_000_000,
      baseLogistics: 5_000_000,
      hppDeltaPct: 10,
      logisticsDeltaPct: 0,
      revenueModel: "TRADING_MARGIN",
    });
    expect(trading.netContribution).toBe(7_000_000);

    const token = encodeSession({ userId: "user-1", activePortal: "anggota" });
    expect(decodeSession(token)).toEqual({ userId: "user-1", activePortal: "anggota" });
    expect(decodeSession(`${token}tampered`)).toBeNull();

    expect(canAccessPortal(["PENGELOLA_KOTA"], "admin")).toBe(true);
    expect(canExecuteAdminMutation(["PENGELOLA_KOTA"])).toBe(true);
    expect(canExecuteAdminMutation(["PEMBINA"])).toBe(false);
    expect(canExecuteSpiMutation(["SPI"])).toBe(true);
    expect(canExecuteSpiMutation(["PENGURUS_PUSAT"])).toBe(false);

    expect(getEffectiveRetailPrice(85000, 10)).toBe(76500);
    expect(REWARD_CATALOG.length).toBeGreaterThanOrEqual(4);
    expect(SIMPANAN_POKOK_AMOUNT).toBe(25_000);
    expect(SIMPANAN_WAJIB_MONTHLY_AMOUNT).toBe(10_000);
    expect(SIMPANAN_WAJIB_ANNUAL_AMOUNT).toBe(120_000);
    expect(ADMIN_CARD_FEE_AMOUNT).toBe(15_000);
    expect(KOIN_MERAH_PUTIH_POINTS_RATE).toBe(100);
    expect(calculateKoinMerahPutihExchange(5)).toEqual({ valid: true, koinQty: 5, pointsCost: 500 });
  });
});

describe("Live SQLite Cooperative Ledger & Non-Bank Compliance Integration", () => {
  const testIdempotencyKey = `vitest-wajib-${Date.now()}`;
  let createdTxId: string | null = null;
  let originalBalance = 0;
  let wajibAccountId = "";

  afterAll(async () => {
    if (createdTxId) {
      await prisma.savingsTransaction.deleteMany({ where: { id: createdTxId } });
      await prisma.auditLog.deleteMany({ where: { entityId: createdTxId } });
    }
    if (wajibAccountId) {
      await prisma.savingsAccount.update({
        where: { id: wajibAccountId },
        data: { balance: originalBalance },
      });
    }
    await prisma.$disconnect();
  });

  it("blocks retired banking transactions (TABUNGAN_TARIK, TABUNGAN_SETOR, TRANSFER) per Permenkop UKM", async () => {
    const oza = await prisma.user.findUniqueOrThrow({ where: { email: "oza.hotama@kodrati.id" } });
    const pokok = await prisma.savingsAccount.findFirstOrThrow({
      where: { userId: oza.id, accountType: "SIMPANAN_POKOK" },
    });

    await expect(
      executeMemberTransaction({
        idempotencyKey: `vitest-block-tarik-${Date.now()}`,
        userId: oza.id,
        accountId: pokok.id,
        txType: "TABUNGAN_TARIK",
        direction: "DEBIT",
        amount: 50000,
        paymentChannel: "BANK_TRANSFER",
        title: "Coba Tarik Tabungan",
        description: "Harus ditolak regulasi",
        actorName: oza.fullName,
        actorRole: "ANGGOTA",
      })
    ).rejects.toThrow(/Koperasi Pemasaran Multi Pihak/i);

    await expect(
      executeMemberTransaction({
        idempotencyKey: `vitest-block-transfer-${Date.now()}`,
        userId: oza.id,
        accountId: pokok.id,
        txType: "TRANSFER",
        direction: "DEBIT",
        amount: 50000,
        paymentChannel: "VA_BCA",
        title: "Coba Transfer Tabungan",
        description: "Harus ditolak regulasi",
        actorName: oza.fullName,
        actorRole: "ANGGOTA",
      })
    ).rejects.toThrow(/Koperasi Pemasaran Multi Pihak/i);

    // Duplicate Simpanan Pokok must fail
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
  });

  it("executes atomic Simpanan Wajib deposit with idempotency deduplication", async () => {
    const oza = await prisma.user.findUniqueOrThrow({ where: { email: "oza.hotama@kodrati.id" } });
    const wajib = await prisma.savingsAccount.findFirstOrThrow({
      where: { userId: oza.id, accountType: "SIMPANAN_WAJIB" },
    });
    wajibAccountId = wajib.id;
    originalBalance = wajib.balance;

    const first = await executeMemberTransaction({
      idempotencyKey: testIdempotencyKey,
      userId: oza.id,
      accountId: wajib.id,
      txType: "SIMPANAN_WAJIB",
      direction: "CREDIT",
      amount: 10000,
      paymentChannel: "VA_MANDIRI",
      title: "Test Iuran Simpanan Wajib",
      description: "Automated integration test",
      actorName: oza.fullName,
      actorRole: "ANGGOTA",
    });

    expect(first.deduplicated).toBe(false);
    createdTxId = first.transaction.id;

    // Duplicate retry with same idempotencyKey MUST NOT double-credit
    const second = await executeMemberTransaction({
      idempotencyKey: testIdempotencyKey,
      userId: oza.id,
      accountId: wajib.id,
      txType: "SIMPANAN_WAJIB",
      direction: "CREDIT",
      amount: 10000,
      paymentChannel: "VA_MANDIRI",
      title: "Test Iuran Simpanan Wajib Retry",
      description: "Automated integration test retry",
      actorName: oza.fullName,
      actorRole: "ANGGOTA",
    });

    expect(second.deduplicated).toBe(true);
    const updatedAcc = await prisma.savingsAccount.findUniqueOrThrow({ where: { id: wajib.id } });
    expect(updatedAcc.balance).toBe(originalBalance + 10000);
  });
});

describe("Design System Token Discipline & Regulatory Copy Guardrails", () => {
  function collectTsxFiles(dir: string): string[] {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...collectTsxFiles(full));
      else if (entry.name.endsWith(".tsx")) out.push(full);
    }
    return out;
  }

  it("declares Tailwind v4 @theme semantic KODRATI color tokens and 4-tier e-KTA classes in globals.css", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf8");
    expect(css).toContain("@theme {");
    for (const token of [
      "--color-kodrati-navy",
      "--color-kodrati-blue",
      "--color-kodrati-crimson",
      "--color-kodrati-amber",
      "--color-kodrati-gold",
      "--color-kodrati-canvas",
      ".kta-card-classic",
      ".kta-card-silver",
      ".kta-card-gold",
      ".kta-card-platinum",
      ".kta-card-back",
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

  it("never uses the prohibited word 'hangus' in cooperative domain or UI files", () => {
    const files = [
      path.join(process.cwd(), "src/lib/domain.ts"),
      path.join(process.cwd(), "src/lib/ledger.ts"),
      ...collectTsxFiles(path.join(process.cwd(), "src/components")),
    ];
    const violations: string[] = [];
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8").toLowerCase();
      if (/\bhangus\b/.test(content)) {
        violations.push(path.relative(process.cwd(), file));
      }
    }
    expect(violations).toEqual([]);
  });
});
