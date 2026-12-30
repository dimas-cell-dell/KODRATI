export const STAKEHOLDER_GROUPS = {
  PRODUSEN: {
    code: "A",
    label: "Kelompok A — Produsen",
    shortLabel: "Kelompok Produsen",
    description: "Petani, pekebun, peternak, nelayan, dan pengrajin penyedia komoditas/produk.",
  },
  PEMASOK_PEDAGANG: {
    code: "B",
    label: "Kelompok B — Pemasok & Pedagang",
    shortLabel: "Kelompok Pemasok",
    description: "Pedagang, pemasok, pemilik usaha, dan agen pengadaan/penjualan.",
  },
  DISTRIBUTOR_JASA: {
    code: "C",
    label: "Kelompok C — Distributor & Jasa",
    shortLabel: "Kelompok Jasa & Logistik",
    description: "Pelaku distribusi, logistik, transportasi, travel, EO, bimbel, dan jasa anggota.",
  },
  PENGOLAH_UMKM: {
    code: "D",
    label: "Kelompok D — Pengolah & UMKM",
    shortLabel: "Kelompok UMKM",
    description: "Pengolah hasil, pengemasan, dan pengembangan produk turunan UMKM.",
  },
  PENGEMBANGAN_USAHA: {
    code: "E",
    label: "Kelompok E — Pengembangan Usaha",
    shortLabel: "Pengembangan Usaha",
    description: "Individu aktif dalam proyek bersama dan kemitraan usaha produktif.",
  },
} as const;

export type StakeholderGroupKey = keyof typeof STAKEHOLDER_GROUPS;

export const DIRECTORATES = [
  {
    key: "KEANGGOTAAN_SDM",
    code: "DIR-01",
    name: "Direktorat Keanggotaan, SDM & Layanan",
    head: "Rita Nopita",
    mandate: "Verifikasi KYC anggota, klasifikasi 5 kelompok pihak, e-KTA 4 tier, dan pusat bantuan.",
  },
  {
    key: "KERJASAMA_RISIKO_LEGAL",
    code: "DIR-02",
    name: "Direktorat Kerjasama, Risiko & Legal",
    head: "Indra Patra",
    mandate: "Kontrak mitra/KSP berizin, izin jasa PPIU/BPW/EO, deklarasi COI, dan manajemen 6 risiko.",
  },
  {
    key: "KEUANGAN_OPERASI",
    code: "DIR-03",
    name: "Direktorat Keuangan & Operasi",
    head: "Jermia Eka Leksana",
    mandate: "Pembukuan konsolidasi 3 tingkat, pemisahan 3 instrumen modal, penempatan jaminan, dan usulan SHU.",
  },
  {
    key: "USAHA_PUSAT_LABA",
    code: "DIR-04",
    name: "Direktorat Usaha / Pusat Laba",
    head: "Julisa Syari Natanegara",
    mandate: "Kurasi berjenjang Toko Kota → Provinsi → Nasional, skema Titip Jual vs Beli Putus, dan jasa anggota.",
  },
  {
    key: "TEKNOLOGI_PRODUK",
    code: "DIR-05",
    name: "Direktorat Teknologi & Produk",
    head: "Edwan Iskandar",
    mandate: "Platform digital bersama, QR non-PII, integrasi pembayaran berizin, dan kepatuhan UU PDP.",
  },
  {
    key: "MARKETING",
    code: "DIR-06",
    name: "Direktorat Marketing",
    head: "Teuku Mirza Muharsyah",
    mandate: "Promosi produk UMKM anggota, katalog nasional, kemitraan B2B, dan komunikasi anggota.",
  },
  {
    key: "INVESTASI_USAHA",
    code: "DIR-07",
    name: "Direktorat Investasi & Pengembangan Usaha",
    head: "Muhamad Aditya",
    mandate: "Kurasi proyek Modal Penyertaan (PP 33/1998), studi kelayakan, dan pengembangan unit usaha.",
  },
  {
    key: "PENDIDIKAN",
    code: "DIR-08",
    name: "Direktorat Pendidikan",
    head: "Achmad Rivai",
    mandate: "Pelatihan kurasi UMKM, literasi perkoperasian, agenda RAT, dan sertifikasi digital anggota.",
  },
] as const;

export const ORGANIZATION_LEADERSHIP = {
  legalName: "Koperasi Pemasaran Multi Pihak Digital Rakyat Indonesia Kodrati",
  shortName: "KOPERASI KODRATI",
  legalBasis:
    "UU No. 25/1992 • Permenkop UKM No. 8/2021 & No. 8/2023 • PP No. 33/1998 • Permendag No. 19/2026 • UU PDP No. 27/2022",
  address:
    "Jl. Sultan Agung No. 9, RT.1/RW.1, Guntur, Kecamatan Setiabudi, Kota Jakarta Selatan, DKI Jakarta 12980",
  pembina: [
    {
      name: "Muhammad Nazaruddin",
      role: "Mitra Pembina / Penasihat (Pembinaan & Sosialisasi — Non-Kendali Rekening/Aset)",
    },
  ],
  pengawas: [
    { name: "S. Suparmaji", role: "Ketua Pengawas Independen" },
    { name: "Tri Firdaus Akbarsyah", role: "Anggota Pengawas Independen" },
    { name: "Arsan Latif", role: "Anggota Pengawas Independen" },
  ],
  pengurusInti: [
    { name: "Engeline Kawilarang", role: "Ketua" },
    { name: "Soegondo Makmur", role: "Wakil Ketua I" },
    { name: "Yunda Lestari", role: "Wakil Ketua II" },
    { name: "Boni Agustino", role: "Sekretaris I" },
    { name: "Sonny Listhon", role: "Sekretaris II" },
    { name: "Sarju Widigdo", role: "Bendahara" },
  ],
} as const;

// ============================================================================
// IURAN, SIMPANAN & KEPATUHAN KOPERASI PEMASARAN (NON-BANK / NON-KSP)
// ============================================================================

export const SIMPANAN_POKOK_AMOUNT = 25_000;
export const SIMPANAN_WAJIB_MONTHLY_AMOUNT = 10_000;
export const SIMPANAN_WAJIB_ANNUAL_AMOUNT = 120_000;
export const ADMIN_CARD_FEE_AMOUNT = 15_000; // Usulan administrasi & kartu (perlu diputuskan rapat pendiri)
export const FIRST_MONTH_TOTAL_ESTIMATE =
  SIMPANAN_POKOK_AMOUNT + SIMPANAN_WAJIB_MONTHLY_AMOUNT + ADMIN_CARD_FEE_AMOUNT; // Rp 50.000
export const FIRST_YEAR_OWNED_SAVINGS = SIMPANAN_POKOK_AMOUNT + SIMPANAN_WAJIB_ANNUAL_AMOUNT; // Rp 145.000
export const FIRST_YEAR_TOTAL_OUTFLOW = FIRST_YEAR_OWNED_SAVINGS + ADMIN_CARD_FEE_AMOUNT; // Rp 160.000

export const STORE_EVALUATION_NOTE =
  "Bila toko lebih banyak melayani belanja anggota daripada memasarkan produknya, jenis koperasi perlu ditinjau ulang.";

export const AD_ART_DRAFT_NOTE =
  "Ini draf bahan pembahasan. Redaksi akhir ditentukan bersama Notaris.";

export const SERVICE_DISCLAIMER_TEXT =
  "Koperasi memasarkan dan mencatat. Anggota tetap menjadi penyelenggara dan bertanggung jawab atas jasanya. Komisi masuk pendapatan koperasi dan kembali ke anggota sebagai bagian dari SHU.";

// ============================================================================
// 4 TIER ANGGOTA (CLASSIC, SILVER, GOLD, PLATINUM) — BUKAN PINJAMAN INTERNAL
// ============================================================================

export type MemberTierCode = "CLASSIC" | "SILVER" | "GOLD" | "PLATINUM";

export interface MemberTierSpec {
  code: MemberTierCode;
  order: 1 | 2 | 3 | 4;
  name: string;
  shortName: string;
  requirement: string;
  proposedCeiling: number;
  collateralAmount: number;
  coverageRatio: number; // % of ceiling covered by penempatan jaminan (2% Gold, 5% Platinum)
  note: string;
  cardStyle: "putih-bingkai-merah" | "perak" | "emas" | "hitam-emas";
  decisionStatus: string;
  riskWarning: string | null;
}

