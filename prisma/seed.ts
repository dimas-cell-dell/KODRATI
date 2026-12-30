import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database Koperasi Pemasaran Multi Pihak KODRATI (Konsep Berjenjang 3 Tingkat)...");

  // Clean existing seed data in dependency order
  await prisma.auditLog.deleteMany();
  await prisma.privacyRequest.deleteMany();
  await prisma.message.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditFinding.deleteMany();
  await prisma.riskItem.deleteMany();
  await prisma.conflictOfInterestDeclaration.deleteMany();
  await prisma.governanceVote.deleteMany();
  await prisma.governanceProposal.deleteMany();
  await prisma.eventRegistration.deleteMany();
  await prisma.programEvent.deleteMany();
  await prisma.projectParticipation.deleteMany();
  await prisma.crowdfundingProject.deleteMany();
  await prisma.forceMajeureClaim.deleteMany();
  await prisma.founderDecisionState.deleteMany();
  await prisma.serviceOrder.deleteMany();
  await prisma.memberService.deleteMany();
  await prisma.orderStageControl.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.capitalInstrument.deleteMany();
  await prisma.ledgerEntry.deleteMany();
  await prisma.savingsTransaction.deleteMany();
  await prisma.savingsAccount.deleteMany();
  await prisma.roleAssignment.deleteMany();
  await prisma.memberProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.regionalUnit.deleteMany();

  // 1. Hirarki Wilayah 3 Tingkat (Nasional -> Provinsi -> Kota/Kabupaten)
  const hq = await prisma.regionalUnit.create({
    data: {
      code: "KDR-NAS",
      name: "Kantor Pusat KODRATI (Nasional)",
      level: "NASIONAL",
      storeName: "Toko Nasional KODRATI",
      partnerLiaisonLevel: "DPP",
      province: "DKI Jakarta",
      city: "Jakarta Selatan",
      address: "Jl. Sultan Agung No. 9, RT.1/RW.1, Guntur, Setiabudi, Jakarta Selatan 12980",
      isHeadquarters: true,
    },
  });

  const provDki = await prisma.regionalUnit.create({
    data: {
      code: "KDR-PROV-DKI",
      name: "Koordinator Wilayah DKI Jakarta",
      level: "PROVINSI",
      parentId: hq.id,
      storeName: "Toko Provinsi DKI Jakarta",
      partnerLiaisonLevel: "DPD",
      province: "DKI Jakarta",
      city: "Jakarta Pusat",
      address: "Jl. Medan Merdeka Selatan No. 18, Gambir, Jakarta Pusat 10110",
    },
  });

  const provJabar = await prisma.regionalUnit.create({
    data: {
      code: "KDR-PROV-JB",
      name: "Koordinator Wilayah Jawa Barat",
      level: "PROVINSI",
      parentId: hq.id,
      storeName: "Toko Provinsi Jawa Barat",
      partnerLiaisonLevel: "DPD",
      province: "Jawa Barat",
      city: "Bandung",
      address: "Jl. Asia Afrika No. 112, Sumur Bandung, Kota Bandung 40111",
    },
  });

  const provJatim = await prisma.regionalUnit.create({
    data: {
      code: "KDR-PROV-JT",
      name: "Koordinator Wilayah Jawa Timur",
      level: "PROVINSI",
      parentId: hq.id,
      storeName: "Toko Provinsi Jawa Timur",
      partnerLiaisonLevel: "DPD",
      province: "Jawa Timur",
      city: "Surabaya",
      address: "Jl. Basuki Rahmat No. 88, Genteng, Kota Surabaya 60271",
    },
  });

  const kotaJaksel = await prisma.regionalUnit.create({
    data: {
      code: "KDR-KOTA-JKS",
      name: "Cabang Kota Jakarta Selatan",
      level: "KOTA",
      parentId: provDki.id,
      storeName: "Toko Kota Jakarta Selatan",
      partnerLiaisonLevel: "DPC",
      isPilotCity: true,
      province: "DKI Jakarta",
      city: "Jakarta Selatan",
      address: "Jl. Tebet Raya No. 44, Tebet, Kota Jakarta Selatan 12810",
    },
  });

  const kotaBandung = await prisma.regionalUnit.create({
    data: {
      code: "KDR-KOTA-BDG",
      name: "Cabang Kota Bandung",
      level: "KOTA",
      parentId: provJabar.id,
      storeName: "Toko Kota Bandung",
      partnerLiaisonLevel: "DPC",
      province: "Jawa Barat",
      city: "Bandung",
      address: "Jl. Braga No. 72, Sumur Bandung, Kota Bandung 40111",
    },
  });

  await prisma.regionalUnit.create({
    data: {
      code: "KDR-KOTA-SBY",
      name: "Cabang Kota Surabaya",
      level: "KOTA",
      parentId: provJatim.id,
      storeName: "Toko Kota Surabaya",
      partnerLiaisonLevel: "DPC",
      province: "Jawa Timur",
      city: "Surabaya",
      address: "Jl. Tunjungan No. 55, Genteng, Kota Surabaya 60275",
    },
  });

  const cardExpiry = new Date("2028-12-31T23:59:59+07:00");

  // 2. Demo Users & Organizational Roster (6 Demo Profiles + Producers/Directors)
  const oza = await prisma.user.create({
    data: {
      email: "oza.hotama@kodrati.id",
      passwordHash: "demo-oza-2027",
      fullName: "Oza Hotama",
      phone: "0812-8890-1123",
      avatarInitials: "OH",
      memberProfile: {
        create: {
          memberNumber: "KK-2027-000001",
          status: "ACTIVE",
          stakeholderGroup: "PENGOLAH_UMKM",
          regionalUnitId: kotaJaksel.id,
          joinedAt: new Date("2026-01-12T08:00:00+07:00"),
          tierLevel: "CLASSIC",
          qrOpaqueToken: "KDRQ-9f4a2c8e1b7d40a1e63f8c29b50d7e12",
          cardValidUntil: cardExpiry,
          adminCardFeePaid: true,
          adminCardFeeAllocation: "ADMIN_KARTU",
          collateralPlacementAmount: 0,
          arrearsMonths: 0,
          forceMajeureActive: false,
          annualTransactionVolume: 6000000, // Baseline SHU Rp250.000 (Jasa Usaha Rp200rb + Jasa Modal Rp50rb)
          pointsBalance: 2450,
          koinMerahPutih: 12,
          nikMasked: "3174••••••••4123",
          npwpMasked: "09.421.•••.8-011.000",
          bankName: "Bank Mandiri",
          bankAccountMasked: "124-00-••••-8891",
          pdpConsentAt: new Date("2026-01-12T08:05:00+07:00"),
          pdpMarketingOptIn: true,
          kycVerified: true,
        },
      },
      roles: {
        create: [
          {
            role: "ANGGOTA",
            regionalUnitId: kotaJaksel.id,
            title: "Anggota Aktif — Kelompok D (Pengolah & UMKM)",
            isPrimary: true,
          },
        ],
      },
    },
  });

  const pengelolaKota = await prisma.user.create({
    data: {
      email: "kota.jaksel@kodrati.id",
      passwordHash: "demo-kota-2027",
      fullName: "Rina Wulandari",
      phone: "0812-3344-5510",
      avatarInitials: "RW",
      memberProfile: {
        create: {
          memberNumber: "KK-2027-000011",
          status: "ACTIVE",
          stakeholderGroup: "PEMASOK_PEDAGANG",
          regionalUnitId: kotaJaksel.id,
          joinedAt: new Date("2026-01-05T08:00:00+07:00"),
          tierLevel: "SILVER",
          qrOpaqueToken: "KDRQ-3a8e19f02d6c4b77a91e5d38f20c4a61",
          cardValidUntil: cardExpiry,
          adminCardFeePaid: true,
          annualTransactionVolume: 9200000,
          pointsBalance: 4100,
          nikMasked: "3174••••••••0011",
          bankName: "Bank Mandiri",
          bankAccountMasked: "124-00-••••-3311",
          pdpConsentAt: new Date("2026-01-05T08:10:00+07:00"),
          kycVerified: true,
        },
      },
      roles: {
        create: [
          {
            role: "PENGELOLA_KOTA",
            regionalUnitId: kotaJaksel.id,
            title: "Pengelola Kota — Cabang Jakarta Selatan",
            isPrimary: true,
          },
          { role: "ANGGOTA", regionalUnitId: kotaJaksel.id, title: "Anggota Aktif" },
        ],
      },
    },
  });

  await prisma.user.create({
    data: {
      email: "provinsi.dki@kodrati.id",
      passwordHash: "demo-provinsi-2027",
      fullName: "Hendra Kusuma",
      phone: "0811-7766-2290",
      avatarInitials: "HK",
      memberProfile: {
        create: {
          memberNumber: "KK-2027-000008",
          status: "ACTIVE",
          stakeholderGroup: "DISTRIBUTOR_JASA",
          regionalUnitId: provDki.id,
          joinedAt: new Date("2026-01-04T08:00:00+07:00"),
          tierLevel: "GOLD",
          qrOpaqueToken: "KDRQ-7c2f51d8e4a930b6c18f7e4a2d90b35c",
          cardValidUntil: cardExpiry,
          adminCardFeePaid: true,
          collateralPlacementAmount: 1000000,
          annualTransactionVolume: 14500000,
          pointsBalance: 6900,
          nikMasked: "3171••••••••0008",
          bankName: "Bank BCA",
          bankAccountMasked: "521-••••-0808",
          pdpConsentAt: new Date("2026-01-04T08:10:00+07:00"),
          kycVerified: true,
        },
      },
      roles: {
        create: [
          {
            role: "PENGELOLA_PROVINSI",
            regionalUnitId: provDki.id,
            title: "Pengelola Provinsi — Koordinator Wilayah DKI Jakarta",
            isPrimary: true,
          },
          { role: "ANGGOTA", regionalUnitId: provDki.id, title: "Anggota Aktif" },
        ],
      },
    },
  });

  const engeline = await prisma.user.create({
    data: {
      email: "engeline.kawilarang@kodrati.id",
      passwordHash: "demo-ketua-2027",
      fullName: "Engeline Kawilarang",
      phone: "0811-9001-2026",
      avatarInitials: "EK",
      memberProfile: {
        create: {
          memberNumber: "KK-2027-000002",
          status: "ACTIVE",
          stakeholderGroup: "PENGEMBANGAN_USAHA",
          regionalUnitId: hq.id,
          joinedAt: new Date("2026-01-02T08:00:00+07:00"),
          tierLevel: "PLATINUM",
          qrOpaqueToken: "KDRQ-1e9b47a3f5c82d60e3a71b94c8f20d4e",
          cardValidUntil: cardExpiry,
          adminCardFeePaid: true,
          collateralPlacementAmount: 5000000,
          annualTransactionVolume: 24000000,
          pointsBalance: 16800,
          nikMasked: "3174••••••••0001",
          npwpMasked: "01.100.•••.2-011.000",
          bankName: "Bank BCA",
          bankAccountMasked: "521-••••-0019",
          pdpConsentAt: new Date("2026-01-02T08:10:00+07:00"),
          kycVerified: true,
        },
      },
      roles: {
        create: [
          {
            role: "PENGELOLA_NASIONAL",
            regionalUnitId: hq.id,
            title: "Pengelola Nasional & Ketua Pengurus Pusat KODRATI",
            isPrimary: true,
          },
          { role: "PENGURUS_PUSAT", regionalUnitId: hq.id, title: "Ketua Koperasi Pusat KODRATI" },
          {
            role: "KEPALA_DIREKTORAT",
            directorate: "KEUANGAN_OPERASI",
            regionalUnitId: hq.id,
            title: "Koordinator Pengurus Eksekutif",
          },
          { role: "ANGGOTA", regionalUnitId: hq.id, title: "Anggota Pendiri" },
        ],
      },
    },
  });

  const suparmaji = await prisma.user.create({
    data: {
      email: "suparmaji.spi@kodrati.id",
      passwordHash: "demo-spi-2027",
      fullName: "S. Suparmaji",
      phone: "0811-9002-2026",
      avatarInitials: "SS",
      memberProfile: {
        create: {
          memberNumber: "KK-2027-000003",
          status: "ACTIVE",
          stakeholderGroup: "PENGEMBANGAN_USAHA",
          regionalUnitId: hq.id,
          joinedAt: new Date("2026-01-02T08:00:00+07:00"),
          tierLevel: "GOLD",
          qrOpaqueToken: "KDRQ-5d4c82b1e9a07f36c2d81e54a7b39f10",
          cardValidUntil: cardExpiry,
          adminCardFeePaid: true,
          collateralPlacementAmount: 1000000,
          annualTransactionVolume: 8500000,
          pointsBalance: 6400,
          nikMasked: "3171••••••••0002",
          bankName: "Bank BRI",
          bankAccountMasked: "0206-••••-1182",
          pdpConsentAt: new Date("2026-01-02T08:15:00+07:00"),
          kycVerified: true,
        },
      },
      roles: {
        create: [
          { role: "PENGAWAS", regionalUnitId: hq.id, title: "Ketua Pengawas Independen", isPrimary: true },
          { role: "SPI", regionalUnitId: hq.id, title: "Pimpinan Satuan Pengawas Internal (Independen)" },
          { role: "ANGGOTA", regionalUnitId: hq.id, title: "Anggota Aktif" },
        ],
      },
    },
  });

  const mitraLogistik = await prisma.user.create({
    data: {
      email: "logistik.nusantara@kodrati.id",
      passwordHash: "demo-logistik-2027",
      fullName: "Budi Santoso (Logistik Nusantara)",
      phone: "0813-7745-9088",
      avatarInitials: "BS",
      memberProfile: {
        create: {
          memberNumber: "KK-2027-000045",
          status: "ACTIVE",
          stakeholderGroup: "DISTRIBUTOR_JASA",
          regionalUnitId: kotaBandung.id,
          joinedAt: new Date("2026-01-20T09:00:00+07:00"),
          tierLevel: "GOLD",
          qrOpaqueToken: "KDRQ-8b1e63f4c2d95a07e4b28c61f3a90d72",
          cardValidUntil: cardExpiry,
          adminCardFeePaid: true,
          collateralPlacementAmount: 1000000,
          annualTransactionVolume: 11200000,
          pointsBalance: 5850,
          nikMasked: "3273••••••••7745",
          bankName: "Bank BNI",
          bankAccountMasked: "0844-••••-3310",
          pdpConsentAt: new Date("2026-01-20T09:10:00+07:00"),
          kycVerified: true,
        },
      },
      roles: {
        create: [
          {
            role: "MITRA_LOGISTIK",
            regionalUnitId: kotaBandung.id,
            title: "Mitra Distribusi & Armada (Kelompok C)",
            isPrimary: true,
          },
          { role: "ANGGOTA", regionalUnitId: kotaBandung.id, title: "Anggota Kelompok C — Distributor & Jasa" },
        ],
      },
    },
  });

  const produsenKopi = await prisma.user.create({
    data: {
      email: "kelompok.tani.gayo@kodrati.id",
      passwordHash: "demo-produsen-2027",
      fullName: "KUB Kopi Gayo Lestari",
      phone: "0812-6004-5521",
      avatarInitials: "KG",
      memberProfile: {
        create: {
          memberNumber: "KK-2027-000078",
          status: "ACTIVE",
          stakeholderGroup: "PRODUSEN",
          regionalUnitId: hq.id,
          joinedAt: new Date("2026-02-01T08:00:00+07:00"),
          tierLevel: "SILVER",
          qrOpaqueToken: "KDRQ-4f7a91c3e2b60d85a1c47f29e8b36d04",
          cardValidUntil: cardExpiry,
          adminCardFeePaid: true,
          annualTransactionVolume: 18000000,
          pointsBalance: 3200,
          nikMasked: "1104••••••••5521",
          bankName: "Bank BRI",
          bankAccountMasked: "0053-••••-9901",
          pdpConsentAt: new Date("2026-02-01T08:10:00+07:00"),
          kycVerified: true,
        },
      },
      roles: {
        create: [{ role: "ANGGOTA", regionalUnitId: hq.id, title: "Anggota Kelompok A — Produsen", isPrimary: true }],
      },
    },
  });

  const pemasokBeras = await prisma.user.create({
    data: {
      email: "tani.organik.cianjur@kodrati.id",
      passwordHash: "demo-pemasok-2027",
      fullName: "Sentra Padi Organik Cianjur",
      phone: "0815-2211-8800",
      avatarInitials: "SP",
      memberProfile: {
        create: {
          memberNumber: "KK-2027-000089",
          status: "ACTIVE",
          stakeholderGroup: "PEMASOK_PEDAGANG",
          regionalUnitId: kotaBandung.id,
          joinedAt: new Date("2026-02-05T08:00:00+07:00"),
          tierLevel: "GOLD",
          qrOpaqueToken: "KDRQ-6e3b28d4f1a97c52b8e04d16a9f35c87",
          cardValidUntil: cardExpiry,
          adminCardFeePaid: true,
          collateralPlacementAmount: 1000000,
          annualTransactionVolume: 15000000,
          pointsBalance: 7100,
          nikMasked: "3203••••••••8800",
          bankName: "Bank Mandiri",
          bankAccountMasked: "132-00-••••-5540",
          pdpConsentAt: new Date("2026-02-05T08:15:00+07:00"),
          kycVerified: true,
        },
      },
      roles: {
        create: [
          {
            role: "ANGGOTA",
            regionalUnitId: kotaBandung.id,
            title: "Anggota Kelompok B — Pemasok & Pedagang",
            isPrimary: true,
          },
        ],
      },
    },
  });

  const jermiaKeuangan = await prisma.user.create({
    data: {
      email: "jermia.keuangan@kodrati.id",
      passwordHash: "demo-keuangan-2027",
      fullName: "Jermia Eka Leksana",
      phone: "0811-8803-2026",
      avatarInitials: "JL",
      memberProfile: {
        create: {
          memberNumber: "KK-2027-000010",
          status: "ACTIVE",
          stakeholderGroup: "PENGEMBANGAN_USAHA",
          regionalUnitId: hq.id,
          joinedAt: new Date("2026-01-03T08:00:00+07:00"),
          tierLevel: "GOLD",
          qrOpaqueToken: "KDRQ-2c9d54a7b1e83f60d4c92a75e1b86f33",
          cardValidUntil: cardExpiry,
          adminCardFeePaid: true,
          collateralPlacementAmount: 1000000,
          annualTransactionVolume: 10000000,
          pointsBalance: 8200,
          nikMasked: "3174••••••••0010",
          bankName: "Bank BCA",
          bankAccountMasked: "521-••••-0102",
          pdpConsentAt: new Date("2026-01-03T08:10:00+07:00"),
          kycVerified: true,
        },
      },
      roles: {
        create: [
          {
            role: "KEPALA_DIREKTORAT",
            directorate: "KEUANGAN_OPERASI",
            regionalUnitId: hq.id,
            title: "Direktur Keuangan & Operasi",
            isPrimary: true,
          },
          { role: "ANGGOTA", regionalUnitId: hq.id, title: "Anggota Aktif" },
        ],
      },
    },
  });

  // 3. Savings Accounts for Oza Hotama (NON-BANK: Simpanan Pokok Rp25.000 + Simpanan Wajib 12 bln Rp120.000 = Rp145.000)
  const accPokok = await prisma.savingsAccount.create({
    data: {
      userId: oza.id,
      accountType: "SIMPANAN_POKOK",
      capitalBucket: "MODAL_SENDIRI",
      name: "Simpanan Pokok",
      balance: 25000,
      status: "TERCATAT",
    },
  });

  const accWajib = await prisma.savingsAccount.create({
    data: {
      userId: oza.id,
      accountType: "SIMPANAN_WAJIB",
      capitalBucket: "MODAL_SENDIRI",
      name: "Simpanan Wajib",
      balance: 120000, // 12 bulan × Rp10.000 -> Total Modal Sendiri Rp145.000 (Slide 30 & Demo 1)
      autoDebitDay: 12,
      status: "LANCAR",
    },
  });

  await prisma.savingsAccount.create({
    data: {
      userId: oza.id,
      accountType: "PENEMPATAN_JAMINAN",
      capitalBucket: "JAMINAN_TERKUNCI",
      name: "Penempatan Jaminan Tier (Opsional)",
      balance: 0,
      status: "AKTIF",
    },
  });

  // 4. Recent Cooperative Transactions for Oza Hotama (Zero banking Setor/Tarik/Tabungan!)
  await prisma.savingsTransaction.createMany({
    data: [
      {
        idempotencyKey: "seed-tx-001",
        userId: oza.id,
        accountId: accWajib.id,
        txType: "SIMPANAN_WAJIB",
        direction: "CREDIT",
        amount: 10000,
        pointsDelta: 50,
        balanceBefore: 110000,
        balanceAfter: 120000,
        paymentChannel: "VA_MANDIRI",
        referenceCode: "KDR-20261212-0001",
        status: "BERHASIL",
        title: "Iuran Simpanan Wajib Bulanan",
        description: "Simpanan Wajib bulan ke-12 (Rp 10.000/bulan) sebagai Modal Sendiri anggota via VA Mandiri.",
        createdAt: new Date("2026-12-12T10:24:00+07:00"),
      },
      {
        idempotencyKey: "seed-tx-002",
        userId: oza.id,
        accountId: null,
        txType: "BELANJA_TOKO",
        direction: "DEBIT",
        amount: 85000,
        pointsDelta: 40,
        balanceBefore: 0,
        balanceAfter: 0,
        paymentChannel: "QRIS",
        referenceCode: "PSN-000",
        status: "BERHASIL",
        title: "Belanja Toko Nasional — Kopi Arabika Gayo 250g",
        description: "Transaksi produk anggota tercatat pada Jasa Usaha SHU tahun berjalan via QRIS.",
        createdAt: new Date("2026-12-11T16:40:00+07:00"),
      },
      {
        idempotencyKey: "seed-tx-003",
        userId: oza.id,
        accountId: accPokok.id,
        txType: "SIMPANAN_POKOK",
        direction: "CREDIT",
        amount: 25000,
        pointsDelta: 100,
        balanceBefore: 0,
        balanceAfter: 25000,
        paymentChannel: "VA_BCA",
        referenceCode: "KDR-20260112-0001",
        status: "BERHASIL",
        title: "Simpanan Pokok Pendaftaran Anggota",
        description: "Simpanan Pokok Rp 25.000 (sekali bayar) tercatat sebagai Modal Sendiri anggota.",
        createdAt: new Date("2026-01-12T08:15:00+07:00"),
      },
      {
        idempotencyKey: "seed-tx-004",
        userId: oza.id,
        accountId: null,
        txType: "BIAYA_ADMIN_KARTU",
        direction: "DEBIT",
        amount: 15000,
        pointsDelta: 0,
        balanceBefore: 0,
        balanceAfter: 0,
        paymentChannel: "QRIS",
        referenceCode: "ADM-20260112-0001",
        status: "BERHASIL",
        title: "Usulan Administrasi & Kartu Anggota (Rp 15.000)",
        description: "Pencatatan biaya administrasi & kartu (alokasi final menunggu keputusan rapat pendiri).",
        createdAt: new Date("2026-01-12T08:16:00+07:00"),
      },
      {
        idempotencyKey: "seed-tx-005",
        userId: oza.id,
        accountId: null,
        txType: "CROWDFUNDING",
        direction: "DEBIT",
        amount: 500000,
        pointsDelta: 100,
        balanceBefore: 0,
        balanceAfter: 0,
        paymentChannel: "VA_MANDIRI",
        referenceCode: "MP-2026-087-KDR",
        status: "BERHASIL",
        title: "Modal Penyertaan — Proyek Panel Surya Desa",
        description: "Partisipasi Modal Penyertaan PP No. 33/1998 berbasis kinerja nyata (non-fixed).",
        createdAt: new Date("2026-11-08T14:05:00+07:00"),
      },
    ],
  });

  // Balanced Double-Entry Seed Ledger Entries
  await prisma.ledgerEntry.createMany({
    data: [
      {
        txGroupId: "JRN-SEED-001",
        accountCode: "1101",
        accountName: "Kas Rekening Koperasi — VA Mandiri",
        capitalInstrument: "MODAL_SENDIRI",
        debit: 10000,
        credit: 0,
        memo: "Simpanan Wajib Oza Hotama (KK-2027-000001)",
      },
      {
        txGroupId: "JRN-SEED-001",
        accountCode: "3102",
        accountName: "Simpanan Wajib Anggota (Modal Sendiri)",
        capitalInstrument: "MODAL_SENDIRI",
        debit: 0,
        credit: 10000,
        memo: "Simpanan Wajib Oza Hotama (KK-2027-000001)",
      },
      {
        txGroupId: "JRN-SEED-002",
        accountCode: "1101",
        accountName: "Kas Rekening Koperasi — QRIS",
        capitalInstrument: "OPERASIONAL",
        debit: 15000,
        credit: 0,
        memo: "Biaya Administrasi & Kartu Anggota KK-2027-000001",
      },
      {
        txGroupId: "JRN-SEED-002",
        accountCode: "4201",
        accountName: "Pendapatan Administrasi & Kartu Anggota",
        capitalInstrument: "OPERASIONAL",
        debit: 0,
        credit: 15000,
        memo: "Biaya Administrasi & Kartu Anggota KK-2027-000001",
      },
      {
        txGroupId: "JRN-SEED-003",
        accountCode: "1101",
        accountName: "Kas Escrow Proyek Produktif",
        capitalInstrument: "MODAL_PENYERTAAN",
        debit: 500000,
        credit: 0,
        memo: "Partisipasi Modal Penyertaan Panel Surya Desa",
      },
      {
        txGroupId: "JRN-SEED-003",
        accountCode: "3301",
        accountName: "Modal Penyertaan Anggota — Panel Surya Desa",
        capitalInstrument: "MODAL_PENYERTAAN",
        debit: 0,
        credit: 500000,
        memo: "Partisipasi Modal Penyertaan Panel Surya Desa",
      },
    ],
  });

  // 5. Three Separated Capital Instruments (PP No. 33/1998 Compliance)
  await prisma.capitalInstrument.createMany({
    data: [
      {
        instrumentType: "MODAL_SENDIRI",
        name: "Simpanan Pokok & Simpanan Wajib (500 Anggota Ilustrasi)",
        counterparty: "500 Anggota Aktif (5 Kelompok Pihak)",
        amount: 72500000, // Exact Slide 30 & 46 baseline: 500 × Rp145.000 = Rp72,5 juta
        schemeDetail: "Ekuitas koperasi sesuai AD/ART — Modal Sendiri anggota, bukan biaya",
        status: "AKTIF",
        notes: "Tetap milik anggota; dikembalikan sesuai ART jika keanggotaan berakhir setelah kewajiban diselesaikan.",
      },
      {
        instrumentType: "MODAL_SENDIRI",
        name: "Dana Cadangan & Hibah Pengembangan",
        counterparty: "Akumulasi SHU & Hibah Kelembagaan",
        amount: 185000000,
        schemeDetail: "Dana cadangan pemupukan modal kerja koperasi",
        status: "AKTIF",
        notes: "Tidak dapat dibagikan selama koperasi berdiri sesuai UU 25/1992.",
      },
      {
        instrumentType: "PINJAMAN_MITRA",
        name: "Fasilitas Modal Kerja Kemitraan LPDB-KUMKM",
        counterparty: "LPDB-KUMKM Kementerian Koperasi RI",
        amount: 500000000,
        schemeDetail: "Tenor 36 bulan • Angsuran terjadwal • Rasio DSCR terpantau 2.1x",
        maturityDate: new Date("2028-12-31T00:00:00+07:00"),
        status: "AKTIF",
        notes: "Khusus pengadaan komoditas B2B & pembiayaan mitra terverifikasi.",
      },
      {
        instrumentType: "MODAL_PENYERTAAN",
        name: "Modal Penyertaan Proyek Energi Bersama Panel Surya Desa",
        counterparty: "128 Anggota & Mitra Produktif",
        amount: 340000000,
        schemeDetail: "Perjanjian PP No. 33/1998 • Bagi hasil kinerja usaha (non-fixed)",
        maturityDate: new Date("2028-06-30T00:00:00+07:00"),
        status: "AKTIF",
        notes: "Pembukuan proyek terpisah (ring-fenced) dengan laporan operasional kuartalan.",
      },
      {
        instrumentType: "MODAL_PENYERTAAN",
        name: "Modal Penyertaan Penggilingan & Agregasi Beras Jawa Barat",
        counterparty: "94 Anggota Kelompok A, B & E",
        amount: 262500000,
        schemeDetail: "Perjanjian PP No. 33/1998 • Bagi hasil margin distribusi beras",
        maturityDate: new Date("2027-12-31T00:00:00+07:00"),
        status: "AKTIF",
        notes: "Audit QC stok dilakukan per siklus panen oleh Direktorat Usaha.",
      },
    ],
  });

  // 6. Produk UMKM Berjenjang 3 Tingkat (Toko Kota -> Toko Provinsi -> Toko Nasional)
  // --- TOKO KOTA (LOLOS_KOTA — Demo 1: Madu Rp135.000 + Sambal Roa Rp52.000 = Rp187.000 -> SHU Rp250.000 -> Rp256.233!) ---
  const prodMadu = await prisma.product.create({
    data: {
      sku: "KDR-MDU-003",
      name: "Madu Hutan Sumbawa 500ml",
      category: "OLAHAN_UMKM",
      description:
        "Madu nektar multiflora panen lestari anggota pengolah UMKM Jakarta Selatan, dikemas botol kaca bersegel mutu.",
      unit: "Botol 500ml",
      retailPrice: 135000,
      wholesalePrice: 115000,
      minWholesaleQty: 10,
      hppEstimate: 108000,
      stock: 94,
      qcStatus: "LOLOS_QC",
      storeTier: "KOTA",
      curationStatus: "LOLOS_KOTA",
      cooperationScheme: "TITIP_JUAL",
      isMemberProduct: true,
      originCityLabel: "Jakarta Selatan",
      revenueModel: "MARKETING_COMMISSION",
      commissionRate: 0.1,
      producerId: oza.id,
      regionalUnitId: kotaJaksel.id,
      imageUrl: "/images/products/madu-sumbawa.jpg",
      discountPercent: 0,
      isPromo: true,
      rating: 4.9,
      soldCount: 230,
    },
  });

  const prodSambal = await prisma.product.create({
    data: {
      sku: "KDR-SBL-006",
      name: "Sambal Roa Asap 200g",
      category: "OLAHAN_UMKM",
      description:
        "Olahan ikan roa asap khas Nusantara dari anggota Kelompok D Jakarta Selatan, terverifikasi P-IRT & Halal.",
      unit: "Jar 200g",
      retailPrice: 52000,
      wholesalePrice: 44000,
      minWholesaleQty: 15,
      hppEstimate: 39000,
      stock: 210,
      qcStatus: "LOLOS_QC",
      storeTier: "KOTA",
      curationStatus: "LOLOS_KOTA",
      cooperationScheme: "TITIP_JUAL",
      isMemberProduct: true,
      originCityLabel: "Jakarta Selatan",
      revenueModel: "MARKETING_COMMISSION",
      commissionRate: 0.1,
      producerId: oza.id,
      regionalUnitId: kotaJaksel.id,
      imageUrl: "/images/products/sambal-roa.jpg",
      discountPercent: 0,
      isPromo: true,
      rating: 4.9,
      soldCount: 519,
    },
  });

  // --- PRODUK MENUNGGU KURASI KOTA (Untuk Demo 3 Pengelola Kota -> Provinsi -> Nasional) ---
  await prisma.product.create({
    data: {
      sku: "KDR-KRP-007",
      name: "Keripik Singkong 200g",
      category: "OLAHAN_UMKM",
      description:
        "Keripik singkong balado renyah olahan UMKM anggota Tebet, kemasan standing pouch zipper, P-IRT aktif.",
      unit: "Pouch 200g",
      retailPrice: 18000,
      wholesalePrice: 14500,
      minWholesaleQty: 20,
      hppEstimate: 12000,
      stock: 120,
      qcStatus: "MENUNGGU_QC",
      storeTier: "KOTA",
      curationStatus: "MENUNGGU_KURASI",
      cooperationScheme: "TITIP_JUAL",
      isMemberProduct: true,
      originCityLabel: "Jakarta Selatan",
      revenueModel: "MARKETING_COMMISSION",
      commissionRate: 0.1,
      producerId: oza.id,
      regionalUnitId: kotaJaksel.id,
      imageUrl: "/images/promo-produk-lokal.jpg",
      discountPercent: 0,
      isPromo: false,
      rating: 4.8,
      soldCount: 0,
    },
  });

  await prisma.product.create({
    data: {
      sku: "KDR-KUE-008",
      name: "Kue Kering 250g",
      category: "OLAHAN_UMKM",
      description:
        "Kue kering nastar & kastengel rumahan anggota Kelompok D Jakarta Selatan, toples kedap udara, siap kurasi mutu.",
      unit: "Toples 250g",
      retailPrice: 35000,
      wholesalePrice: 28000,
      minWholesaleQty: 12,
      hppEstimate: 24000,
      stock: 60,
      qcStatus: "MENUNGGU_QC",
      storeTier: "KOTA",
      curationStatus: "MENUNGGU_KURASI",
      cooperationScheme: "TITIP_JUAL",
      isMemberProduct: true,
      originCityLabel: "Jakarta Selatan",
      revenueModel: "MARKETING_COMMISSION",
      commissionRate: 0.1,
      producerId: oza.id,
      regionalUnitId: kotaJaksel.id,
      imageUrl: "/images/showcase-marketplace.jpg",
      discountPercent: 0,
      isPromo: false,
      rating: 4.7,
      soldCount: 0,
    },
  });

  // --- TOKO PROVINSI (TAMPIL_PROVINSI) ---
  const prodBeras = await prisma.product.create({
    data: {
      sku: "KDR-BRS-002",
      name: "Beras Pandan Wangi 5kg",
      category: "HASIL_PERTANIAN",
      description:
        "Beras organik bersertifikat petani anggota Cianjur, pulen wangi alami tanpa pemutih. Siap distribusi gudang Provinsi.",
      unit: "Karung 5kg",
      retailPrice: 112000,
      wholesalePrice: 96000,
      minWholesaleQty: 20,
      hppEstimate: 84000,
      stock: 320,
      qcStatus: "LOLOS_QC",
      storeTier: "PROVINSI",
      curationStatus: "TAMPIL_PROVINSI",
      cooperationScheme: "BELI_PUTUS",
      isMemberProduct: true,
      originCityLabel: "Cianjur",
      revenueModel: "TRADING_MARGIN",
      commissionRate: 0.08,
      producerId: pemasokBeras.id,
      regionalUnitId: provJabar.id,
      imageUrl: "/images/products/beras-cianjur.jpg",
      discountPercent: 0,
      isPromo: true,
      rating: 4.9,
      soldCount: 685,
    },
  });

  await prisma.product.create({
    data: {
      sku: "KDR-KRJ-004",
      name: "Keranjang Rotan Set 3",
      category: "KERAJINAN",
      description:
        "Kerajinan tangan rotan alami karya pengrajin anggota binaan Jawa Timur. Kokoh, ramah lingkungan, siap pasar antar-kota.",
      unit: "Set (3 pcs)",
      retailPrice: 195000,
      wholesalePrice: 158000,
      minWholesaleQty: 8,
      hppEstimate: 130000,
      stock: 56,
      qcStatus: "LOLOS_QC",
      storeTier: "PROVINSI",
      curationStatus: "TAMPIL_PROVINSI",
      cooperationScheme: "TITIP_JUAL",
      isMemberProduct: true,
      originCityLabel: "Surabaya",
      revenueModel: "MARKETING_COMMISSION",
      commissionRate: 0.12,
      producerId: oza.id,
      regionalUnitId: provJatim.id,
      imageUrl: "/images/products/rotan-nusantara.jpg",
      discountPercent: 0,
      isPromo: false,
      rating: 4.8,
      soldCount: 118,
    },
  });

  // --- TOKO NASIONAL (TAMPIL_NASIONAL) ---
  const prodKopi = await prisma.product.create({
    data: {
      sku: "KDR-KPI-001",
      name: "Kopi Arabika Gayo 250g",
      category: "KOPI_NUSANTARA",
      description:
        "Biji kopi Arabika dataran tinggi Gayo (1.500 mdpl), cupping score 84.5. Kapasitas pasok nasional terbukti untuk katalog digital & B2B.",
      unit: "Pouch 250g",
      retailPrice: 85000,
      wholesalePrice: 68000,
      minWholesaleQty: 12,
      hppEstimate: 54000,
      stock: 148,
      qcStatus: "LOLOS_QC",
      storeTier: "NASIONAL",
      curationStatus: "TAMPIL_NASIONAL",
      cooperationScheme: "BELI_PUTUS",
      isMemberProduct: true,
      originCityLabel: "Aceh",
      revenueModel: "TRADING_MARGIN",
      commissionRate: 0.12,
      producerId: produsenKopi.id,
      regionalUnitId: hq.id,
      imageUrl: "/images/products/kopi-gayo.jpg",
      discountPercent: 0,
      isPromo: true,
      rating: 4.9,
      soldCount: 412,
    },
  });

  await prisma.product.create({
    data: {
      sku: "KDR-B2B-005",
      name: "Green Bean Kopi Toraja Sapan Grade 1 (10kg B2B)",
      category: "BAHAN_BAKU_B2B",
      description:
        "Pasokan bahan baku B2B skala nasional bagi roastery & anggota pengolah UMKM. Kadar air < 12% dengan Berita Acara QC Gudang.",
      unit: "Karung 10kg",
      retailPrice: 1450000,
      wholesalePrice: 1320000,
      minWholesaleQty: 5,
      hppEstimate: 1180000,
      stock: 42,
      qcStatus: "LOLOS_QC",
      storeTier: "NASIONAL",
      curationStatus: "TAMPIL_NASIONAL",
      cooperationScheme: "BELI_PUTUS",
      isMemberProduct: true,
      originCityLabel: "Toraja",
      revenueModel: "TRADING_MARGIN",
      commissionRate: 0.09,
      producerId: produsenKopi.id,
      regionalUnitId: hq.id,
      imageUrl: "/images/products/green-bean-toraja.jpg",
      discountPercent: 0,
      isPromo: false,
      rating: 5.0,
      soldCount: 74,
    },
  });

  // 7. Jasa Milik Anggota (5 Kategori Lengkap + 1 Menunggu Verifikasi Izin)
  const svcTravel = await prisma.memberService.create({
    data: {
      code: "SVC-TRV-001",
      title: "Wisata Bandung 2 Hari (Rombongan Anggota)",
      category: "TRAVEL",
      description:
        "Paket wisata keluarga & studi banding UMKM Bandung 2 hari 1 malam termasuk transportasi armada resmi dan pemandu wisata anggota.",
      price: 650000,
      priceLabel: "Rp 650.000 / orang",
      storeTier: "PROVINSI",
      commissionRate: 0.1,
      providerId: mitraLogistik.id,
      regionalUnitId: provDki.id,
      licenseType: "NIB & Izin Biro Perjalanan Wisata (BPW)",
      licenseNumber: "NIB-0220194881203-BPW",
      isPpiuVerified: false,
      verificationStatus: "TERVERIFIKASI",
      verificationNote: "Izin BPW dan armada wisata telah diperiksa Pengelola Kota & Provinsi.",
      verifiedById: pengelolaKota.id,
      verifiedAt: new Date("2026-11-10T09:00:00+07:00"),
    },
  });

  await prisma.memberService.create({
    data: {
      code: "SVC-UMR-002",
      title: "Paket Umroh Mitra PPIU Berizin",
      category: "UMROH",
      description:
        "Fasilitasi pendaftaran perjalanan ibadah Umroh khusus melalui mitra Penyelenggara Perjalanan Ibadah Umrah (PPIU) berizin resmi Kemenag RI. Koperasi hanya memasarkan dan mencatat.",
      price: null,
      priceLabel: "Sesuai paket mitra",
      storeTier: "NASIONAL",
      commissionRate: 0.05,
      providerId: mitraLogistik.id,
      regionalUnitId: hq.id,
      licenseType: "Izin PPIU Kementerian Agama RI",
      licenseNumber: "PPIU-KEMENAG-NO-842-2025",
      isPpiuVerified: true,
      verificationStatus: "TERVERIFIKASI",
      verificationNote: "Terverifikasi PPIU aktif di sistem Kemenag RI. Wajib melalui alur Minta info & akad langsung dengan mitra PPIU.",
      verifiedById: engeline.id,
      verifiedAt: new Date("2026-11-12T10:00:00+07:00"),
    },
  });

  await prisma.memberService.create({
    data: {
      code: "SVC-EO-003",
      title: "Paket Bazar UMKM & Seminar Komunitas",
      category: "EO",
      description:
        "Layanan Event Organizer anggota untuk penyelenggaraan bazar produk lokal, rapat anggota daerah, dan seminar pelatihan komunitas hingga 250 peserta.",
      price: 2500000,
      priceLabel: "Rp 2.500.000 / acara",
      storeTier: "PROVINSI",
      commissionRate: 0.1,
      providerId: pemasokBeras.id,
      regionalUnitId: provDki.id,
      licenseType: "NIB & KBLI Jasa Penyelenggara Event (MICE)",
      licenseNumber: "NIB-0220249918274-EO",
      isPpiuVerified: false,
      verificationStatus: "TERVERIFIKASI",
      verificationNote: "Izin usaha EO dan portofolio acara komunitas terverifikasi.",
      verifiedById: pengelolaKota.id,
      verifiedAt: new Date("2026-11-15T11:00:00+07:00"),
    },
  });

  await prisma.memberService.create({
    data: {
      code: "SVC-BMB-004",
      title: "Les Persiapan Sekolah & Pelatihan Digital UMKM",
      category: "BIMBEL",
      description:
        "Program bimbingan belajar anak anggota (SD/SMP/SMA) serta kelas intensif pembukuan & pemasaran digital bagi pelaku UMKM Cabang Jakarta Selatan.",
      price: 350000,
      priceLabel: "Rp 350.000 / bulan",
      storeTier: "KOTA",
      commissionRate: 0.1,
      providerId: pengelolaKota.id,
      regionalUnitId: kotaJaksel.id,
      licenseType: "Izin Lembaga Kursus & Pelatihan (LKP)",
      licenseNumber: "LKP-JKS-2025-0194",
      isPpiuVerified: false,
      verificationStatus: "TERVERIFIKASI",
      verificationNote: "Izin LKP dan kualifikasi pengajar telah diperiksa Pengelola Kota.",
      verifiedById: pengelolaKota.id,
      verifiedAt: new Date("2026-11-18T14:00:00+07:00"),
    },
  });

  await prisma.memberService.create({
    data: {
      code: "SVC-LNY-005",
      title: "Jasa Desain Kemasan UMKM & Servis Peralatan",
      category: "LAINNYA",
      description:
        "Desain label kemasan standar P-IRT/Halal serta layanan perawatan berkala mesin sealer & peralatan produksi UMKM anggota.",
      price: 250000,
      priceLabel: "Rp 250.000 / paket",
      storeTier: "KOTA",
      commissionRate: 0.1,
      providerId: oza.id,
      regionalUnitId: kotaJaksel.id,
      licenseType: "NIB Usaha Mikro Jasa Desain & Teknis",
      licenseNumber: "NIB-0220261109482-UMK",
      isPpiuVerified: false,
      verificationStatus: "TERVERIFIKASI",
      verificationNote: "Terverifikasi oleh Pengelola Kota Jakarta Selatan.",
      verifiedById: pengelolaKota.id,
      verifiedAt: new Date("2026-11-20T15:30:00+07:00"),
    },
  });

  // 1 Jasa Menunggu Verifikasi Izin agar Pengelola Kota bisa menguji alur verifikasi!
  await prisma.memberService.create({
    data: {
      code: "SVC-LNY-006",
      title: "Jasa Fotografi Katalog Produk UMKM Jakarta Selatan",
      category: "LAINNYA",
      description:
        "Pemotretan studio mini untuk 10 SKU produk UMKM anggota agar memenuhi standar tampilan Toko Kota hingga Toko Nasional.",
      price: 300000,
      priceLabel: "Rp 300.000 / 10 SKU",
      storeTier: "KOTA",
      commissionRate: 0.1,
      providerId: oza.id,
      regionalUnitId: kotaJaksel.id,
      licenseType: "NIB Jasa Fotografi Komersial",
      licenseNumber: "NIB-0220268844102-FTO",
      isPpiuVerified: false,
      verificationStatus: "MENUNGGU_VERIFIKASI",
    },
  });

  // Sample ServiceOrder for Demo 3 progression
  await prisma.serviceOrder.create({
    data: {
      orderCode: "JSA-001",
      serviceId: svcTravel.id,
      buyerId: oza.id,
      providerId: mitraLogistik.id,
      regionalUnitId: provDki.id,
      amount: 650000,
      commissionAmount: 65000,
      providerNetAmount: 585000,
      notes: "Studi banding UMKM & wisata keluarga 1 peserta (Sabtu-Minggu).",
      isInquiryOnly: false,
      status: "KONFIRMASI",
      recordedViaKtaQr: true,
    },
  });

  // 8. Orders across 5-Stage Trade Control Workflow & 3 Regional Store Tiers
  const order1 = await prisma.order.create({
    data: {
      orderNumber: "PO-KDR-2026-0104",
      buyerId: oza.id,
      buyerLabel: "Oza Hotama (Anggota UMKM)",
      regionalUnitId: kotaJaksel.id,
      storeTier: "PROVINSI",
      cooperationScheme: "BELI_PUTUS",
      recordedViaKtaQr: true,
      channel: "B2C_ANGGOTA",
      revenueModel: "TRADING_MARGIN",
      subtotal: 224000,
      hppTotal: 168000,
      distributionCost: 18000,
      marginAmount: 38000,
      totalAmount: 242000,
      currentStage: "SHIPMENT_POD",
      paymentStatus: "LUNAS",
      paymentMethod: "VA_MANDIRI",
      dueDate: new Date("2026-12-28T00:00:00+07:00"),
      logisticsPartnerId: mitraLogistik.id,
      waybillNumber: "SJ-KDR-2026-0104",
      shipmentStatus: "DALAM_PENGIRIMAN",
      shippingAddress: "Jl. Tebet Raya No. 44, Jakarta Selatan, DKI Jakarta",
      items: {
        create: [{ productId: prodBeras.id, quantity: 2, unitPrice: 112000, hppUnit: 84000 }],
      },
      stageControls: {
        create: [
          {
            stage: "PO",
            status: "COMPLETED",
            actorId: engeline.id,
            actorRole: "PENGURUS_PUSAT",
            notes: "PO terkonfirmasi dengan Sentra Padi Organik Cianjur.",
            evidenceType: "PO_TERKONFIRMASI",
            evidenceRef: "PO-KDR-2026-0104",
          },
          {
            stage: "QC_RECEIPT",
            status: "COMPLETED",
            actorId: jermiaKeuangan.id,
            actorRole: "KEPALA_DIREKTORAT",
            notes: "Berita Acara QC: 2 karung lolos uji kadar air & segel utuh.",
            qcPassedQty: 2,
            qcRejectedQty: 0,
            evidenceType: "BERITA_ACARA_QC",
            evidenceRef: "BA-QC-2026-0104",
            evidencePhotoUrl: "/images/products/beras-cianjur.jpg",
            evidencePhotoName: "qc-beras-0104.jpg",
          },
          {
            stage: "SHIPMENT_POD",
            status: "COMPLETED",
            actorId: mitraLogistik.id,
            actorRole: "MITRA_LOGISTIK",
            notes: "[Dalam Pengiriman] Armada B 9124 KDR berangkat dari Hub QC menuju Jakarta Selatan.",
            evidenceType: "LOGISTIK_DALAM_PENGIRIMAN",
            evidenceRef: "ARM-B9124KDR-0104",
            evidencePhotoUrl: "/images/showcase-marketplace.jpg",
            evidencePhotoName: "armada-kirim-0104.jpg",
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      orderNumber: "PO-KDR-2026-0106",
      buyerId: oza.id,
      buyerLabel: "Koperasi Mitra UMKM Depok (B2B)",
      regionalUnitId: provJabar.id,
      storeTier: "NASIONAL",
      cooperationScheme: "BELI_PUTUS",
      channel: "B2B_KONSOLIDASI",
      revenueModel: "TRADING_MARGIN",
      subtotal: 1360000,
      hppTotal: 1080000,
      distributionCost: 45000,
      marginAmount: 235000,
      totalAmount: 1405000,
      currentStage: "SHIPMENT_POD",
      paymentStatus: "LUNAS",
      paymentMethod: "VA_BCA",
      dueDate: new Date("2027-01-05T00:00:00+07:00"),
      logisticsPartnerId: mitraLogistik.id,
      waybillNumber: "SJ-KDR-2026-0106",
      shipmentStatus: "MENUNGGU_JEMPUT",
      shippingAddress: "Jl. Margonda Raya No. 210, Kota Depok, Jawa Barat",
      items: {
        create: [{ productId: prodKopi.id, quantity: 20, unitPrice: 68000, hppUnit: 54000 }],
      },
      stageControls: {
        create: [
          {
            stage: "PO",
            status: "COMPLETED",
            actorId: engeline.id,
            actorRole: "PENGURUS_PUSAT",
            notes: "PO B2B 20 pouch Kopi Arabika Gayo terkonfirmasi dengan KUB Gayo.",
            evidenceType: "PO_TERKONFIRMASI",
            evidenceRef: "PO-KDR-2026-0106",
          },
          {
            stage: "QC_RECEIPT",
            status: "COMPLETED",
            actorId: jermiaKeuangan.id,
            actorRole: "KEPALA_DIREKTORAT",
            notes: "QC Gudang: 20 pouch lulus uji kadar air & segel kemasan utuh.",
            qcPassedQty: 20,
            qcRejectedQty: 0,
            evidenceType: "BERITA_ACARA_QC",
            evidenceRef: "BA-QC-2026-0106",
            evidencePhotoUrl: "/images/products/kopi-gayo.jpg",
            evidencePhotoName: "qc-kopi-0106.jpg",
          },
          {
            stage: "SHIPMENT_POD",
            status: "COMPLETED",
            actorId: engeline.id,
            actorRole: "PENGURUS_PUSAT",
            notes: "Surat Jalan SJ-KDR-2026-0106 diterbitkan, barang siap dijemput Mitra Logistik.",
            evidenceType: "SURAT_JALAN_SERAH_TERIMA",
            evidenceRef: "SJ-KDR-2026-0106",
            evidencePhotoUrl: "/images/promo-produk-lokal.jpg",
            evidencePhotoName: "surat-jalan-0106.jpg",
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      orderNumber: "PO-KDR-2026-0107",
      buyerId: oza.id,
      buyerLabel: "Oza Hotama (Anggota UMKM)",
      regionalUnitId: kotaJaksel.id,
      storeTier: "KOTA",
      cooperationScheme: "TITIP_JUAL",
      channel: "B2C_ANGGOTA",
      revenueModel: "MARKETING_COMMISSION",
      subtotal: 405000,
      hppTotal: 324000,
      distributionCost: 0,
      marginAmount: 40500,
      totalAmount: 405000,
      currentStage: "PO",
      paymentStatus: "LUNAS",
      paymentMethod: "QRIS",
      dueDate: new Date("2027-01-12T00:00:00+07:00"),
      logisticsPartnerId: mitraLogistik.id,
      waybillNumber: "SJ-KDR-2026-0107",
      shipmentStatus: "MENUNGGU_JEMPUT",
      shippingAddress: "Ambil di Toko Kota Jakarta Selatan — Jl. Tebet Raya No. 44",
      items: {
        create: [{ productId: prodMadu.id, quantity: 3, unitPrice: 135000, hppUnit: 108000 }],
      },
      stageControls: {
        create: [
          {
            stage: "PO",
            status: "COMPLETED",
            actorId: oza.id,
            actorRole: "ANGGOTA",
            notes: "Pesanan 3 botol Madu Hutan Sumbawa terkonfirmasi via QRIS. Menunggu Berita Acara QC.",
            evidenceType: "PO_TERKONFIRMASI",
            evidenceRef: "PO-KDR-2026-0107",
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      orderNumber: "PO-KDR-2026-0098",
      buyerId: oza.id,
      buyerLabel: "Roastery Nusantara Jakarta (B2B)",
      regionalUnitId: hq.id,
      storeTier: "NASIONAL",
      cooperationScheme: "TITIP_JUAL",
      channel: "B2B_KONSOLIDASI",
      revenueModel: "MARKETING_COMMISSION",
      subtotal: 6600000,
      hppTotal: 5900000,
      distributionCost: 220000,
      marginAmount: 440000,
      totalAmount: 6820000,
      currentStage: "INVOICE_AGING",
      paymentStatus: "JATUH_TEMPO",
      paymentMethod: "VA_BCA",
      dueDate: new Date("2026-11-15T00:00:00+07:00"),
      logisticsPartnerId: mitraLogistik.id,
      waybillNumber: "SJ-KDR-2026-0098",
      shipmentStatus: "TERKIRIM",
      shippingAddress: "Jl. Kemang Selatan VIII No. 12, Jakarta Selatan",
      podReceiverName: "Raka Pratama (Kepala Gudang)",
      podNotes: "Diterima lengkap 5 karung tanpa kerusakan kemasan.",
      podDeliveredAt: new Date("2026-11-01T14:20:00+07:00"),
      podSignatureCode: "POD-SIG-9821A",
      podPhotoUrl: "/images/products/kopi-gayo.jpg",
      podPhotoName: "pod-kopi-0098.jpg",
      items: {
        create: [{ productId: prodKopi.id, quantity: 90, unitPrice: 73333, hppUnit: 65555 }],
      },
      stageControls: {
        create: [
          {
            stage: "PO",
            status: "COMPLETED",
            actorId: engeline.id,
            actorRole: "PENGURUS_PUSAT",
            notes: "PO Komisi Pemasaran 10% disetujui.",
            evidenceType: "PO_TERKONFIRMASI",
            evidenceRef: "PO-KDR-2026-0098",
          },
          {
            stage: "QC_RECEIPT",
            status: "COMPLETED",
            actorId: jermiaKeuangan.id,
            actorRole: "KEPALA_DIREKTORAT",
            notes: "QC lulus 100%.",
            qcPassedQty: 90,
            qcRejectedQty: 0,
            evidenceType: "BERITA_ACARA_QC",
            evidenceRef: "BA-QC-2026-0098",
            evidencePhotoUrl: "/images/products/kopi-gayo.jpg",
            evidencePhotoName: "qc-kopi-0098.jpg",
          },
          {
            stage: "SHIPMENT_POD",
            status: "COMPLETED",
            actorId: mitraLogistik.id,
            actorRole: "MITRA_LOGISTIK",
            notes: "POD terunggah & ditandatangani penerima.",
            evidenceType: "POD_BUKTI_TERIMA",
            evidenceRef: "POD-SIG-9821A",
            evidencePhotoUrl: "/images/showcase-marketplace.jpg",
            evidencePhotoName: "pod-0098.jpg",
          },
        ],
      },
    },
  });

  // 9. Force Majeure Claim Sample + Founder Decision State (Slide 49)
  await prisma.forceMajeureClaim.create({
    data: {
      userId: produsenKopi.id,
      claimType: "BENCANA_ALAM",
      documentType: "Surat Keterangan Terdampak Banjir Kelurahan",
      documentRef: "SK-BJR-2026-0412",
      documentPhotoUrl: "/images/promo-panel-surya.jpg",
      description:
        "Gudang pengeringan kopi terdampak curah hujan ekstrem dan banjir lokal sehingga panen tertunda 2 bulan. Mengajukan penjadwalan ulang Simpanan Wajib.",
      proposedRelief: "JADWAL_ULANG",
      status: "DIAJUKAN",
    },
  });

  await prisma.founderDecisionState.create({
    data: {
      id: "singleton-founder-decisions",
      financingOption: "BELUM_DIPUTUSKAN",
      duesAgreed: false,
      adminFeePurpose: "BELUM_DIPUTUSKAN",
      regionalModel: "BELUM_DIPUTUSKAN",
      pilotCity: "Jakarta Selatan",
      arrearsRuleOption: "BELUM_DIPUTUSKAN",
      meetingDate: "Desember 2026",
      meetingPlace: "Kantor Pusat KODRATI — Jl. Sultan Agung No. 9, Jakarta Selatan",
      chairperson: "Engeline Kawilarang",
    },
  });

  // 10. Crowdfunding Projects (Modal Penyertaan PP No. 33/1998)
  const projSolar = await prisma.crowdfundingProject.create({
    data: {
      slug: "panel-surya-desa",
      title: "Proyek Energi Bersama Panel Surya Desa",
      sector: "Energi Bersih & Pertanian",
      regionalUnitId: provJabar.id,
      targetAmount: 500000000,
      collectedAmount: 340000000,
      minParticipation: 100000,
      tenorMonths: 24,
      projectedYieldNote: "Bagi hasil berbasis kinerja riil penjualan listrik & efisiensi irigasi (bukan imbal hasil tetap)",
      riskLevel: "TERUKUR",
      feasibilitySummary:
        "Studi kelayakan Direktorat Investasi menunjukkan penghematan biaya pompa irigasi 42% bagi 180 petani anggota di Garut & Cianjur dengan offtake koperasi.",
      progressNote: "Tahap 1 pengadaan modul surya 45 kWp selesai; instalasi inverter & gardu desa sedang berjalan.",
      status: "OPEN",
      imageUrl: "/images/promo-panel-surya.jpg",
      deadline: new Date("2027-06-30T23:59:59+07:00"),
    },
  });

  await prisma.crowdfundingProject.create({
    data: {
      slug: "agregasi-beras-jabar",
      title: "Penggilingan & Agregasi Beras Terpadu Jawa Barat",
      sector: "Pangan & Agribisnis",
      regionalUnitId: provJabar.id,
      targetAmount: 350000000,
      collectedAmount: 262500000,
      minParticipation: 250000,
      tenorMonths: 18,
      projectedYieldNote: "Bagi hasil berbasis margin bersih perdagangan beras terverifikasi (bukan imbal hasil tetap)",
      riskLevel: "RENDAH",
      feasibilitySummary:
        "Kontrak pasok B2B telah terikat dengan 14 koperasi konsumen dan jaringan ritel daerah. Dilengkapi kontrol stok FIFO dan asuransi gudang.",
      progressNote: "Mesin rice milling unit kapasitas 2 ton/hari sedang kalibrasi di Hub Cianjur.",
      status: "OPEN",
      imageUrl: "/images/projects/penggilingan-beras.jpg",
      deadline: new Date("2027-05-31T23:59:59+07:00"),
    },
  });

  await prisma.crowdfundingProject.create({
    data: {
      slug: "rumah-kemas-kopi-umkm",
      title: "Rumah Pengemasan Kopi Specialty UMKM Nusantara",
      sector: "Hilirisasi UMKM",
      regionalUnitId: hq.id,
      targetAmount: 250000000,
      collectedAmount: 145000000,
      minParticipation: 100000,
      tenorMonths: 12,
      projectedYieldNote: "Bagi hasil dari biaya jasa pengemasan & margin ekspor kopi anggota (bukan imbal hasil tetap)",
      riskLevel: "MENENGAH",
      feasibilitySummary:
        "Meningkatkan nilai jual kopi petani Gayo & Toraja hingga 28% melalui standarisasi kemasan bervalve dan sertifikasi mutu pangan.",
      progressNote: "Perizinan P-IRT & Halal fasilitas kemas bersama dalam tahap verifikasi akhir.",
      status: "OPEN",
      imageUrl: "/images/projects/rumah-kemas-kopi.jpg",
      deadline: new Date("2027-07-15T23:59:59+07:00"),
    },
  });

  await prisma.projectParticipation.create({
    data: {
      projectId: projSolar.id,
      userId: oza.id,
      amount: 500000,
      agreementCode: "MP-2026-087-KDR",
      agreedAt: new Date("2026-11-08T14:05:00+07:00"),
      status: "TERCATAT",
    },
  });

  // 11. Program & Kegiatan + RAT
  const progRat = await prisma.programEvent.create({
    data: {
      title: "Rapat Anggota Tahunan (RAT) — Penetapan SHU & Rencana Kerja 2027",
      category: "RAT",
      dateLabel: "18 Januari 2027 • Hybrid Nasional",
      eventDate: new Date("2027-01-18T09:00:00+07:00"),
      mode: "Online & Offline",
      location: "Aula Kantor Pusat KODRATI Jakarta Selatan & Portal E-Governance",
      directorate: "Pengurus Pusat & Pengawas Independen",
      quota: 500,
      registeredCount: 312,
      pointsReward: 100,
      imageUrl: "/images/programs/rapat-anggota.jpg",
      description:
        "Agenda tertinggi Koperasi Multi Pihak untuk pengesahan laporan pertanggungjawaban, penetapan porsi pembagian SHU tahun buku, serta pengesahan kota pilot.",
    },
  });

  await prisma.programEvent.create({
    data: {
      title: "Pelatihan Digital Marketing & Kurasi Toko Kota UMKM",
      category: "PELATIHAN",
      dateLabel: "25 Januari 2027 • Online & Offline",
      eventDate: new Date("2027-01-25T09:00:00+07:00"),
      mode: "Online & Offline",
      location: "Cabang Kota Jakarta Selatan & Zoom",
      directorate: "Direktorat Pendidikan (Achmad Rivai)",
      quota: 150,
      registeredCount: 112,
      pointsReward: 75,
      imageUrl: "/images/promo-digital-marketing.jpg",
      description:
        "Panduan praktis naik kelas produk UMKM dari Toko Kota menuju Toko Provinsi hingga Toko Nasional, termasuk standar kemasan dan skema titip jual.",
    },
  });

  await prisma.programEvent.create({
    data: {
      title: "Workshop Standarisasi Mutu QC & Verifikasi Izin Jasa Anggota",
      category: "WEBINAR",
      dateLabel: "4 Februari 2027 • Online",
      eventDate: new Date("2027-02-04T10:00:00+07:00"),
      mode: "Online",
      location: "Zoom Webinar KODRATI Academy",
      directorate: "Direktorat Usaha / Pusat Laba (Julisa Syari Natanegara)",
      quota: 200,
      registeredCount: 84,
      pointsReward: 60,
      imageUrl: "/images/programs/workshop-qc.jpg",
      description:
        "Pelatihan kelengkapan P-IRT/Halal untuk titip produk UMKM dan pemeriksaan izin usaha jasa (Travel, EO, Bimbel, serta kemitraan PPIU berizin untuk Umroh).",
    },
  });

  await prisma.eventRegistration.create({
    data: {
      eventId: progRat.id,
      userId: engeline.id,
      ticketCode: "TKT-KDR-2027-0001",
      attended: false,
    },
  });

  // 12. Governance E-Voting Proposals
  const prop1 = await prisma.governanceProposal.create({
    data: {
      title: "Pengesahan Alokasi SHU Tahun Buku (40% Jasa Usaha, 25% Jasa Modal, 20% Cadangan)",
      level: "RAT_PARIPURNA",
      summary:
        "Usulan proporsi pembagian Sisa Hasil Usaha yang memprioritaskan transaksi aktif anggota di Toko 3 Tingkat dan Jasa Milik Anggota.",
      status: "AKTIF",
      closesAt: new Date("2027-02-15T23:59:59+07:00"),
    },
  });

  await prisma.governanceProposal.create({
    data: {
      title: "Mandat Utusan Kelompok D (Pengolah & UMKM) untuk Standar Kurasi Toko Kota Pilot",
      level: "KELOMPOK_PIHAK",
      summary:
        "Penetapan 3 utusan perwakilan Kelompok D dan mekanisme pendampingan perbaikan bagi produk UMKM yang belum lolos kurasi awal.",
      status: "AKTIF",
      closesAt: new Date("2027-01-30T23:59:59+07:00"),
    },
  });

  await prisma.governanceVote.create({
    data: {
      proposalId: prop1.id,
      userId: engeline.id,
      stakeholderGroup: "PENGEMBANGAN_USAHA",
      choice: "SETUJU",
    },
  });

  // 13. SPI / Pengawas Data: 6 Risks, COI Declarations, Audit Findings
  await prisma.riskItem.createMany({
    data: [
      {
        code: "RSK-01",
        category: "PIUTANG",
        title: "Piutang B2B Lewat Jatuh Tempo (> 30 Hari)",
        severity: "SEDANG",
        indicator: "1 invoice aging > 30 hari (Rp 6.820.000 — PO-KDR-2026-0098)",
        threshold: "Maksimal 5% dari total piutang aktif",
        mitigation: "Penagihan terjadwal oleh Direktorat Keuangan & pembekuan sementara plafon kredit pembeli.",
        ownerDir: "Direktorat Keuangan & Operasi",
        status: "PANTAU",
      },
      {
        code: "RSK-02",
        category: "STOK",
        title: "Keseimbangan Skema Titip Jual vs Beli Putus",
        severity: "RENDAH",
        indicator: "Mayoritas produk tahap awal menggunakan skema Titip Jual (komisi) agar kas aman",
        threshold: "Stok beli putus mengendap > 30 hari tidak melebihi 8%",
        mitigation: "Prioritaskan Titip Jual di Toko Kota; Beli Putus hanya untuk komoditas laris terukur.",
        ownerDir: "Direktorat Usaha / Pusat Laba",
        status: "TERKENDALI",
      },
      {
        code: "RSK-03",
        category: "PINJAMAN_MITRA",
        title: "Kepatuhan Pembiayaan Tier (Bukan KSP) & Rasio Jaminan 2–5%",
        severity: "SEDANG",
        indicator: "Jaminan Gold (Rp1jt/Rp50jt = 2%) & Platinum (Rp5jt/Rp100jt = 5%) menunggu keputusan rapat",
        threshold: "Nol persetujuan pinjaman langsung di aplikasi KODRATI; wajib via mitra/KSP berizin",
        mitigation: "Penilaian kelayakan tetap di mitra/KSP berizin dan penanda jelas menunggu keputusan rapat pendiri.",
        ownerDir: "Direktorat Kerjasama, Risiko & Legal",
        status: "PANTAU",
      },
      {
        code: "RSK-04",
        category: "KONFLIK_KEPENTINGAN",
        title: "Pemisahan Garis Komando Koperasi vs Mitra Pembina (DPP/DPD/DPC)",
        severity: "SEDANG",
        indicator: "100% hak mutasi kas & aset terkunci di Garis Komando Koperasi",
        threshold: "Mitra Pembina (DPP/DPD/DPC) nol akses transaksi rekening & persetujuan operasional",
        mitigation: "RBAC ketat membatasi peran Pembina hanya untuk pembinaan, sosialisasi, dan pendataan UMKM.",
        ownerDir: "Direktorat Kerjasama, Risiko & Legal",
        status: "TERKENDALI",
      },
      {
        code: "RSK-05",
        category: "KEPATUHAN_IZIN",
        title: "Verifikasi Izin Jasa Anggota (Khususnya Umroh PPIU Berizin)",
        severity: "RENDAH",
        indicator: "Seluruh jasa tayang lolos cek izin Pengelola Kota; Umroh wajib mitra PPIU berizin",
        threshold: "Zero jasa tak berizin & zero checkout Umroh non-PPIU",
        mitigation: "Validasi sistem menolak publikasi Umroh jika isPpiuVerified tidak aktif; CTA dibatasi ke Minta info.",
        ownerDir: "Direktorat Usaha / Pusat Laba",
        status: "TERKENDALI",
      },
      {
        code: "RSK-06",
        category: "KEAMANAN_PDP",
        title: "Keamanan QR e-KTA Non-PII & Pelindungan Data Pribadi (UU PDP 27/2022)",
        severity: "RENDAH",
        indicator: "QR e-KTA 100% menggunakan token acak non-PII; detail dibuka via server terautentikasi",
        threshold: "Zero PII plaintext pada QR; audit log immutable untuk setiap verifikasi",
        mitigation: "Enkripsi sesi, RBAC petugas verifikasi QR, dan pencatatan AuditLog setiap scan & klaim kahar.",
        ownerDir: "Direktorat Teknologi & Produk",
        status: "TERKENDALI",
      },
    ],
  });

  await prisma.conflictOfInterestDeclaration.createMany({
    data: [
      {
        userId: engeline.id,
        roleTitle: "Ketua Pengurus Pusat & Pengelola Nasional",
        relatedParty: "Tidak ada afiliasi pemasok langsung (Nihil)",
        description: "Deklarasi tahunan kepatuhan bebas konflik kepentingan & pemisahan garis komando koperasi.",
        mitigation: "Pemisahan tugas persetujuan akhir keuangan dengan Bendahara & Direktur Keuangan.",
        status: "TERVERIFIKASI_SPI",
      },
      {
        userId: jermiaKeuangan.id,
        roleTitle: "Direktur Keuangan & Operasi",
        relatedParty: "PT Logistik Nusantara Sinergi (Mitra lama non-saham)",
        description: "Pernah bekerja sama secara profesional sebelum 2025; tidak memiliki kepemilikan saham.",
        mitigation: "Evaluasi tarif logistik dilakukan secara kolektif oleh Direktorat Usaha & diaudit SPI.",
        status: "TERVERIFIKASI_SPI",
      },
    ],
  });

  await prisma.auditFinding.createMany({
    data: [
      {
        code: "SPI-2026-004",
        title: "Keterlambatan Penagihan Invoice B2B PO-KDR-2026-0098 (> 30 Hari)",
        directorate: "Direktorat Keuangan & Operasi",
        severity: "MAYOR",
        description:
          "Invoice senilai Rp 6.820.000 telah melewati tanggal jatuh tempo tanpa surat peringatan kedua otomatis.",
        capaPlan:
          "Aktifkan pengingat penagihan H-7, H+1, dan H+14 serta konfirmasi jadwal bayar dengan Roastery Nusantara.",
        status: "PROSES_CAPA",
        reportedTo: "Pengawas Independen (S. Suparmaji)",
        dueDate: new Date("2027-01-25T00:00:00+07:00"),
      },
      {
        code: "SPI-2026-005",
        title: "Evaluasi Proporsi Pemasaran Produk Anggota vs Belanja Umum di Toko Kota Pilot",
        directorate: "Direktorat Usaha / Pusat Laba",
        severity: "MINOR",
        description:
          "Sesuai prinsip Koperasi Pemasaran, toko wajib mengutamakan pemasaran produk anggota agar tidak menyimpang menjadi koperasi konsumen.",
        capaPlan:
          "Pantau rasio produk anggota vs pelengkap bulanan di Toko Kota Jakarta Selatan dan laporkan ke RAT.",
        status: "TERBUKA",
        reportedTo: "Pengawas Independen (S. Suparmaji)",
        dueDate: new Date("2027-02-05T00:00:00+07:00"),
      },
    ],
  });

  // 14. Notifications & Messages
  await prisma.notification.createMany({
    data: [
      {
        userId: oza.id,
        title: "Simpanan Wajib Tahun Pertama Lengkap (Rp 145.000)",
        body: "Simpanan Pokok Rp 25.000 + Simpanan Wajib 12 bulan Rp 120.000 tercatat sebagai Modal Sendiri Anda.",
        category: "SIMPANAN",
        link: "/simpanan",
        isRead: false,
      },
      {
        userId: oza.id,
        title: "2 Produk UMKM Anda Menunggu Kurasi Pengelola Kota",
        body: "Keripik Singkong 200g & Kue Kering 250g sedang diperiksa oleh Cabang Kota Jakarta Selatan.",
        category: "MARKETPLACE",
        link: "/marketplace?tab=titip",
        isRead: false,
      },
      {
        userId: oza.id,
        title: "Agenda RAT 2027 & Penetapan SHU Dibuka",
        body: "Perkiraan SHU tahun berjalan Anda Rp 250.000 (angka contoh). Berikan suara pada E-Governance RAT.",
        category: "PROGRAM",
        link: "/shu",
        isRead: false,
      },
    ],
  });

  await prisma.message.create({
    data: {
      senderId: pengelolaKota.id,
      recipientId: oza.id,
      subject: "Selamat Datang di Toko Kota Pilot Jakarta Selatan",
      body: "Halo Oza, produk titip jual Anda Madu Hutan Sumbawa 500ml dan Sambal Roa Asap 200g sudah tampil di Toko Kota Jakarta Selatan. Setiap transaksi belanja atau pesanan jasa anggota otomatis menambah Jasa Usaha SHU Anda.",
      isRead: false,
    },
  });

  // 15. Initial Immutable Audit Trail
  await prisma.auditLog.createMany({
    data: [
      {
        actorId: pengelolaKota.id,
        actorName: "Rina Wulandari",
        actorRole: "PENGELOLA_KOTA",
        action: "CURATE_PRODUCT_APPROVE_KOTA",
        entityType: "Product",
        entityId: prodMadu.id,
        afterJson: JSON.stringify({ sku: prodMadu.sku, storeTier: "KOTA", curationStatus: "LOLOS_KOTA" }),
      },
      {
        actorId: pengelolaKota.id,
        actorName: "Rina Wulandari",
        actorRole: "PENGELOLA_KOTA",
        action: "CURATE_PRODUCT_APPROVE_KOTA",
        entityType: "Product",
        entityId: prodSambal.id,
        afterJson: JSON.stringify({ sku: prodSambal.sku, storeTier: "KOTA", curationStatus: "LOLOS_KOTA" }),
      },
      {
        actorId: engeline.id,
        actorName: "Engeline Kawilarang",
        actorRole: "PENGELOLA_NASIONAL",
        action: "APPROVE_PO_CONSOLIDATION",
        entityType: "Order",
        entityId: order1.id,
        afterJson: JSON.stringify({ orderNumber: "PO-KDR-2026-0104", stage: "PO", totalAmount: 242000 }),
      },
      {
        actorId: suparmaji.id,
        actorName: "S. Suparmaji",
        actorRole: "SPI",
        action: "ISSUE_AUDIT_FINDING",
        entityType: "AuditFinding",
        entityId: "SPI-2026-004",
        afterJson: JSON.stringify({ severity: "MAYOR", reportedTo: "Pengawas Independen" }),
      },
    ],
  });

  console.log("Seed Koperasi Pemasaran Multi Pihak KODRATI selesai dengan sukses!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
