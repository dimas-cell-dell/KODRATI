import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database Koperasi Digital KODRATI...");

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

  // 1. Regional Units (Pusat + 3 Unit Daerah)
  const hq = await prisma.regionalUnit.create({
    data: {
      code: "KDP-00",
      name: "Kantor Pusat KODRATI (Nasional)",
      province: "DKI Jakarta",
      city: "Jakarta Selatan",
      address: "Jl. Sultan Agung No. 9, RT.1/RW.1, Guntur, Setiabudi, Jakarta Selatan 12980",
      isHeadquarters: true,
    },
  });

  const unitJabar = await prisma.regionalUnit.create({
    data: {
      code: "UKD-JB",
      name: "Unit Koperasi Daerah Jawa Barat",
      province: "Jawa Barat",
      city: "Bandung",
      address: "Jl. Asia Afrika No. 112, Sumur Bandung, Kota Bandung 40111",
    },
  });

  const unitJatim = await prisma.regionalUnit.create({
    data: {
      code: "UKD-JT",
      name: "Unit Koperasi Daerah Jawa Timur",
      province: "Jawa Timur",
      city: "Surabaya",
      address: "Jl. Basuki Rahmat No. 88, Genteng, Kota Surabaya 60271",
    },
  });

  const unitSumut = await prisma.regionalUnit.create({
    data: {
      code: "UKD-SU",
      name: "Unit Koperasi Daerah Sumatera Utara",
      province: "Sumatera Utara",
      city: "Medan",
      address: "Jl. Diponegoro No. 45, Medan Petisah, Kota Medan 20112",
    },
  });

  // 2. Demo Users & Organizational Roster
  const oza = await prisma.user.create({
    data: {
      email: "oza.hotama@kodrati.id",
      passwordHash: "demo-oza-2026",
      fullName: "Oza Hotama",
      phone: "0812-8890-1123",
      avatarInitials: "OH",
      memberProfile: {
        create: {
          memberNumber: "KK-2026-000123",
          status: "ACTIVE",
          stakeholderGroup: "PENGOLAH_UMKM",
          regionalUnitId: hq.id,
          joinedAt: new Date("2026-01-12T08:00:00+07:00"),
          tierLevel: "SILVER",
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
        create: [{ role: "ANGGOTA", title: "Anggota Aktif — Kelompok D (Pengolah & UMKM)", isPrimary: true }],
      },
    },
  });

  const engeline = await prisma.user.create({
    data: {
      email: "engeline.kawilarang@kodrati.id",
      passwordHash: "demo-ketua-2026",
      fullName: "Engeline Kawilarang",
      phone: "0811-9001-2026",
      avatarInitials: "EK",
      memberProfile: {
        create: {
          memberNumber: "KK-2026-000001",
          status: "ACTIVE",
          stakeholderGroup: "PENGEMBANGAN_USAHA",
          regionalUnitId: hq.id,
          joinedAt: new Date("2026-01-02T08:00:00+07:00"),
          tierLevel: "PLATINUM",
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
          { role: "PENGURUS_PUSAT", title: "Ketua Koperasi Pusat KODRATI", isPrimary: true },
          { role: "KEPALA_DIREKTORAT", directorate: "KEUANGAN_OPERASI", title: "Koordinator Pengurus Eksekutif" },
          { role: "ANGGOTA", title: "Anggota Pendiri" },
        ],
      },
    },
  });

  const suparmaji = await prisma.user.create({
    data: {
      email: "suparmaji.spi@kodrati.id",
      passwordHash: "demo-spi-2026",
      fullName: "S. Suparmaji",
      phone: "0811-9002-2026",
      avatarInitials: "SS",
      memberProfile: {
        create: {
          memberNumber: "KK-2026-000002",
          status: "ACTIVE",
          stakeholderGroup: "PENGEMBANGAN_USAHA",
          regionalUnitId: hq.id,
          joinedAt: new Date("2026-01-02T08:00:00+07:00"),
          tierLevel: "GOLD",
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
          { role: "PENGAWAS", title: "Ketua Pengawas Independen", isPrimary: true },
          { role: "SPI", title: "Pimpinan Satuan Pengawas Internal (Independen)" },
          { role: "ANGGOTA", title: "Anggota Aktif" },
        ],
      },
    },
  });

  const mitraLogistik = await prisma.user.create({
    data: {
      email: "logistik.nusantara@kodrati.id",
      passwordHash: "demo-logistik-2026",
      fullName: "Budi Santoso (Logistik Nusantara)",
      phone: "0813-7745-9088",
      avatarInitials: "BS",
      memberProfile: {
        create: {
          memberNumber: "KK-2026-000045",
          status: "ACTIVE",
          stakeholderGroup: "DISTRIBUTOR_JASA",
          regionalUnitId: unitJabar.id,
          joinedAt: new Date("2026-01-20T09:00:00+07:00"),
          tierLevel: "GOLD",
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
          { role: "MITRA_LOGISTIK", title: "Mitra Distribusi & Armada (Kelompok C)", isPrimary: true },
          { role: "ANGGOTA", title: "Anggota Kelompok C — Distributor & Jasa" },
        ],
      },
    },
  });

  const produsenKopi = await prisma.user.create({
    data: {
      email: "kelompok.tani.gayo@kodrati.id",
      passwordHash: "demo-produsen-2026",
      fullName: "KUB Kopi Gayo Lestari",
      phone: "0812-6004-5521",
      avatarInitials: "KG",
      memberProfile: {
        create: {
          memberNumber: "KK-2026-000078",
          status: "ACTIVE",
          stakeholderGroup: "PRODUSEN",
          regionalUnitId: unitSumut.id,
          joinedAt: new Date("2026-02-01T08:00:00+07:00"),
          tierLevel: "SILVER",
          pointsBalance: 3200,
          nikMasked: "1104••••••••5521",
          bankName: "Bank BRI",
          bankAccountMasked: "0053-••••-9901",
          pdpConsentAt: new Date("2026-02-01T08:10:00+07:00"),
          kycVerified: true,
        },
      },
      roles: {
        create: [{ role: "ANGGOTA", title: "Anggota Kelompok A — Produsen", isPrimary: true }],
      },
    },
  });

  const pemasokBeras = await prisma.user.create({
    data: {
      email: "tani.organik.cianjur@kodrati.id",
      passwordHash: "demo-pemasok-2026",
      fullName: "Sentra Padi Organik Cianjur",
      phone: "0815-2211-8800",
      avatarInitials: "SP",
      memberProfile: {
        create: {
          memberNumber: "KK-2026-000089",
          status: "ACTIVE",
          stakeholderGroup: "PEMASOK_PEDAGANG",
          regionalUnitId: unitJabar.id,
          joinedAt: new Date("2026-02-05T08:00:00+07:00"),
          tierLevel: "GOLD",
          pointsBalance: 7100,
          nikMasked: "3203••••••••8800",
          bankName: "Bank Mandiri",
          bankAccountMasked: "132-00-••••-5540",
          pdpConsentAt: new Date("2026-02-05T08:15:00+07:00"),
          kycVerified: true,
        },
      },
      roles: {
        create: [{ role: "ANGGOTA", title: "Anggota Kelompok B — Pemasok & Pedagang", isPrimary: true }],
      },
    },
  });

  const jermiaKeuangan = await prisma.user.create({
    data: {
      email: "jermia.keuangan@kodrati.id",
      passwordHash: "demo-keuangan-2026",
      fullName: "Jermia Eka Leksana",
      phone: "0811-8803-2026",
      avatarInitials: "JL",
      memberProfile: {
        create: {
          memberNumber: "KK-2026-000010",
          status: "ACTIVE",
          stakeholderGroup: "PENGEMBANGAN_USAHA",
          regionalUnitId: hq.id,
          joinedAt: new Date("2026-01-03T08:00:00+07:00"),
          tierLevel: "GOLD",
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
            title: "Direktur Keuangan & Operasi",
            isPrimary: true,
          },
          { role: "ANGGOTA", title: "Anggota Aktif" },
        ],
      },
    },
  });

  // 3. Savings Accounts for Oza Hotama (Simpanan Pokok 25rb sekali, Wajib 10rb/bulan)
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
      balance: 70000,
      autoDebitDay: 12,
      status: "LANCAR",
    },
  });

  const accTabAnggota = await prisma.savingsAccount.create({
    data: {
      userId: oza.id,
      accountType: "TABUNGAN_ANGGOTA",
      capitalBucket: "ALOKASI_SUKARELA_ANGGOTA",
      name: "Tabungan Anggota",
      balance: 1500000,
      targetAmount: 5000000,
      status: "AKTIF",
    },
  });

  const accTabPendidikan = await prisma.savingsAccount.create({
    data: {
      userId: oza.id,
      accountType: "TABUNGAN_PENDIDIKAN",
      capitalBucket: "ALOKASI_SUKARELA_ANGGOTA",
      name: "Tabungan Pendidikan",
      balance: 750000,
      targetAmount: 3000000,
      status: "AKTIF",
    },
  });

  await prisma.savingsAccount.create({
    data: {
      userId: oza.id,
      accountType: "TABUNGAN_HARI_RAYA",
      capitalBucket: "ALOKASI_SUKARELA_ANGGOTA",
      name: "Tabungan Hari Raya",
      balance: 500000,
      targetAmount: 2500000,
      status: "AKTIF",
    },
  });

  await prisma.savingsAccount.create({
    data: {
      userId: oza.id,
      accountType: "TABUNGAN_KESEHATAN",
      capitalBucket: "ALOKASI_SUKARELA_ANGGOTA",
      name: "Tabungan Kesehatan",
      balance: 0,
      targetAmount: 2000000,
      status: "AKTIF",
    },
  });

  // 4. Recent 5 Transactions for Oza Hotama (Exact Mockup Feed!)
  const seedTxs = [
    {
      idempotencyKey: "seed-tx-001",
      userId: oza.id,
      accountId: accWajib.id,
      txType: "SIMPANAN_WAJIB",
      direction: "CREDIT",
      amount: 10000,
      pointsDelta: 50,
      balanceBefore: 60000,
      balanceAfter: 70000,
      paymentChannel: "VA_MANDIRI",
      referenceCode: "KDR-20260712-0001",
      status: "BERHASIL",
      title: "Setoran Simpanan Wajib",
      description: "Iuran Simpanan Wajib Juli 2026 (Rp 10.000/bulan) melalui Virtual Account Bank Mandiri",
      createdAt: new Date("2026-07-12T10:24:00+07:00"),
    },
    {
      idempotencyKey: "seed-tx-002",
      userId: oza.id,
      accountId: accTabAnggota.id,
      txType: "MARKETPLACE",
      direction: "DEBIT",
      amount: 85000,
      pointsDelta: 0,
      balanceBefore: 1585000,
      balanceAfter: 1500000,
      paymentChannel: "QRIS",
      referenceCode: "KDR-20260711-0042",
      status: "BERHASIL",
      title: "Pembelian Produk UMKM",
      description: "Kopi Arabika Gayo Specialty 250g — Marketplace UMKM KODRATI",
      createdAt: new Date("2026-07-11T16:40:00+07:00"),
    },
    {
      idempotencyKey: "seed-tx-003",
      userId: oza.id,
      accountId: accTabPendidikan.id,
      txType: "TABUNGAN_SETOR",
      direction: "CREDIT",
      amount: 200000,
      pointsDelta: 20,
      balanceBefore: 550000,
      balanceAfter: 750000,
      paymentChannel: "VA_BCA",
      referenceCode: "KDR-20260710-0019",
      status: "BERHASIL",
      title: "Top Up Tabungan Pendidikan",
      description: "Alokasi dana terencana pendidikan anggota melalui VA BCA",
      createdAt: new Date("2026-07-10T09:15:00+07:00"),
    },
    {
      idempotencyKey: "seed-tx-004",
      userId: oza.id,
      accountId: accTabAnggota.id,
      txType: "CROWDFUNDING",
      direction: "DEBIT",
      amount: 500000,
      pointsDelta: 100,
      balanceBefore: 2085000,
      balanceAfter: 1585000,
      paymentChannel: "VA_MANDIRI",
      referenceCode: "KDR-20260708-0087",
      status: "BERHASIL",
      title: "Partisipasi Crowdfunding",
      description: "Modal Penyertaan Proyek Energi Bersama Panel Surya Desa (Perjanjian MP-2026-087)",
      createdAt: new Date("2026-07-08T14:05:00+07:00"),
    },
    {
      idempotencyKey: "seed-tx-005",
      userId: oza.id,
      accountId: accPokok.id,
      txType: "POIN_BONUS",
      direction: "CREDIT",
      amount: 0,
      pointsDelta: 150,
      balanceBefore: 100000,
      balanceAfter: 100000,
      paymentChannel: "POIN_SISTEM",
      referenceCode: "KDR-20260707-0115",
      status: "BERHASIL",
      title: "Poin Investasi (Bonus Belanja)",
      description: "Reward partisipasi transaksi UMKM & ketepatan Simpanan Wajib",
      createdAt: new Date("2026-07-07T11:30:00+07:00"),
    },
  ];

  await prisma.savingsTransaction.createMany({ data: seedTxs });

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
        memo: "Setoran Simpanan Wajib Oza Hotama (KK-2026-000123)",
      },
      {
        txGroupId: "JRN-SEED-001",
        accountCode: "3102",
        accountName: "Simpanan Wajib Anggota (Modal Sendiri)",
        capitalInstrument: "MODAL_SENDIRI",
        debit: 0,
        credit: 10000,
        memo: "Setoran Simpanan Wajib Oza Hotama (KK-2026-000123)",
      },
      {
        txGroupId: "JRN-SEED-002",
        accountCode: "1101",
        accountName: "Kas Escrow Proyek Produktif",
        capitalInstrument: "MODAL_PENYERTAAN",
        debit: 500000,
        credit: 0,
        memo: "Partisipasi Modal Penyertaan Panel Surya Desa",
      },
      {
        txGroupId: "JRN-SEED-002",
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
        name: "Simpanan Pokok & Simpanan Wajib Nasional",
        counterparty: "1.482 Anggota Aktif (5 Kelompok Pihak)",
        amount: 645000000,
        schemeDetail: "Ekuitas koperasi sesuai AD/ART — berhak atas perhitungan SHU tahunan",
        status: "AKTIF",
        notes: "Tercatat terpisah dari dana sukarela dan modal penyertaan.",
      },
      {
        instrumentType: "MODAL_SENDIRI",
        name: "Dana Cadangan & Hibah Pengembangan",
        counterparty: "Akumulasi SHU & Hibah Kelembagaan",
        amount: 185000000,
        schemeDetail: "Dana cadangan pemupukan modal kerja koperasi",
        status: "AKTIF",
        notes: "Tidak dapat dibagikan selama koperasi berdiri sesuai UU Perkoperasian.",
      },
      {
        instrumentType: "PINJAMAN_MITRA",
        name: "Fasilitas Modal Kerja Kemitraan LPDB-KUMKM",
        counterparty: "LPDB-KUMKM Kementerian Koperasi RI",
        amount: 500000000,
        schemeDetail: "Tenor 36 bulan • Angsuran terjadwal • Rasio DSCR terpantau 2.1x",
        maturityDate: new Date("2028-12-31T00:00:00+07:00"),
        status: "AKTIF",
        notes: "Khusus pembiayaan pengadaan komoditas B2B dengan kontrak offtaker terikat.",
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

  // 6. Marketplace UMKM & B2B Products
  const prodKopi = await prisma.product.create({
    data: {
      sku: "KDR-KPI-001",
      name: "Kopi Arabika Gayo Specialty 250g",
      category: "KOPI_NUSANTARA",
      description:
        "Biji kopi Arabika dataran tinggi Gayo (1.500 mdpl), proses semi-washed, sangrai medium. Lolos uji mutu kadar air & cupping score 84.5 oleh QC KODRATI.",
      unit: "Pouch 250g",
      retailPrice: 85000,
      wholesalePrice: 68000,
      minWholesaleQty: 12,
      hppEstimate: 54000,
      stock: 148,
      qcStatus: "LOLOS_QC",
      revenueModel: "TRADING_MARGIN",
      commissionRate: 0.12,
      producerId: produsenKopi.id,
      regionalUnitId: unitSumut.id,
      imageUrl: "/images/products/kopi-gayo.jpg",
      discountPercent: 30,
      isPromo: true,
      rating: 4.9,
      soldCount: 412,
    },
  });

  const prodBeras = await prisma.product.create({
    data: {
      sku: "KDR-BRS-002",
      name: "Beras Organik Pandan Wangi Cianjur 5kg",
      category: "HASIL_PERTANIAN",
      description:
        "Beras organik bersertifikat petani anggota Kelompok A Cianjur, pulen wangi alami tanpa pemutih. Tersedia harga grosir B2B untuk warung & koperasi daerah.",
      unit: "Karung 5kg",
      retailPrice: 112000,
      wholesalePrice: 96000,
      minWholesaleQty: 20,
      hppEstimate: 84000,
      stock: 320,
      qcStatus: "LOLOS_QC",
      revenueModel: "TRADING_MARGIN",
      commissionRate: 0.08,
      producerId: pemasokBeras.id,
      regionalUnitId: unitJabar.id,
      imageUrl: "/images/products/beras-cianjur.jpg",
      discountPercent: 10,
      isPromo: true,
      rating: 4.9,
      soldCount: 685,
    },
  });

  const prodMadu = await prisma.product.create({
    data: {
      sku: "KDR-MDU-003",
      name: "Madu Hutan Liar Sumbawa Murni 500ml",
      category: "OLAHAN_UMKM",
      description:
        "Madu nektar multiflora panen lestari anggota pengolah UMKM, dikemas higienis botol kaca bersegel mutu.",
      unit: "Botol 500ml",
      retailPrice: 135000,
      wholesalePrice: 110000,
      minWholesaleQty: 10,
      hppEstimate: 92000,
      stock: 94,
      qcStatus: "LOLOS_QC",
      revenueModel: "MARKETING_COMMISSION",
      commissionRate: 0.1,
      producerId: oza.id,
      regionalUnitId: hq.id,
      imageUrl: "/images/products/madu-sumbawa.jpg",
      discountPercent: 15,
      isPromo: true,
      rating: 4.8,
      soldCount: 230,
    },
  });

  await prisma.product.create({
    data: {
      sku: "KDR-KRJ-004",
      name: "Keranjang Anyaman Rotan Nusantara (Set 3)",
      category: "KERAJINAN",
      description:
        "Kerajinan tangan rotan alami karya pengrajin anggota binaan Unit Daerah. Kokoh, ramah lingkungan, siap pasar ritel & ekspor.",
      unit: "Set (3 pcs)",
      retailPrice: 195000,
      wholesalePrice: 158000,
      minWholesaleQty: 8,
      hppEstimate: 130000,
      stock: 56,
      qcStatus: "LOLOS_QC",
      revenueModel: "MARKETING_COMMISSION",
      commissionRate: 0.12,
      producerId: oza.id,
      regionalUnitId: unitJatim.id,
      imageUrl: "/images/products/rotan-nusantara.jpg",
      discountPercent: 0,
      isPromo: false,
      rating: 4.7,
      soldCount: 118,
    },
  });

  await prisma.product.create({
    data: {
      sku: "KDR-B2B-005",
      name: "Green Bean Kopi Toraja Sapan Grade 1 (10kg B2B)",
      category: "BAHAN_BAKU_B2B",
      description:
        "Pasokan bahan baku B2B bagi roastery & anggota pengolah UMKM. Dilengkapi sertifikat kadar air < 12% dan Berita Acara QC Gudang.",
      unit: "Karung 10kg",
      retailPrice: 1450000,
      wholesalePrice: 1320000,
      minWholesaleQty: 5,
      hppEstimate: 1180000,
      stock: 42,
      qcStatus: "LOLOS_QC",
      revenueModel: "TRADING_MARGIN",
      commissionRate: 0.09,
      producerId: produsenKopi.id,
      regionalUnitId: unitSumut.id,
      imageUrl: "/images/products/green-bean-toraja.jpg",
      discountPercent: 0,
      isPromo: false,
      rating: 5.0,
      soldCount: 74,
    },
  });

  await prisma.product.create({
    data: {
      sku: "KDR-SBL-006",
      name: "Sambal Roa Asap Manado Premium 200g",
      category: "OLAHAN_UMKM",
      description:
        "Olahan ikan roa asap khas Sulawesi Utara dari UMKM anggota terverifikasi P-IRT & Halal. Tanpa pengawet sintetis.",
      unit: "Jar 200g",
      retailPrice: 52000,
      wholesalePrice: 42000,
      minWholesaleQty: 15,
      hppEstimate: 34000,
      stock: 210,
      qcStatus: "LOLOS_QC",
      revenueModel: "MARKETING_COMMISSION",
      commissionRate: 0.1,
      producerId: oza.id,
      regionalUnitId: hq.id,
      imageUrl: "/images/products/sambal-roa.jpg",
      discountPercent: 20,
      isPromo: true,
      rating: 4.9,
      soldCount: 519,
    },
  });

  // 2 Cart Items for Oza (matches mockup cart badge "2")
  await prisma.cartItem.createMany({
    data: [
      { userId: oza.id, productId: prodKopi.id, quantity: 1 },
      { userId: oza.id, productId: prodMadu.id, quantity: 1 },
    ],
  });

  // 7. Orders across the 5-Stage Trade Control Workflow
  const order1 = await prisma.order.create({
    data: {
      orderNumber: "PO-KDR-2026-0104",
      buyerId: oza.id,
      buyerLabel: "Oza Hotama (Anggota UMKM)",
      regionalUnitId: hq.id,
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
      dueDate: new Date("2026-07-25T00:00:00+07:00"),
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

  // Active Logistics Shipment starting at Step 1 (MENUNGGU_JEMPUT) so Logistics can step through 1 -> 2 -> 3 -> 4!
  await prisma.order.create({
    data: {
      orderNumber: "PO-KDR-2026-0106",
      buyerId: oza.id,
      buyerLabel: "Koperasi Mitra UMKM Depok (B2B)",
      regionalUnitId: unitJabar.id,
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
      dueDate: new Date("2026-08-05T00:00:00+07:00"),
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

  // Order at Stage 1 (PO) ready for Admin Stage 1 -> 2 QC Verification + Photo test
  await prisma.order.create({
    data: {
      orderNumber: "PO-KDR-2026-0107",
      buyerId: oza.id,
      buyerLabel: "Oza Hotama (Anggota UMKM)",
      regionalUnitId: hq.id,
      channel: "B2C_ANGGOTA",
      revenueModel: "MARKETING_COMMISSION",
      subtotal: 405000,
      hppTotal: 276000,
      distributionCost: 18000,
      marginAmount: 40500,
      totalAmount: 423000,
      currentStage: "PO",
      paymentStatus: "LUNAS",
      paymentMethod: "QRIS",
      dueDate: new Date("2026-08-12T00:00:00+07:00"),
      logisticsPartnerId: mitraLogistik.id,
      waybillNumber: "SJ-KDR-2026-0107",
      shipmentStatus: "MENUNGGU_JEMPUT",
      shippingAddress: "Jl. Tebet Raya No. 44, Jakarta Selatan, DKI Jakarta",
      items: {
        create: [{ productId: prodMadu.id, quantity: 3, unitPrice: 135000, hppUnit: 92000 }],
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
      orderNumber: "PO-KDR-2026-0105",
      buyerId: pemasokBeras.id,
      buyerLabel: "Koperasi Konsumen Mitra Bandung (B2B)",
      regionalUnitId: unitJabar.id,
      channel: "B2B_KONSOLIDASI",
      revenueModel: "TRADING_MARGIN",
      subtotal: 19200000,
      hppTotal: 16800000,
      distributionCost: 650000,
      marginAmount: 1750000,
      totalAmount: 19850000,
      currentStage: "QC_RECEIPT",
      paymentStatus: "BELUM_LUNAS",
      paymentMethod: "TRANSFER_BANK",
      dueDate: new Date("2026-08-10T00:00:00+07:00"),
      logisticsPartnerId: mitraLogistik.id,
      waybillNumber: "SJ-KDR-2026-0105",
      shipmentStatus: "MENUNGGU_JEMPUT",
      shippingAddress: "Gudang Distribusi Bandung Timur, Jl. Soekarno Hatta No. 510, Bandung",
      items: {
        create: [{ productId: prodBeras.id, quantity: 200, unitPrice: 96000, hppUnit: 84000 }],
      },
      stageControls: {
        create: [
          {
            stage: "PO",
            status: "COMPLETED",
            actorId: engeline.id,
            actorRole: "PENGURUS_PUSAT",
            notes: "Konsolidasi PO B2B 1 ton Beras Organik Pandan Wangi.",
            evidenceType: "PO_TERKONFIRMASI",
            evidenceRef: "PO-KDR-2026-0105",
          },
          {
            stage: "QC_RECEIPT",
            status: "COMPLETED",
            actorId: jermiaKeuangan.id,
            actorRole: "KEPALA_DIREKTORAT",
            notes: "QC Gudang Cianjur: 200 karung lolos uji kadar air 11.8% & segel karung utuh.",
            qcPassedQty: 200,
            qcRejectedQty: 0,
            evidenceType: "BERITA_ACARA_QC",
            evidenceRef: "BA-QC-2026-0105",
            evidencePhotoUrl: "/images/products/beras-cianjur.jpg",
            evidencePhotoName: "qc-beras-0105.jpg",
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
      regionalUnitId: unitSumut.id,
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
      dueDate: new Date("2026-06-05T00:00:00+07:00"), // >30 days aging for KPI test!
      logisticsPartnerId: mitraLogistik.id,
      waybillNumber: "SJ-KDR-2026-0098",
      shipmentStatus: "TERKIRIM",
      shippingAddress: "Jl. Kemang Selatan VIII No. 12, Jakarta Selatan",
      podReceiverName: "Raka Pratama (Kepala Gudang)",
      podNotes: "Diterima lengkap 5 karung tanpa kerusakan kemasan.",
      podDeliveredAt: new Date("2026-05-20T14:20:00+07:00"),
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

  await prisma.order.create({
    data: {
      orderNumber: "PO-KDR-2026-0091",
      buyerId: oza.id,
      buyerLabel: "Oza Hotama (Anggota UMKM)",
      regionalUnitId: hq.id,
      channel: "B2C_ANGGOTA",
      revenueModel: "TRADING_MARGIN",
      subtotal: 85000,
      hppTotal: 54000,
      distributionCost: 12000,
      marginAmount: 19000,
      totalAmount: 97000,
      currentStage: "RECONCILIATION",
      paymentStatus: "LUNAS",
      paymentMethod: "QRIS",
      dueDate: new Date("2026-07-11T00:00:00+07:00"),
      logisticsPartnerId: mitraLogistik.id,
      waybillNumber: "SJ-KDR-2026-0091",
      shipmentStatus: "TERKIRIM",
      shippingAddress: "Jl. Tebet Raya No. 44, Jakarta Selatan",
      podReceiverName: "Oza Hotama",
      podNotes: "Barang diterima baik.",
      podDeliveredAt: new Date("2026-07-11T17:45:00+07:00"),
      podSignatureCode: "POD-SIG-9102K",
      podPhotoUrl: "/images/products/kopi-gayo.jpg",
      podPhotoName: "pod-kopi-0091.jpg",
      items: {
        create: [{ productId: prodKopi.id, quantity: 1, unitPrice: 85000, hppUnit: 54000 }],
      },
      stageControls: {
        create: [
          {
            stage: "PO",
            status: "COMPLETED",
            actorId: engeline.id,
            actorRole: "PENGURUS_PUSAT",
            notes: "PO Anggota tercatat.",
            evidenceType: "PO_TERKONFIRMASI",
            evidenceRef: "PO-KDR-2026-0091",
          },
          {
            stage: "QC_RECEIPT",
            status: "COMPLETED",
            actorId: jermiaKeuangan.id,
            actorRole: "KEPALA_DIREKTORAT",
            notes: "Lolos QC.",
            qcPassedQty: 1,
            qcRejectedQty: 0,
            evidenceType: "BERITA_ACARA_QC",
            evidenceRef: "BA-QC-2026-0091",
            evidencePhotoUrl: "/images/products/kopi-gayo.jpg",
            evidencePhotoName: "qc-0091.jpg",
          },
          {
            stage: "SHIPMENT_POD",
            status: "COMPLETED",
            actorId: mitraLogistik.id,
            actorRole: "MITRA_LOGISTIK",
            notes: "Terkirim sesuai SLA.",
            evidenceType: "POD_BUKTI_TERIMA",
            evidenceRef: "POD-SIG-9102K",
            evidencePhotoUrl: "/images/showcase-marketplace.jpg",
            evidencePhotoName: "pod-0091.jpg",
          },
          {
            stage: "INVOICE_AGING",
            status: "COMPLETED",
            actorId: jermiaKeuangan.id,
            actorRole: "KEPALA_DIREKTORAT",
            notes: "Pembayaran QRIS terverifikasi mutasi bank.",
            evidenceType: "INVOICE_DAN_POD",
            evidenceRef: "INV-KDR-2026-0091",
            evidencePhotoUrl: "/images/promo-produk-lokal.jpg",
            evidencePhotoName: "inv-0091.jpg",
          },
          {
            stage: "RECONCILIATION",
            status: "COMPLETED",
            actorId: jermiaKeuangan.id,
            actorRole: "KEPALA_DIREKTORAT",
            notes: "Jurnal terbukukan & dana pemasok dilunasi.",
            evidenceType: "BUKTI_PELUNASAN_PEMASOK",
            evidenceRef: "TRF-KDR-2026-0091",
            evidencePhotoUrl: "/images/promo-produk-lokal.jpg",
            evidencePhotoName: "trf-0091.jpg",
          },
        ],
      },
    },
  });

  // 8. Crowdfunding Projects (Modal Penyertaan PP No. 33/1998)
  const projSolar = await prisma.crowdfundingProject.create({
    data: {
      slug: "panel-surya-desa",
      title: "Proyek Energi Bersama Panel Surya Desa",
      sector: "Energi Bersih & Pertanian",
      regionalUnitId: unitJabar.id,
      targetAmount: 500000000,
      collectedAmount: 340000000, // 68% exact mockup!
      minParticipation: 100000,
      tenorMonths: 24,
      projectedYieldNote: "Bagi hasil berbasis kinerja riil penjualan listrik & efisiensi irigasi (non-fixed, estimasi indikatif 9%–13%/tahun)",
      riskLevel: "TERUKUR",
      feasibilitySummary:
        "Studi kelayakan oleh Direktorat Investasi & Pengembangan Usaha menunjukkan penghematan biaya pompa irigasi 42% bagi 180 petani anggota di Garut & Cianjur dengan offtake koperasi daerah.",
      progressNote: "Tahap 1 pengadaan modul surya 45 kWp selesai; instalasi inverter & gardu desa dijadwalkan Agustus 2026.",
      status: "OPEN",
      imageUrl: "/images/promo-panel-surya.jpg",
      deadline: new Date("2026-09-30T23:59:59+07:00"),
    },
  });

  await prisma.crowdfundingProject.create({
    data: {
      slug: "agregasi-beras-jabar",
      title: "Penggilingan & Agregasi Beras Terpadu Jawa Barat",
      sector: "Pangan & Agribisnis",
      regionalUnitId: unitJabar.id,
      targetAmount: 350000000,
      collectedAmount: 262500000, // 75%
      minParticipation: 250000,
      tenorMonths: 18,
      projectedYieldNote: "Bagi hasil berbasis margin bersih perdagangan beras terverifikasi (non-fixed, laporan bulanan)",
      riskLevel: "RENDAH",
      feasibilitySummary:
        "Kontrak pasok B2B telah terikat dengan 14 koperasi konsumen dan jaringan ritel daerah. Dilengkapi kontrol stok FIFO dan asuransi gudang.",
      progressNote: "Mesin rice milling unit kapasitas 2 ton/hari sedang kalibrasi di Hub Cianjur.",
      status: "OPEN",
      imageUrl: "/images/projects/penggilingan-beras.jpg",
      deadline: new Date("2026-08-31T23:59:59+07:00"),
    },
  });

  await prisma.crowdfundingProject.create({
    data: {
      slug: "rumah-kemas-kopi-umkm",
      title: "Rumah Pengemasan Kopi Specialty UMKM Nusantara",
      sector: "Hilirisasi UMKM",
      regionalUnitId: unitSumut.id,
      targetAmount: 250000000,
      collectedAmount: 145000000, // 58%
      minParticipation: 100000,
      tenorMonths: 12,
      projectedYieldNote: "Bagi hasil dari biaya jasa pengemasan & margin ekspor kopi anggota (non-fixed)",
      riskLevel: "MENENGAH",
      feasibilitySummary:
        "Meningkatkan nilai jual kopi petani Gayo & Toraja hingga 28% melalui standarisasi kemasan bervalve dan sertifikasi mutu pangan.",
      progressNote: "Perizinan P-IRT & Halal fasilitas kemas bersama dalam tahap verifikasi akhir.",
      status: "OPEN",
      imageUrl: "/images/projects/rumah-kemas-kopi.jpg",
      deadline: new Date("2026-10-15T23:59:59+07:00"),
    },
  });

  await prisma.projectParticipation.create({
    data: {
      projectId: projSolar.id,
      userId: oza.id,
      amount: 500000,
      agreementCode: "MP-2026-087-KDR",
      agreedAt: new Date("2026-07-08T14:05:00+07:00"),
      status: "TERCATAT",
    },
  });

  // 9. Program & Kegiatan (Direktorat Pendidikan & E-Governance)
  const progMarketing = await prisma.programEvent.create({
    data: {
      title: "Pelatihan Digital Marketing UMKM",
      category: "PELATIHAN",
      dateLabel: "20 Juli 2026 • Online & Offline",
      eventDate: new Date("2026-07-20T09:00:00+07:00"),
      mode: "Online & Offline",
      location: "Aula Kantor Pusat KODRATI Jakarta Selatan & Zoom",
      directorate: "Direktorat Pendidikan (Achmad Rivai)",
      quota: 150,
      registeredCount: 112,
      pointsReward: 75,
      imageUrl: "/images/promo-digital-marketing.jpg",
      description:
        "Pelatihan intensif strategi foto produk, katalogisasi Marketplace UMKM KODRATI, optimasi konten lokal, dan manajemen pesanan B2B/B2C.",
    },
  });

  await prisma.programEvent.create({
    data: {
      title: "Rapat Kelompok Pihak D — Pengolah & UMKM (Pemilihan Utusan RAT)",
      category: "RAPAT_KELOMPOK",
      dateLabel: "28 Juli 2026 • Hybrid Nasional",
      eventDate: new Date("2026-07-28T13:30:00+07:00"),
      mode: "Online & Offline",
      location: "Portal E-Governance KODRATI & 3 Unit Daerah",
      directorate: "Direktorat Keanggotaan, SDM & Layanan (Rita Nopita)",
      quota: 300,
      registeredCount: 198,
      pointsReward: 100,
      imageUrl: "/images/programs/rapat-anggota.jpg",
      description:
        "Agenda resmi berjenjang Koperasi Multi Pihak untuk menghimpun aspirasi kelompok UMKM serta menetapkan mandat utusan menuju Rapat Anggota Paripurna.",
    },
  });

  await prisma.programEvent.create({
    data: {
      title: "Workshop Standarisasi Mutu QC & Kemasan Ekspor",
      category: "WEBINAR",
      dateLabel: "4 Agustus 2026 • Online",
      eventDate: new Date("2026-08-04T10:00:00+07:00"),
      mode: "Online",
      location: "Zoom Webinar KODRATI Academy",
      directorate: "Direktorat Usaha / Pusat Laba (Julisa Syari Natanegara)",
      quota: 200,
      registeredCount: 84,
      pointsReward: 60,
      imageUrl: "/images/programs/workshop-qc.jpg",
      description:
        "Panduan praktis pemenuhan standar penerimaan gudang, sertifikasi P-IRT/Halal, dan penetapan HPP agar produk anggota kompetitif di pasar nasional.",
    },
  });

  await prisma.eventRegistration.create({
    data: {
      eventId: progMarketing.id,
      userId: engeline.id,
      ticketCode: "TKT-KDR-2026-0001",
      attended: false,
    },
  });

  // 10. Governance E-Voting Proposals (RAT & Kelompok Pihak)
  const prop1 = await prisma.governanceProposal.create({
    data: {
      title: "Pengesahan Alokasi SHU Tahun Buku 2026 (40% Jasa Usaha, 25% Jasa Modal, 20% Cadangan)",
      level: "RAT_PARIPURNA",
      summary:
        "Usulan proporsi pembagian Sisa Hasil Usaha yang memprioritaskan partisipasi aktif transaksi anggota di Marketplace dan agregasi komoditas.",
      status: "AKTIF",
      closesAt: new Date("2026-08-15T23:59:59+07:00"),
    },
  });

  await prisma.governanceProposal.create({
    data: {
      title: "Mandat Utusan Kelompok D (Pengolah & UMKM) untuk Pengadaan Rumah Kemas Bersama",
      level: "KELOMPOK_PIHAK",
      summary:
        "Penetapan 3 utusan perwakilan Kelompok D dan persetujuan prinsip penggunaan Modal Penyertaan untuk fasilitas pengemasan higienis.",
      status: "AKTIF",
      closesAt: new Date("2026-07-30T23:59:59+07:00"),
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

  // 11. SPI / Pengawas Data: 6 Risks, COI Declarations, Audit Findings, Audit Logs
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
        title: "Plafon & Kadaluarsa Stok Komoditas Pangan",
        severity: "RENDAH",
        indicator: "Perputaran stok rata-rata 14 hari (target < 21 hari)",
        threshold: "Stok mengendap > 30 hari tidak melebihi 8%",
        mitigation: "Sistem FEFO/FIFO dan pemeriksaan QC berkala pada Unit Daerah.",
        ownerDir: "Direktorat Usaha / Pusat Laba",
        status: "TERKENDALI",
      },
      {
        code: "RSK-03",
        category: "PINJAMAN_MITRA",
        title: "Rasio Beban Pinjaman Mitra vs Modal Sendiri",
        severity: "RENDAH",
        indicator: "Rasio Pinjaman/Modal Sendiri 0,60x (DSCR 2,1x)",
        threshold: "Maksimal 1,5x Modal Sendiri; DSCR minimal 1,5x",
        mitigation: "Pemisahan rekening pembayaran pinjaman & verifikasi kontrak offtake sebelum penarikan fasilitas.",
        ownerDir: "Direktorat Keuangan & Operasi",
        status: "TERKENDALI",
      },
      {
        code: "RSK-04",
        category: "KONFLIK_KEPENTINGAN",
        title: "Transaksi Pihak Berelasi & Konflik Kepentingan Pengurus",
        severity: "SEDANG",
        indicator: "100% pengurus & kepala direktorat telah mengisi deklarasi 2026",
        threshold: "Wajib deklarasi tertulis & persetujuan independen Pengawas",
        mitigation: "Register COI terbuka untuk SPI dan wajib abstain pada pemungutan suara terkait.",
        ownerDir: "Direktorat Kerjasama, Risiko & Legal",
        status: "TERKENDALI",
      },
      {
        code: "RSK-05",
        category: "KEPATUHAN_IZIN",
        title: "Kepatuhan Badan Hukum Multi Pihak, OSS/NIB/KBLI & PMSE",
        severity: "RENDAH",
        indicator: "NIB & KBLI Pemasaran aktif; pengecualian USP & PJP terpenuhi",
        threshold: "Zero pelanggaran regulasi Permenkop 8/2021 & Permendag 19/2026",
        mitigation: "Review legal berkala kuartalan dan pemisahan pembukuan 3 instrumen modal.",
        ownerDir: "Direktorat Kerjasama, Risiko & Legal",
        status: "TERKENDALI",
      },
      {
        code: "RSK-06",
        category: "KEAMANAN_PDP",
        title: "Pelindungan Data Pribadi Anggota (UU No. 27/2022)",
        severity: "RENDAH",
        indicator: "100% persetujuan PDP tercatat; NIK/NPWP/rekening termasking",
        threshold: "Zero insiden kebocoran data; SLA respon hak subjek data ≤ 3x24 jam",
        mitigation: "RBAC ketat, audit log immutable, dan kanal pengaduan PDP aktif di Portal Anggota.",
        ownerDir: "Direktorat Teknologi & Produk",
        status: "TERKENDALI",
      },
    ],
  });

  await prisma.conflictOfInterestDeclaration.createMany({
    data: [
      {
        userId: engeline.id,
        roleTitle: "Ketua Pengurus Pusat",
        relatedParty: "Tidak ada afiliasi pemasok langsung (Nihil)",
        description: "Deklarasi tahunan kepatuhan bebas konflik kepentingan pengadaan komoditas 2026.",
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
          "Invoice senilai Rp 6.820.000 telah melewati tanggal jatuh tempo 5 Juni 2026 tanpa surat peringatan kedua otomatis.",
        capaPlan:
          "Aktifkan pengingat penagihan H-7, H+1, dan H+14 serta konfirmasi jadwal bayar dengan Roastery Nusantara sebelum 25 Juli 2026.",
        status: "PROSES_CAPA",
        reportedTo: "Pengawas Independen (S. Suparmaji)",
        dueDate: new Date("2026-07-25T00:00:00+07:00"),
      },
      {
        code: "SPI-2026-005",
        title: "Standarisasi Lampiran Foto Berita Acara QC di Unit Daerah Jawa Barat",
        directorate: "Direktorat Usaha / Pusat Laba",
        severity: "MINOR",
        description:
          "Dua penerimaan stok beras belum menyertakan catatan hasil pengukuran kadar air secara numerik pada catatan QC.",
        capaPlan:
          "Wajibkan kolom kadar air & jumlah lolos/retur pada formulir Tahap 2 Penerimaan & QC.",
        status: "TERBUKA",
        reportedTo: "Pengawas Independen (S. Suparmaji)",
        dueDate: new Date("2026-08-05T00:00:00+07:00"),
      },
    ],
  });

  // 12. Notifications (3 unread for Oza — exact mockup badge "3")
  await prisma.notification.createMany({
    data: [
      {
        userId: oza.id,
        title: "Simpanan Wajib Juli 2026 Tercatat",
        body: "Setoran Rp 250.000 melalui VA Mandiri telah masuk ke pembukuan Modal Sendiri (+50 Poin).",
        category: "SIMPANAN",
        link: "/simpanan",
        isRead: false,
      },
      {
        userId: oza.id,
        title: "Pesanan PO-KDR-2026-0104 Dalam Pengiriman",
        body: "Mitra Logistik Nusantara sedang mengantarkan 2 karung Beras Organik Pandan Wangi.",
        category: "MARKETPLACE",
        link: "/marketplace",
        isRead: false,
      },
      {
        userId: oza.id,
        title: "Update Proyek Panel Surya Desa (68% Terpenuhi)",
        body: "Tahap pengadaan modul surya 45 kWp selesai. Lihat laporan progres terbaru.",
        category: "CROWDFUNDING",
        link: "/crowdfunding",
        isRead: false,
      },
    ],
  });

  // 13. Messages (1 unread for Oza — exact mockup badge "1")
  await prisma.message.create({
    data: {
      senderId: engeline.id,
      recipientId: oza.id,
      subject: "Undangan Pelatihan Digital Marketing UMKM & Rapat Kelompok D",
      body: "Halo Oza, terima kasih atas kontribusi aktif Anda di Kelompok D (Pengolah & UMKM). Jangan lupa mendaftar Pelatihan Digital Marketing pada 20 Juli 2026 dan memberikan suara pada E-Governance RAT.",
      isRead: false,
    },
  });

  // 14. Initial Immutable Audit Trail entries
  await prisma.auditLog.createMany({
    data: [
      {
        actorId: engeline.id,
        actorName: "Engeline Kawilarang",
        actorRole: "PENGURUS_PUSAT",
        action: "APPROVE_PO_CONSOLIDATION",
        entityType: "Order",
        entityId: order1.id,
        afterJson: JSON.stringify({ orderNumber: "PO-KDR-2026-0104", stage: "PO", totalAmount: 242000 }),
      },
      {
        actorId: jermiaKeuangan.id,
        actorName: "Jermia Eka Leksana",
        actorRole: "KEPALA_DIREKTORAT",
        action: "VERIFY_QC_RECEIPT",
        entityType: "Order",
        entityId: order1.id,
        afterJson: JSON.stringify({ orderNumber: "PO-KDR-2026-0104", stage: "QC_RECEIPT", qcPassedQty: 2 }),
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

  console.log("Seed Koperasi Digital KODRATI selesai dengan sukses!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