export const MEMBER_TIERS: Record<MemberTierCode, MemberTierSpec> = {
  CLASSIC: {
    code: "CLASSIC",
    order: 1,
    name: "Tier 1 Classic",
    shortName: "Classic",
    requirement: "Simpanan Pokok Rp25.000 dan Simpanan Wajib rutin Rp10.000/bulan",
    proposedCeiling: 10_000_000,
    collateralAmount: 0,
    coverageRatio: 0,
    note: "Verifikasi kelayakan oleh mitra atau KSP berizin",
    cardStyle: "putih-bingkai-merah",
    decisionStatus: "Menunggu keputusan rapat",
    riskWarning: null,
  },
  SILVER: {
    code: "SILVER",
    order: 2,
    name: "Tier 2 Silver",
    shortName: "Silver",
    requirement: "Simpanan Wajib 12 bulan di muka (Rp120.000)",
    proposedCeiling: 25_000_000,
    collateralAmount: 0,
    coverageRatio: 0,
    note: "Verifikasi kelayakan oleh mitra atau KSP berizin",
    cardStyle: "perak",
    decisionStatus: "Menunggu keputusan rapat",
    riskWarning: null,
  },
  GOLD: {
    code: "GOLD",
    order: 3,
    name: "Tier 3 Gold",
    shortName: "Gold",
    requirement: "Penempatan jaminan Rp1.000.000",
    proposedCeiling: 50_000_000,
    collateralAmount: 1_000_000,
    coverageRatio: 2,
    note: "Penempatan jaminan dikunci sampai pembiayaan mitra lunas",
    cardStyle: "emas",
    decisionStatus: "Menunggu keputusan rapat",
    riskWarning:
      "Peringatan risiko: Penempatan jaminan Rp1.000.000 hanya menutup 2% dari batas atas plafon Rp50.000.000. Penilaian kelayakan sepenuhnya dilakukan mitra atau KSP berizin.",
  },
  PLATINUM: {
    code: "PLATINUM",
    order: 4,
    name: "Tier 4 Platinum",
    shortName: "Platinum",
    requirement: "Penempatan jaminan Rp5.000.000",
    proposedCeiling: 100_000_000,
    collateralAmount: 5_000_000,
    coverageRatio: 5,
    note: "Penempatan jaminan dikunci sampai pembiayaan mitra lunas",
    cardStyle: "hitam-emas",
    decisionStatus: "Menunggu keputusan rapat",
    riskWarning:
      "Peringatan risiko: Penempatan jaminan Rp5.000.000 hanya menutup 5% dari batas atas plafon Rp100.000.000. Penilaian kelayakan sepenuhnya dilakukan mitra atau KSP berizin.",
  },
};

export const MEMBER_TIER_LIST: MemberTierSpec[] = [
  MEMBER_TIERS.CLASSIC,
  MEMBER_TIERS.SILVER,
  MEMBER_TIERS.GOLD,
  MEMBER_TIERS.PLATINUM,
];

export function getMemberTier(tierCode?: string | null): MemberTierSpec {
  const normalized = (tierCode || "CLASSIC").toUpperCase() as MemberTierCode;
  return MEMBER_TIERS[normalized] ?? MEMBER_TIERS.CLASSIC;
}

export function computeCollateralCoverageRatio(collateralAmount: number, proposedCeiling: number): number {
  if (proposedCeiling <= 0 || collateralAmount <= 0) return 0;
  return Number(((collateralAmount / proposedCeiling) * 100).toFixed(2));
}

// ============================================================================
// TUNGGAKAN 6 BULAN & FORCE MAJEURE (PERLINDUNGAN SIMPANAN UU 25/1992)
// ============================================================================

export type ArrearsEvaluationStatus = "AKTIF" | "PERINGATAN" | "AKTIF_KERINGANAN" | "PASIF";

export interface ArrearsEvaluationResult {
  months: number;
  hasVerifiedForceMajeure: boolean;
  status: ArrearsEvaluationStatus;
  statusLabel: string;
  stageLabel: string;
  stepIndex: number; // 0..4
  forfeitedRights: string[];
  protectedSavingsAmount: number;
  savingsProtectionNote: string;
  canReactivate: boolean;
  canSubmitObjection: boolean;
}

export function evaluateArrearsStatus(
  months: number,
  hasVerifiedForceMajeure: boolean,
  totalSimpananMilikAnggota: number
): ArrearsEvaluationResult {
  const safeMonths = Math.max(0, Math.min(24, Math.floor(months)));
  const protectedSavings = Math.max(0, Math.round(totalSimpananMilikAnggota));
  const protectionNote =
    "Simpanan Pokok dan Simpanan Wajib yang sudah disetor tetap milik anggota (modal sendiri, bukan biaya) dan dikembalikan sesuai ART setelah kewajiban anggota diselesaikan.";

  if (safeMonths === 0) {
    return {
      months: 0,
      hasVerifiedForceMajeure,
      status: "AKTIF",
      statusLabel: "Aktif",
      stageLabel: "Lancar — seluruh kewajiban Simpanan Wajib terpenuhi",
      stepIndex: 0,
      forfeitedRights: [],
      protectedSavingsAmount: protectedSavings,
      savingsProtectionNote: protectionNote,
      canReactivate: true,
      canSubmitObjection: false,
    };
  }

  if (safeMonths <= 2) {
    return {
      months: safeMonths,
      hasVerifiedForceMajeure,
      status: "AKTIF",
      statusLabel: "Aktif (Pengingat)",
      stageLabel: "Bulan 1–2: Pengingat lewat aplikasi",
      stepIndex: 1,
      forfeitedRights: [],
      protectedSavingsAmount: protectedSavings,
      savingsProtectionNote: protectionNote,
      canReactivate: true,
      canSubmitObjection: false,
    };
  }

  if (safeMonths <= 5) {
    return {
      months: safeMonths,
      hasVerifiedForceMajeure,
      status: "PERINGATAN",
      statusLabel: "Peringatan",
      stageLabel: "Bulan 3–5: Surat dan tawaran cicilan",
      stepIndex: 2,
      forfeitedRights: [],
      protectedSavingsAmount: protectedSavings,
      savingsProtectionNote: protectionNote,
      canReactivate: true,
      canSubmitObjection: false,
    };
  }

  if (hasVerifiedForceMajeure) {
    return {
      months: safeMonths,
      hasVerifiedForceMajeure: true,
      status: "AKTIF_KERINGANAN",
      statusLabel: "Aktif — Keringanan Force Majeure",
      stageLabel:
        "Bulan 6: Bukti force majeure diterima — bebas sanksi, status tetap aktif selama masa keringanan",
      stepIndex: 3,
      forfeitedRights: [],
      protectedSavingsAmount: protectedSavings,
      savingsProtectionNote: protectionNote,
      canReactivate: true,
      canSubmitObjection: false,
    };
  }

  return {
    months: safeMonths,
    hasVerifiedForceMajeure: false,
    status: "PASIF",
    statusLabel: "Pasif",
    stageLabel:
      "Bulan 6 tanpa bukti force majeure tertulis — status menjadi Pasif (dapat ditingkatkan ke Diberhentikan sesuai ART)",
    stepIndex: 4,
    forfeitedRights: [
      "SHU tahun berjalan",
      "Hak suara di Rapat Anggota",
      "Akses tier, promo, dan diskon",
      "Biaya administrasi Rp15.000",
    ],
    protectedSavingsAmount: protectedSavings,
    savingsProtectionNote: protectionNote,
    canReactivate: true,
    canSubmitObjection: true,
  };
}

export const FORCE_MAJEURE_CATEGORIES = [
  {
    key: "BENCANA_ALAM",
    label: "Bencana Alam",
    exampleEvidence: "Surat keterangan kelurahan/BPBD atau dokumentasi terdampak bencana",
    proposedRelief: "JADWAL_ULANG",
    reliefLabel: "Penjadwalan ulang Simpanan Wajib hingga pemulihan",
  },
  {
    key: "SAKIT_BERAT",
    label: "Sakit Berat / Rawat Inap",
    exampleEvidence: "Surat keterangan dokter atau resume rawat inap rumah sakit",
    proposedRelief: "PENUNDAAN_PULIH",
    reliefLabel: "Penundaan kewajiban sampai anggota pulih tanpa sanksi",
  },
  {
    key: "PHK_MASSAL",
    label: "PHK Massal / Kehilangan Penghasilan Utama",
    exampleEvidence: "Surat pemberhentian kerja (PHK) atau surat keterangan usaha terdampak",
    proposedRelief: "CICILAN_RINGAN",
    reliefLabel: "Skema cicilan ringan bertahap disepakati dengan Pengelola Kota",
  },
  {
    key: "KAHAR_LAIN",
    label: "Keadaan Kahar Lainnya",
    exampleEvidence: "Dokumen tertulis resmi pendukung kondisi kahar yang relevan",
    proposedRelief: "KEPUTUSAN_PENGURUS",
    reliefLabel: "Keputusan keringanan tertulis oleh Pengurus dan dicatat untuk audit Pengawas",
  },
] as const;

// ============================================================================
// SHU: PORSI CONTOH & BASELINE ILUSTRASI (SLIDE 29, 30 & 46)
// ============================================================================

export const SHU_ALLOCATION_EXAMPLE = [
  { key: "JASA_USAHA", label: "Jasa Usaha Anggota", percent: 40, note: "Dibagi sesuai nilai transaksi belanja, pasokan UMKM, dan jasa anggota" },
  { key: "JASA_MODAL", label: "Jasa Modal Anggota", percent: 25, note: "Dibagi sesuai porsi Simpanan Pokok & Simpanan Wajib anggota" },
  { key: "CADANGAN", label: "Dana Cadangan Koperasi", percent: 20, note: "Memperkuat modal kerja & ketahanan koperasi (tidak dibagikan)" },
  { key: "PENDIDIKAN", label: "Dana Pendidikan", percent: 5, note: "Pelatihan UMKM, kurasi mutu, dan literasi anggota" },
  { key: "PENGURUS", label: "Dana Pengurus & Pengawas", percent: 5, note: "Insentif kinerja sesuai keputusan Rapat Anggota Tahunan" },
  { key: "SOSIAL", label: "Dana Sosial", percent: 5, note: "Bantuan kemasyarakatan & solidaritas anggota terdampak kahar" },
] as const;

export const SHU_BASELINE_EXAMPLE = {
  shuNetPool: 100_000_000,
  totalMembers: 500,
  totalKoperasiTransactionVolume: 1_200_000_000,
  totalKoperasiModalSendiri: 72_500_000,
  defaultMemberTransactionVolume: 6_000_000,
  defaultMemberModalSendiri: 145_000,
  disclaimer: "Angka contoh, porsi ditetapkan RAT",
} as const;

export interface SHUEstimateInput {
  memberModalSendiri: number;
  totalKoperasiModalSendiri: number;
  memberTransactionVolume: number;
  totalKoperasiTransactionVolume: number;
  shuNetPool: number;
  jasaModalPercent?: number; // default 25% of SHU pool
  jasaUsahaPercent?: number; // default 40% of SHU pool
}

export function calculateSHUEstimate(input: SHUEstimateInput) {
  const jasaModalPct = input.jasaModalPercent ?? 25;
  const jasaUsahaPct = input.jasaUsahaPercent ?? 40;
  const safeTotalModal = Math.max(input.totalKoperasiModalSendiri, 1);
  const safeTotalVolume = Math.max(input.totalKoperasiTransactionVolume, 1);

  const poolJasaModal = Math.round((input.shuNetPool * jasaModalPct) / 100);
  const poolJasaUsaha = Math.round((input.shuNetPool * jasaUsahaPct) / 100);

  const memberJasaModal = Math.round(
    (Math.max(0, input.memberModalSendiri) / safeTotalModal) * poolJasaModal
  );
  const memberJasaUsaha = Math.round(
    (Math.max(0, input.memberTransactionVolume) / safeTotalVolume) * poolJasaUsaha
  );

  return {
    poolJasaModal,
    poolJasaUsaha,
    memberJasaModal,
    memberJasaUsaha,
    totalEstimatedSHU: memberJasaModal + memberJasaUsaha,
  };
}

// ============================================================================
// TUPOKSI WILAYAH 3 TINGKAT, RACI, SKEMA KERJA SAMA & TATA KELOLA (SLIDE 21-25)
// ============================================================================

export const REGIONAL_TUPOKSI = [
  {
    level: "NASIONAL",
    unitTitle: "Kantor Pusat / Pengelola Nasional",
    storeTitle: "Toko Nasional KODRATI",
    partnerLiaison: "DPP (Pembinaan Non-Kendali)",
    tugasPokok: "Menetapkan standar nasional, kontrak pembeli besar B2B, konsolidasi pembukuan, dan usulan SHU untuk RAT.",
    fungsi: [
      "Mengelola katalog digital Toko Nasional & kemitraan nasional",
      "Menetapkan aturan kurasi mutu, harga kontrak besar, dan integrasi mitra berizin",
      "Mengkonsolidasikan laporan keuangan Provinsi & Kota menjadi laporan RAT",
    ],
    tokoDanJasa: "Produk unggulan berkapasitas nasional & jasa skala nasional (termasuk kurasi mitra Umroh PPIU berizin).",
    ritmePelaporan: "Konsolidasi bulanan, evaluasi kuartalan, pertanggungjawaban tahunan di RAT.",
    indikatorUkuran: "Pertumbuhan omzet nasional, kepatuhan izin, ketepatan rekonsiliasi & transparansi SHU.",
  },
  {
    level: "PROVINSI",
    unitTitle: "Koordinator Wilayah / Pengelola Provinsi",
    storeTitle: "Toko Provinsi",
    partnerLiaison: "DPD (Pembinaan Non-Kendali)",
    tugasPokok: "Mengagregasi produk unggulan dari cabang kota, mengelola gudang/distribusi antar-kota, dan memverifikasi laporan cabang.",
    fungsi: [
      "Menyeleksi produk lolos Toko Kota yang laris & siap pasok untuk naik ke Toko Provinsi",
      "Mengatur distribusi antar-kota dan kualitas pengiriman bersama Kelompok C",
      "Memeriksa laporan mingguan/bulanan cabang kota sebelum konsolidasi nasional",
    ],
    tokoDanJasa: "Produk unggulan lintas kota & jasa lintas kota (Travel wisata, EO seminar/bazar provinsi).",
    ritmePelaporan: "Rekap dua mingguan & laporan konsolidasi bulanan ke Kantor Pusat.",
    indikatorUkuran: "Jumlah produk naik kelas Kota → Provinsi, ketepatan distribusi antar-kota (OTIF).",
  },
  {
    level: "KOTA",
    unitTitle: "Cabang / Pengelola Kota & Kabupaten",
    storeTitle: "Toko Kota",
    partnerLiaison: "DPC (Pembinaan Non-Kendali)",
    tugasPokok: "Ujung tombak layanan anggota: verifikasi anggota baru, kurasi awal UMKM, verifikasi izin jasa, dan operasional Toko Kota.",
    fungsi: [
      "Menerima titipan produk UMKM, melakukan kurasi awal atau mengembalikan dengan catatan perbaikan",
      "Memeriksa izin usaha jasa anggota sebelum tayang di katalog",
      "Memproses pesanan lokal, pindai QR KTA, serta meninjau bukti force majeure anggota",
    ],
    tokoDanJasa: "Produk UMKM lokal (prioritas skema Titip Jual) & jasa lokal (Bimbel, desain kemasan, servis).",
    ritmePelaporan: "Laporan operasional & penjualan mingguan ke Koordinator Provinsi.",
    indikatorUkuran: "Jumlah UMKM terkurasi, rasio produk anggota vs barang luar, kepuasan layanan anggota.",
  },
] as const;

export const REGIONAL_RACI_MATRIX = [
  {
    work: "Verifikasi anggota baru & KTA",
    kota: "Penanggung Jawab Utama (R)",
    provinsi: "Pemantau & Rekap (I)",
    nasional: "Standar & Database Pusat (A)",
  },
  {
    work: "Kurasi produk UMKM & izin jasa",
    kota: "Kurasi Awal & Catatan Perbaikan (R)",
    provinsi: "Kurasi Naik Kelas Provinsi (R)",
    nasional: "Kurasi Nasional & Standar Mutu (A)",
  },
  {
    work: "Distribusi antar-kota & gudang",
    kota: "Penjemputan & Ambil di Tempat (C)",
    provinsi: "Penanggung Jawab Utama (R/A)",
    nasional: "Standar SLA & Mitra Logistik (I)",
  },
  {
    work: "Harga & kontrak pembeli besar",
    kota: "Usulan Kapasitas Pasok Lokal (C)",
    provinsi: "Agregasi Volume Provinsi (C)",
    nasional: "Penanggung Jawab Utama (R/A)",
  },
  {
    work: "Pembukuan & usulan SHU",
    kota: "Pencatatan Transaksi Cabang (R)",
    provinsi: "Verifikasi Laporan Cabang (C)",
    nasional: "Konsolidasi & Usulan RAT (R/A)",
  },
] as const;

export const COOPERATION_SCHEMES = [
  {
    code: "TITIP_JUAL",
    label: "Titip Jual (Konsinyasi / Komisi)",
    recommendedStage: "Direkomendasikan tahap awal (Toko Kota)",
    cashImpact: "Kas koperasi tidak tertahan di persediaan stok",
    accountingTreatment: "Pendapatan dicatat sebesar komisi koperasi; hak penjualan dikreditkan ke Utang ke Anggota UMKM.",
  },
  {
    code: "BELI_PUTUS",
    label: "Beli Putus (Perdagangan)",
    recommendedStage: "Produk laris berputaran cepat & kontrak B2B terukur",
    cashImpact: "Memerlukan modal kerja pembelian persediaan",
    accountingTreatment: "Pendapatan dagang dicatat penuh beserta HPP persediaan dan margin bersih perdagangan.",
  },
  {
    code: "FASILITASI_JASA",
    label: "Fasilitasi Jasa Milik Anggota",
    recommendedStage: "Travel, EO, Bimbel, Jasa Lainnya, dan Umroh khusus mitra PPIU berizin",
    cashImpact: "Nol biaya stok; koperasi menerima komisi fasilitasi",
    accountingTreatment: "Komisi masuk pendapatan koperasi (kembali ke SHU); hak bersih diteruskan ke anggota penyedia jasa.",
  },
] as const;

export const GOVERNANCE_LINES = {
  cooperativeCommand: {
    title: "Garis Komando Koperasi",
    levels: ["Pengelola Nasional / Pengurus Pusat", "Pengelola Provinsi (Korwil)", "Pengelola Kota / Kabupaten (Cabang)"],
    authorities: [
      "Instruksi operasional & standar kurasi produk/jasa",
      "Pengendalian rekening bank, kas, dan pembukuan double-entry",
      "Pengelolaan aset, kontrak dagang, dan laporan keuangan ke RAT",
    ],
  },
  partnerGuidance: {
    title: "Garis Mitra Pembina (DPP / DPD / DPC)",
    levels: ["DPP (Mitra Pembina Pusat)", "DPD (Mitra Pembina Provinsi)", "DPC (Mitra Pembina Kota/Kab)"],
    authorities: [
      "Pembinaan kelembagaan, kemitraan komunitas, dan sosialisasi",
      "Pendataan potensi pelaku UMKM dan penyedia jasa di daerah",
      "TIDAK memiliki hak mutasi rekening, penguasaan aset, atau persetujuan operasional di aplikasi",
    ],
    prohibition:
      "Mitra pembina tidak mengendalikan rekening, aset, atau keputusan operasional koperasi. Keanggotaan bersifat sukarela dan tidak mensyaratkan afiliasi politik.",
  },
} as const;

export const REGIONAL_MODELS_COMPARISON = [
  {
    id: "MODEL_1_PRIMER_NASIONAL",
    name: "Model 1 — Koperasi Primer Nasional dengan Kantor Cabang",
    legalForm: "1 badan hukum nasional; Provinsi sebagai Koordinator Wilayah dan Kota sebagai Cabang.",
    pros: "Pembukuan terpusat lebih cepat, satu izin badan hukum, standar aplikasi seragam sejak hari pertama.",
    cons: "Pengelolaan cabang sangat bergantung pada disiplin pelaporan ke pusat dan delegasi kewenangan yang jelas.",
  },
  {
    id: "MODEL_2_BERJENJANG",
    name: "Model 2 — Koperasi Berjenjang (Primer Kota → Sekunder Provinsi → Sekunder Nasional)",
    legalForm: "Tiap kota memiliki koperasi primer mandiri yang bergabung membentuk sekunder provinsi dan nasional.",
    pros: "Otonomi penuh tiap kota dan kedekatan RAT di tingkat kabupaten/kota.",
    cons: "Pendirian multi badan hukum membutuhkan waktu, biaya notaris, dan konsolidasi akuntansi lebih kompleks.",
  },
] as const;

export const PRE_PRODUCTION_TASKS = [
  {
    step: 1,
    title: "Server & Database Produksi Bersama",
    detail: "Migrasi dari prototipe lokal ke server produksi terenkripsi dengan backup otomatis harian & replikasi wilayah.",
  },
  {
    step: 2,
    title: "Login Verifikasi Nomor HP & Identitas (e-KYC)",
    detail: "Autentikasi OTP HP, verifikasi identitas anggota, dan aktivasi hak akses RBAC per cabang kota/provinsi.",
  },
  {
    step: 3,
    title: "Integrasi Pembayaran Penyedia Berizin (BI/OJK)",
    detail: "Koneksi resmi Virtual Account Bank & QRIS PJP berizin untuk pembayaran iuran, toko, dan jasa anggota.",
  },
  {
    step: 4,
    title: "Audit Keamanan & Kepatuhan UU PDP No. 27/2022",
    detail: "Penetration testing, enkripsi data sensitif, tokenisasi QR non-PII, dan penunjukan Petugas Pelindungan Data (DPO).",
  },
  {
    step: 5,
    title: "Uji Coba Terbatas di 1 Kota Pilot",
    detail: "Operasional nyata di 1 kota pilot (usulan: Jakarta Selatan) selama 90 hari sebelum ekspansi ke provinsi lain.",
  },
] as const;

// ============================================================================
// VALIDASI ESKALASI PRODUK 3 TINGKAT & VERIFIKASI JASA ANGGOTA
// ============================================================================

export type ProductCurationStatus =
  | "MENUNGGU_KURASI"
  | "PERLU_PERBAIKAN"
  | "LOLOS_KOTA"
  | "TAMPIL_PROVINSI"
  | "TAMPIL_NASIONAL";

export function validateProductPromotion(params: {
  currentStatus: string;
  targetStatus: ProductCurationStatus;
  actorRoles: string[];
  feedback?: string | null;
}): { allowed: boolean; nextStoreTier?: "KOTA" | "PROVINSI" | "NASIONAL"; reason?: string } {
  const roles = params.actorRoles;
  const isBlockedRole =
    roles.length === 0 ||
    roles.every((r) => ["ANGGOTA", "PEMBINA", "PENGAWAS", "SPI", "MITRA_LOGISTIK"].includes(r));

  if (isBlockedRole) {
    return {
      allowed: false,
      reason:
        "Akses ditolak: Hanya Pengelola Wilayah (Kota/Provinsi/Nasional) pada Garis Komando Koperasi yang berwenang melakukan kurasi produk.",
    };
  }

  const isKota = roles.includes("PENGELOLA_KOTA");
  const isProvinsi = roles.includes("PENGELOLA_PROVINSI");
  const isNasional =
    roles.includes("PENGELOLA_NASIONAL") ||
    roles.includes("PENGURUS_PUSAT") ||
    roles.includes("KEPALA_DIREKTORAT");

  if (params.targetStatus === "PERLU_PERBAIKAN") {
    if (!isKota && !isNasional) {
      return {
        allowed: false,
        reason: "Hanya Pengelola Kota (atau Pengelola Nasional) yang dapat mengembalikan produk dengan catatan perbaikan.",
      };
    }
    if (!["MENUNGGU_KURASI", "LOLOS_KOTA"].includes(params.currentStatus)) {
      return {
        allowed: false,
        reason: "Status produk saat ini tidak dapat dikembalikan untuk perbaikan kurasi awal.",
      };
    }
    const cleanFeedback = params.feedback?.trim() ?? "";
    if (cleanFeedback.length < 10) {
      return {
        allowed: false,
        reason:
          "Catatan perbaikan wajib diisi minimal 10 karakter agar anggota tahu bagian apa yang perlu diperbaiki (produk tidak ditolak begitu saja).",
      };
    }
    return { allowed: true, nextStoreTier: "KOTA" };
  }

  if (params.targetStatus === "LOLOS_KOTA") {
    if (!isKota && !isNasional) {
      return {
        allowed: false,
        reason: "Hanya Pengelola Kota (atau Pengelola Nasional untuk audit) yang berwenang meloloskan produk ke Toko Kota.",
      };
    }
    if (!["MENUNGGU_KURASI", "PERLU_PERBAIKAN"].includes(params.currentStatus)) {
      return {
        allowed: false,
        reason: "Produk hanya dapat diloloskan ke Toko Kota dari status Menunggu Kurasi atau Perlu Perbaikan.",
      };
    }
    return { allowed: true, nextStoreTier: "KOTA" };
  }

  if (params.targetStatus === "TAMPIL_PROVINSI") {
    if (!isProvinsi && !isNasional) {
      return {
        allowed: false,
        reason: "Hanya Pengelola Provinsi atau Pengelola Nasional yang berwenang menaikkan produk ke Toko Provinsi.",
      };
    }
    if (params.currentStatus !== "LOLOS_KOTA") {
      return {
        allowed: false,
        reason: "Produk wajib lolos kurasi Toko Kota terlebih dahulu sebelum naik ke Toko Provinsi.",
      };
    }
    return { allowed: true, nextStoreTier: "PROVINSI" };
  }

  if (params.targetStatus === "TAMPIL_NASIONAL") {
    if (!isNasional) {
      return {
        allowed: false,
        reason: "Hanya Pengelola Nasional / Pengurus Pusat yang berwenang menaikkan produk ke Toko Nasional.",
      };
    }
    if (params.currentStatus !== "TAMPIL_PROVINSI") {
      return {
        allowed: false,
        reason: "Produk wajib tampil dan terbukti kapasitasnya di Toko Provinsi sebelum naik ke Toko Nasional.",
      };
    }
    return { allowed: true, nextStoreTier: "NASIONAL" };
  }

  return { allowed: false, reason: "Target status kurasi tidak valid." };
}

export function validateServicePublish(service: {
  category: string;
  licenseType?: string | null;
  licenseNumber?: string | null;
  isPpiuVerified?: boolean;
}): { valid: boolean; reason?: string } {
  const cat = service.category.toUpperCase();
  const licenseType = service.licenseType?.trim() ?? "";
  const licenseNumber = service.licenseNumber?.trim() ?? "";

  if (cat === "UMROH") {
    if (!service.isPpiuVerified) {
      return {
        valid: false,
        reason:
          "Kepatuhan Ibadah Umroh: Paket Umroh hanya boleh ditayangkan melalui mitra PPIU berizin resmi (isPpiuVerified wajib aktif).",
      };
    }
    if (licenseNumber.length < 5) {
      return {
        valid: false,
        reason: "Nomor izin PPIU Kementerian Agama RI wajib diisi minimal 5 karakter sebelum publikasi.",
      };
    }
    return { valid: true };
  }

  if (licenseType.length < 3 || licenseNumber.length < 4) {
    return {
      valid: false,
      reason: "Jenis izin dan nomor izin usaha jasa wajib dilengkapi dan diperiksa Pengelola Kota sebelum tayang.",
    };
  }

  return { valid: true };
}

export const SERVICE_CATEGORIES = [
  { key: "ALL", label: "Semua Jasa" },
  { key: "TRAVEL", label: "Travel" },
  { key: "UMROH", label: "Umroh (Mitra PPIU)" },
  { key: "EO", label: "EO" },
  { key: "BIMBEL", label: "Bimbel" },
  { key: "LAINNYA", label: "Jasa Lainnya" },
] as const;

export const SERVICE_ORDER_STAGES = [
  { key: "PESANAN", step: 1, label: "Pesanan" },
  { key: "KONFIRMASI", step: 2, label: "Konfirmasi" },
  { key: "DIKERJAKAN", step: 3, label: "Dikerjakan" },
  { key: "SELESAI", step: 4, label: "Selesai" },
  { key: "BAGI_HASIL", step: 5, label: "Bagi Hasil" },
] as const;

export type ServiceOrderStatusKey = (typeof SERVICE_ORDER_STAGES)[number]["key"];

export function getNextServiceOrderStatus(current: string): ServiceOrderStatusKey | null {
  const idx = SERVICE_ORDER_STAGES.findIndex((s) => s.key === current);
  if (idx === -1 || idx >= SERVICE_ORDER_STAGES.length - 1) return null;
  return SERVICE_ORDER_STAGES[idx + 1].key;
}

// ============================================================================
// KEAMANAN QR KTA NON-PII (UU PDP NO. 27/2022)
// ============================================================================

const OPAQUE_QR_TOKEN_REGEX = /^KDRQ-[a-f0-9]{16,64}$/i;

export function isValidOpaqueQrToken(payload: string): boolean {
  if (!payload || typeof payload !== "string") return false;
  const trimmed = payload.trim();
  if (!OPAQUE_QR_TOKEN_REGEX.test(trimmed)) return false;
  // Extra guard: never allow JSON or plaintext PII markers
  if (trimmed.includes("{") || trimmed.includes("memberNo") || trimmed.includes("KK-")) {
    return false;
  }
  return true;
}

// ============================================================================
// DOUBLE-ENTRY LEDGER VALIDATION & COOPERATIVE BOOKKEEPING BUILDERS
// ============================================================================

export interface LedgerEntryInput {
  accountCode: string;
  accountName: string;
  capitalInstrument: "MODAL_SENDIRI" | "PINJAMAN_MITRA" | "MODAL_PENYERTAAN" | "OPERASIONAL";
  debit: number;
  credit: number;
  memo: string;
}

export function validateDoubleEntry(entries: LedgerEntryInput[]): {
  valid: boolean;
  totalDebit: number;
  totalCredit: number;
  error?: string;
} {
  if (!entries.length) {
    return { valid: false, totalDebit: 0, totalCredit: 0, error: "Jurnal tidak boleh kosong." };
  }
  let totalDebit = 0;
  let totalCredit = 0;
  for (const e of entries) {
    if (e.debit < 0 || e.credit < 0) {
      return { valid: false, totalDebit, totalCredit, error: "Nominal debit/kredit tidak boleh negatif." };
    }
    if (e.debit === 0 && e.credit === 0) {
      return { valid: false, totalDebit, totalCredit, error: "Baris jurnal harus memiliki debit atau kredit > 0." };
    }
    totalDebit += Math.round(e.debit);
    totalCredit += Math.round(e.credit);
  }
  if (totalDebit !== totalCredit) {
    return {
      valid: false,
      totalDebit,
      totalCredit,
      error: `Jurnal tidak seimbang: Debit (${totalDebit}) ≠ Kredit (${totalCredit}).`,
    };
  }
  return { valid: true, totalDebit, totalCredit };
}

export function buildStoreOrderLedgerEntries(params: {
  orderNumber: string;
  cooperationScheme: "TITIP_JUAL" | "BELI_PUTUS";
  totalAmount: number;
  commissionAmount: number;
  hppTotal: number;
  paymentMethod: string;
}): LedgerEntryInput[] {
  const total = Math.round(params.totalAmount);
  if (params.cooperationScheme === "TITIP_JUAL") {
    const commission = Math.min(total, Math.max(0, Math.round(params.commissionAmount)));
    const payableToMember = total - commission;
    const entries: LedgerEntryInput[] = [
      {
        accountCode: "1101",
        accountName: `Kas Penerimaan Toko (${params.paymentMethod})`,
        capitalInstrument: "OPERASIONAL",
        debit: total,
        credit: 0,
        memo: `Titip Jual ${params.orderNumber}`,
      },
    ];
    if (commission > 0) {
      entries.push({
        accountCode: "4102",
        accountName: "Pendapatan Komisi Titip Jual UMKM",
        capitalInstrument: "OPERASIONAL",
        debit: 0,
        credit: commission,
        memo: `Komisi Koperasi ${params.orderNumber}`,
      });
    }
    if (payableToMember > 0) {
      entries.push({
        accountCode: "2105",
        accountName: "Utang Titip Jual ke Anggota UMKM",
        capitalInstrument: "OPERASIONAL",
        debit: 0,
        credit: payableToMember,
        memo: `Hak Penjualan UMKM ${params.orderNumber}`,
      });
    }
    return entries;
  }

  // BELI_PUTUS: Revenue + COGS/Inventory recognition
  const hpp = Math.max(0, Math.round(params.hppTotal));
  const entries: LedgerEntryInput[] = [
    {
      accountCode: "1101",
      accountName: `Kas Penerimaan Toko (${params.paymentMethod})`,
      capitalInstrument: "OPERASIONAL",
      debit: total,
      credit: 0,
      memo: `Beli Putus ${params.orderNumber}`,
    },
    {
      accountCode: "4101",
      accountName: "Pendapatan Perdagangan Beli Putus",
      capitalInstrument: "OPERASIONAL",
      debit: 0,
      credit: total,
      memo: `Pendapatan Dagang ${params.orderNumber}`,
    },
  ];
  if (hpp > 0) {
    entries.push(
      {
        accountCode: "5101",
        accountName: "Harga Pokok Penjualan (HPP) Beli Putus",
        capitalInstrument: "OPERASIONAL",
        debit: hpp,
        credit: 0,
        memo: `Pengakuan HPP ${params.orderNumber}`,
      },
      {
        accountCode: "1301",
        accountName: "Persediaan Barang Dagang Koperasi",
        capitalInstrument: "OPERASIONAL",
        debit: 0,
        credit: hpp,
        memo: `Pengurangan Stok ${params.orderNumber}`,
      }
    );
  }
  return entries;
}

export function buildServiceOrderLedgerEntries(params: {
  orderCode: string;
  amount: number;
  commissionAmount: number;
  paymentMethod: string;
}): LedgerEntryInput[] {
  const total = Math.round(params.amount);
  const commission = Math.min(total, Math.max(0, Math.round(params.commissionAmount)));
  const providerNet = total - commission;
  const entries: LedgerEntryInput[] = [
    {
      accountCode: "1101",
      accountName: `Kas Fasilitasi Jasa Anggota (${params.paymentMethod})`,
      capitalInstrument: "OPERASIONAL",
      debit: total,
      credit: 0,
      memo: `Pesanan Jasa ${params.orderCode}`,
    },
  ];
  if (commission > 0) {
    entries.push({
      accountCode: "4103",
      accountName: "Pendapatan Komisi Fasilitasi Jasa Anggota (SHU)",
      capitalInstrument: "OPERASIONAL",
      debit: 0,
      credit: commission,
      memo: `Komisi Jasa ${params.orderCode}`,
    });
  }
  if (providerNet > 0) {
    entries.push({
      accountCode: "2106",
      accountName: "Hak Pembayaran Anggota Penyedia Jasa",
      capitalInstrument: "OPERASIONAL",
      debit: 0,
      credit: providerNet,
      memo: `Hak Penyedia Jasa ${params.orderCode}`,
    });
  }
  return entries;
}

// ============================================================================
// REWARD / KMP (NON-DOMINAN), HARGA, KONTROL 5 TAHAP & LOGISTIK (PRESERVED)
// ============================================================================

export const KOIN_MERAH_PUTIH_POINTS_RATE = 100;
export const KOIN_MERAH_PUTIH_PACKS = [1, 5, 10, 25] as const;

export function calculateKoinMerahPutihExchange(koinQty: number): {
  valid: boolean;
  koinQty: number;
  pointsCost: number;
  error?: string;
} {
  if (!Number.isInteger(koinQty) || koinQty < 1 || koinQty > 1000) {
    return {
      valid: false,
      koinQty: 0,
      pointsCost: 0,
      error: "Jumlah Koin Merah Putih harus bilangan bulat antara 1 hingga 1.000 koin.",
    };
  }
  return {
    valid: true,
    koinQty,
    pointsCost: koinQty * KOIN_MERAH_PUTIH_POINTS_RATE,
  };
}

export const REWARD_CATALOG = [
  {
    id: "rew-kmp-5",
    title: "5 Koin Merah Putih (KMP)",
    cost: 500,
    category: "Koin Merah Putih",
    koinReward: 5,
  },
  {
    id: "rew-umkm-50",
    title: "Voucher Belanja Toko Koperasi Rp 50.000",
    cost: 500,
    category: "Belanja Toko",
    koinReward: 0,
  },
  {
    id: "rew-ongkir",
    title: "Gratis Ongkir Mitra Logistik KODRATI (3x)",
    cost: 300,
    category: "Logistik",
    koinReward: 0,
  },
  {
    id: "rew-training",
    title: "Akses VIP Workshop Sertifikasi & Kurasi UMKM",
    cost: 750,
    category: "Pendidikan",
    koinReward: 0,
  },
  {
    id: "rew-project",
    title: "Voucher Tambahan Partisipasi Proyek Bersama Rp 100.000",
    cost: 1000,
    category: "Modal Penyertaan",
    koinReward: 0,
  },
] as const;

export function getEffectiveRetailPrice(retailPrice: number, discountPercent: number): number {
  const safeDiscount = Math.min(90, Math.max(0, Math.round(discountPercent || 0)));
  if (safeDiscount <= 0) return Math.round(retailPrice);
  return Math.round((retailPrice * (100 - safeDiscount)) / 100);
}

export const ORDER_STAGES = [
  { key: "PO", step: 1, label: "Pemesanan (PO)", description: "Konsolidasi pesanan pembeli & konfirmasi pemasok" },
  { key: "QC_RECEIPT", step: 2, label: "Penerimaan & QC", description: "Berita Acara Pemeriksaan kuantitas & kualitas" },
  { key: "SHIPMENT_POD", step: 3, label: "Pengiriman & POD", description: "Surat Jalan digital & bukti terima Mitra Logistik" },
  { key: "INVOICE_AGING", step: 4, label: "Penagihan (Invoice)", description: "Penerbitan invoice, mutasi rekening & aging piutang" },
  { key: "RECONCILIATION", step: 5, label: "Rekonsiliasi & Bayar Pemasok", description: "Jurnal otomatis & pelunasan ke anggota produsen" },
] as const;

export type OrderStageKey = (typeof ORDER_STAGES)[number]["key"];

export const SHIPMENT_STATUS_FLOW = [
  "MENUNGGU_JEMPUT",
  "DIJEMPUT",
  "DI_HUB_QC",
  "DALAM_PENGIRIMAN",
  "TERKIRIM",
] as const;

export type ShipmentStatusKey = (typeof SHIPMENT_STATUS_FLOW)[number];

export type ActionableLogisticsStepKey = Exclude<ShipmentStatusKey, "MENUNGGU_JEMPUT">;

export function getNextShipmentStatus(current: string): ActionableLogisticsStepKey | null {
  const idx = SHIPMENT_STATUS_FLOW.indexOf(current as ShipmentStatusKey);
  if (idx === -1 || idx >= SHIPMENT_STATUS_FLOW.length - 1) return null;
  return SHIPMENT_STATUS_FLOW[idx + 1] as ActionableLogisticsStepKey;
}

export const STAGE_EVIDENCE_CONFIG: Record<
  Exclude<OrderStageKey, "PO">,
  {
    step: number;
    title: string;
    evidenceType: string;
    refLabel: string;
    refPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    photoLabel: string;
    photoHint: string;
  }
> = {
  QC_RECEIPT: {
    step: 2,
    title: "Tahap 2 — Penerimaan & Verifikasi QC",
    evidenceType: "BERITA_ACARA_QC",
    refLabel: "Nomor Berita Acara QC *",
    refPlaceholder: "Misal: BA-QC-2026-0107",
    notesLabel: "Catatan Pemeriksaan Kuantitas & Kualitas *",
    notesPlaceholder: "Jelaskan hasil cek kadar air, segel kemasan, dan kesesuaian jumlah...",
    photoLabel: "Foto Bukti Barang & Berita Acara QC *",
    photoHint: "Unggah foto kondisi fisik barang saat inspeksi QC atau dokumen Berita Acara QC.",
  },
  SHIPMENT_POD: {
    step: 3,
    title: "Tahap 3 — Penerbitan Surat Jalan & Serah Terima Armada",
    evidenceType: "SURAT_JALAN_SERAH_TERIMA",
    refLabel: "Nomor Surat Jalan / Resi Serah Terima *",
    refPlaceholder: "Misal: SJ-KDR-2026-0105",
    notesLabel: "Catatan Serah Terima ke Mitra Logistik *",
    notesPlaceholder: "Cantumkan nama pengemudi, plat armada, dan kondisi segel sebelum muat...",
    photoLabel: "Foto Bukti Muat / Surat Jalan Terverifikasi *",
    photoHint: "Unggah foto barang siap muat atau serah terima Surat Jalan ke armada logistik.",
  },
  INVOICE_AGING: {
    step: 4,
    title: "Tahap 4 — Verifikasi POD & Penerbitan Invoice",
    evidenceType: "INVOICE_DAN_POD",
    refLabel: "Nomor Invoice / Kode Referensi POD *",
    refPlaceholder: "Misal: INV-KDR-2026-0104",
    notesLabel: "Catatan Verifikasi POD & Penagihan *",
    notesPlaceholder: "Konfirmasi kelengkapan POD penerima dan jadwal jatuh tempo penagihan...",
    photoLabel: "Foto Bukti POD / Dokumen Invoice *",
    photoHint: "Unggah foto bukti terima (POD) atau dokumen invoice yang telah diterbitkan.",
  },
  RECONCILIATION: {
    step: 5,
    title: "Tahap 5 — Rekonsiliasi & Pelunasan Pemasok",
    evidenceType: "BUKTI_PELUNASAN_PEMASOK",
    refLabel: "Nomor Referensi Transfer / Bukti Mutasi *",
    refPlaceholder: "Misal: TRF-BCA-2026-0098",
    notesLabel: "Catatan Rekonsiliasi Kas & Pelunasan *",
    notesPlaceholder: "Konfirmasi kecocokan mutasi bank masuk dan pelunasan hak anggota UMKM...",
    photoLabel: "Foto / Tangkapan Layar Bukti Transfer Pelunasan *",
    photoHint: "Unggah bukti transfer bank / slip pelunasan pemasok sebelum menutup jurnal Tahap 5.",
  },
};

export const LOGISTICS_STEP_CONFIG: Record<
  ActionableLogisticsStepKey,
  {
    step: number;
    label: string;
    shortLabel: string;
    evidenceType: string;
    refLabel: string;
    refPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    photoLabel: string;
    photoHint: string;
  }
> = {
  DIJEMPUT: {
    step: 1,
    label: "Dijemput dari Produsen",
    shortLabel: "Dijemput",
    evidenceType: "LOGISTIK_DIJEMPUT",
    refLabel: "Nomor Manifest Penjemputan *",
    refPlaceholder: "Misal: MNF-JPT-2026-0106",
    notesLabel: "Catatan Penjemputan & Kondisi Awal Muatan *",
    notesPlaceholder: "Contoh: 20 pouch dijemput dari gudang produsen dalam kondisi segel utuh...",
    photoLabel: "Foto Bukti Muat / Penjemputan Barang *",
    photoHint: "Wajib unggah foto muatan saat dinaikkan ke armada di lokasi produsen/gudang asal.",
  },
  DI_HUB_QC: {
    step: 2,
    label: "Di Gudang / Hub QC",
    shortLabel: "Di Hub QC",
    evidenceType: "LOGISTIK_DI_HUB_QC",
    refLabel: "Nomor Cek Hub / Kode Segel QC *",
    refPlaceholder: "Misal: HUB-QC-2026-0106",
    notesLabel: "Catatan Pemeriksaan di Hub Distribusi *",
    notesPlaceholder: "Contoh: Barang tiba di Hub QC, timbangan dan segel mutu sesuai manifest...",
    photoLabel: "Foto Bukti Barang di Gudang / Hub QC *",
    photoHint: "Wajib unggah foto barang saat berada di area sortir / Hub QC KODRATI.",
  },
  DALAM_PENGIRIMAN: {
    step: 3,
    label: "Dalam Pengiriman",
    shortLabel: "Dikirim",
    evidenceType: "LOGISTIK_DALAM_PENGIRIMAN",
    refLabel: "Nomor Resi Rute / Plat Armada *",
    refPlaceholder: "Misal: ARM-B9124KDR-0106",
    notesLabel: "Catatan Keberangkatan & Estimasi Tiba *",
    notesPlaceholder: "Contoh: Armada berangkat menuju alamat penerima, estimasi tiba hari ini...",
    photoLabel: "Foto Bukti Armada & Muatan Siap Kirim *",
    photoHint: "Wajib unggah foto armada pengantar atau muatan tersegel sebelum berangkat.",
  },
  TERKIRIM: {
    step: 4,
    label: "Terkirim (POD)",
    shortLabel: "Terkirim (POD)",
    evidenceType: "POD_BUKTI_TERIMA",
    refLabel: "Nomor Berita Acara POD / Resi Terima *",
    refPlaceholder: "Misal: POD-2026-0104",
    notesLabel: "Catatan Kondisi Barang Saat Diterima *",
    notesPlaceholder: "Contoh: Barang diterima lengkap oleh penerima, segel QC utuh tanpa kerusakan...",
    photoLabel: "Foto Bukti Serah Terima (POD) *",
    photoHint: "Wajib unggah foto serah terima barang bersama penerima / tanda terima fisik.",
  },
};

const RASTER_DATA_URL_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]{20,}$/;
const SAFE_LOCAL_IMAGE_REGEX = /^\/images\/[a-zA-Z0-9/_-]+\.(jpg|jpeg|png|webp)$/;
const MAX_EVIDENCE_PHOTO_LENGTH = 2_800_000;

export function isValidEvidencePhotoUrl(url?: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > MAX_EVIDENCE_PHOTO_LENGTH) return false;
  return RASTER_DATA_URL_REGEX.test(trimmed) || SAFE_LOCAL_IMAGE_REGEX.test(trimmed);
}

export function validateStageEvidence(params: {
  nextStage: Exclude<OrderStageKey, "PO">;
  evidenceRef?: string | null;
  notes?: string | null;
  evidencePhotoUrl?: string | null;
  qcPassedQty?: number | null;
  qcRejectedQty?: number | null;
  podReceiverName?: string | null;
  existingPodReady?: boolean;
}): { valid: boolean; reason?: string } {
  const ref = params.evidenceRef?.trim() ?? "";
  if (ref.length < 4) {
    return {
      valid: false,
      reason: "Nomor dokumen / kode referensi bukti wajib diisi minimal 4 karakter sebelum melanjutkan tahap.",
    };
  }

  const notes = params.notes?.trim() ?? "";
  if (notes.length < 8) {
    return {
      valid: false,
      reason: "Catatan verifikasi bukti wajib diisi minimal 8 karakter.",
    };
  }

  if (!isValidEvidencePhotoUrl(params.evidencePhotoUrl)) {
    return {
      valid: false,
      reason: "Foto bukti wajib diunggah dalam format JPG, PNG, atau WEBP sebelum melanjutkan tahap.",
    };
  }

  if (params.nextStage === "QC_RECEIPT") {
    const passed = params.qcPassedQty;
    const rejected = params.qcRejectedQty ?? 0;
    if (
      typeof passed !== "number" ||
      !Number.isInteger(passed) ||
      passed < 1 ||
      !Number.isInteger(rejected) ||
      rejected < 0
    ) {
      return {
        valid: false,
        reason: "Bukti QC wajib mencantumkan jumlah lolos QC minimal 1 unit dan jumlah ditolak ≥ 0.",
      };
    }
  }

  if (params.nextStage === "INVOICE_AGING" && !params.existingPodReady) {
    const receiver = params.podReceiverName?.trim() ?? "";
    if (receiver.length < 2) {
      return {
        valid: false,
        reason:
          "Bukti POD belum tercatat dari Mitra Logistik. Isi nama penerima barang beserta bukti & foto POD sebelum melanjutkan ke Penagihan.",
      };
    }
  }

  return { valid: true };
}

export function validateLogisticsStepTransition(params: {
  currentOrderStage: string;
  currentShipmentStatus: string;
  nextShipmentStatus: ActionableLogisticsStepKey;
  evidenceRef?: string | null;
  notes?: string | null;
  evidencePhotoUrl?: string | null;
  podReceiverName?: string | null;
}): { allowed: boolean; reason?: string } {
  if (params.currentOrderStage === "PO" || params.currentOrderStage === "QC_RECEIPT") {
    return {
      allowed: false,
      reason:
        "Kontrol 5 Tahap: Pesanan belum lolos Tahap 2 Penerimaan & QC atau belum diterbitkan Surat Jalan (Tahap 3).",
    };
  }

  if (params.currentShipmentStatus === "TERKIRIM" || params.currentOrderStage !== "SHIPMENT_POD") {
    return {
      allowed: false,
      reason: "Pengiriman & POD untuk pesanan ini sudah selesai diverifikasi dan tidak dapat diubah.",
    };
  }

  const currIdx = SHIPMENT_STATUS_FLOW.indexOf(params.currentShipmentStatus as ShipmentStatusKey);
  const nextIdx = SHIPMENT_STATUS_FLOW.indexOf(params.nextShipmentStatus);
  if (currIdx === -1 || nextIdx === -1) {
    return { allowed: false, reason: "Status tahapan pengiriman tidak valid." };
  }

  if (nextIdx !== currIdx + 1) {
    const expectedNext = SHIPMENT_STATUS_FLOW[currIdx + 1];
    return {
      allowed: false,
      reason: `Tahapan logistik harus berurutan. Setelah ${params.currentShipmentStatus.replaceAll("_", " ")}, wajib lanjut ke ${expectedNext ? expectedNext.replaceAll("_", " ") : "SELESAI"}.`,
    };
  }

  const ref = params.evidenceRef?.trim() ?? "";
  if (ref.length < 4) {
    return {
      allowed: false,
      reason: "Nomor manifest / referensi bukti logistik wajib diisi minimal 4 karakter.",
    };
  }

  const notes = params.notes?.trim() ?? "";
  if (notes.length < 8) {
    return {
      allowed: false,
      reason: "Catatan kondisi pengiriman wajib diisi minimal 8 karakter.",
    };
  }

  if (!isValidEvidencePhotoUrl(params.evidencePhotoUrl)) {
    return {
      allowed: false,
      reason: "Foto bukti tahapan pengiriman (JPG, PNG, atau WEBP) wajib diunggah.",
    };
  }

  if (params.nextShipmentStatus === "TERKIRIM") {
    const receiver = params.podReceiverName?.trim() ?? "";
    if (receiver.length < 2) {
      return {
        allowed: false,
        reason: "Nama penerima barang wajib diisi minimal 2 karakter untuk konfirmasi POD.",
      };
    }
  }

  return { allowed: true };
}

export function validateStageTransition(params: {
  currentStage: OrderStageKey;
  nextStage: OrderStageKey;
  poCreatorId?: string;
  actorId: string;
  actorRoles: string[];
}): { allowed: boolean; reason?: string } {
  const stageOrder: OrderStageKey[] = [
    "PO",
    "QC_RECEIPT",
    "SHIPMENT_POD",
    "INVOICE_AGING",
    "RECONCILIATION",
  ];
  const currIdx = stageOrder.indexOf(params.currentStage);
  const nextIdx = stageOrder.indexOf(params.nextStage);

  if (currIdx === -1 || nextIdx === -1) {
    return { allowed: false, reason: "Tahap transaksi tidak dikenal." };
  }
  if (nextIdx !== currIdx + 1) {
    return {
      allowed: false,
      reason: `Tahap harus berurutan. Setelah ${params.currentStage} hanya boleh lanjut ke ${stageOrder[currIdx + 1] ?? "SELESAI"}.`,
    };
  }

  const isReadOnlyGovernance =
    params.actorRoles.length === 0 ||
    params.actorRoles.every((r) => ["PENGAWAS", "SPI", "PEMBINA", "ANGGOTA"].includes(r));
  if (isReadOnlyGovernance) {
    return {
      allowed: false,
      reason:
        "Akses ditolak (Segregation of Duties): Peran Pengawas/SPI/Pembina/Anggota tidak boleh mengeksekusi transisi transaksi operasional.",
    };
  }

  if (
    params.actorRoles.every((r) => r === "MITRA_LOGISTIK" || r === "ANGGOTA") &&
    params.nextStage !== "INVOICE_AGING"
  ) {
    return {
      allowed: false,
      reason:
        "Akses ditolak (Segregation of Duties): Mitra Logistik hanya berwenang memperbarui pengiriman & memicu Invoicing melalui POD.",
    };
  }

  if (
    params.nextStage === "RECONCILIATION" &&
    params.poCreatorId &&
    params.poCreatorId === params.actorId &&
    !params.actorRoles.includes("PENGURUS_PUSAT") &&
    !params.actorRoles.includes("PENGELOLA_NASIONAL")
  ) {
    return {
      allowed: false,
      reason:
        "Pemisahan Tugas (Segregation of Duties): Pembuat PO tidak boleh menyetujui sendiri Rekonsiliasi & Pelunasan Pemasok.",
    };
  }

  return { allowed: true };
}

export interface MarginSensitivityInput {
  revenue: number;
  baseHpp: number;
  baseLogistics: number;
  hppDeltaPct: number;
  logisticsDeltaPct: number;
  revenueModel: "TRADING_MARGIN" | "MARKETING_COMMISSION";
  commissionRate?: number;
}

export function calculateMarginSensitivity(input: MarginSensitivityInput) {
  const adjustedHpp = Math.round(input.baseHpp * (1 + input.hppDeltaPct / 100));
  const adjustedLogistics = Math.round(input.baseLogistics * (1 + input.logisticsDeltaPct / 100));

  if (input.revenueModel === "MARKETING_COMMISSION") {
    const rate = input.commissionRate ?? 0.1;
    const grossCommission = Math.round(input.revenue * rate);
    const netContribution = grossCommission - adjustedLogistics;
    const marginPercent = input.revenue > 0 ? Number(((netContribution / input.revenue) * 100).toFixed(2)) : 0;
    return {
      revenueModel: input.revenueModel,
      revenue: input.revenue,
      adjustedHpp: 0,
      adjustedLogistics,
      grossAmount: grossCommission,
      netContribution,
      marginPercent,
    };
  }

  const grossMargin = input.revenue - adjustedHpp;
  const netContribution = grossMargin - adjustedLogistics;
  const marginPercent = input.revenue > 0 ? Number(((netContribution / input.revenue) * 100).toFixed(2)) : 0;

  return {
    revenueModel: input.revenueModel,
    revenue: input.revenue,
    adjustedHpp,
    adjustedLogistics,
    grossAmount: grossMargin,
    netContribution,
    marginPercent,
  };
}

/**
 * Legacy helper kept ONLY for the non-dominant /poin Koin Merah Putih progress indicator.
 * Official membership tiers (Classic, Silver, Gold, Platinum) are defined by MEMBER_TIERS above.
 */
export function computeTierProgress(points: number) {
  const safePoints = Math.max(0, Math.round(points));
  if (safePoints >= 15000) {
    return { currentTier: "PLATINUM", nextTier: "PLATINUM MAX", current: safePoints, target: 15000, percent: 100 };
  }
  if (safePoints >= 5000) {
    return {
      currentTier: "GOLD",
      nextTier: "PLATINUM",
      current: safePoints,
      target: 15000,
      percent: Math.min(100, Math.round((safePoints / 15000) * 100)),
    };
  }
  if (safePoints >= 1500) {
    return {
      currentTier: "SILVER",
      nextTier: "GOLD",
      current: safePoints,
      target: 5000,
      percent: Math.min(100, Math.round((safePoints / 5000) * 100)),
    };
  }
  return {
    currentTier: "CLASSIC",
    nextTier: "SILVER",
    current: safePoints,
    target: 1500,
    percent: Math.min(100, Math.round((safePoints / 1500) * 100)),
  };
}
