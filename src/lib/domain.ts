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
    shortLabel: "Kelompok Logistik",
    description: "Pelaku distribusi, logistik, transportasi, dan pergudangan.",
  },
  PENGOLAH_UMKM: {
    code: "D",
    label: "Kelompok D — Pengolah & UMKM",
    shortLabel: "Kelompok UMKM",
    description: "Pengolah hasil, pengemasan, dan pengembangan produk turunan.",
  },
  PENGEMBANGAN_USAHA: {
    code: "E",
    label: "Kelompok E — Pengembangan Usaha",
    shortLabel: "Pengembangan Usaha",
    description: "Individu aktif dalam proyek dan kemitraan usaha produktif.",
  },
} as const;

export type StakeholderGroupKey = keyof typeof STAKEHOLDER_GROUPS;

export const DIRECTORATES = [
  {
    key: "KEANGGOTAAN_SDM",
    code: "DIR-01",
    name: "Direktorat Keanggotaan, SDM & Layanan",
    head: "Rita Nopita",
    mandate: "Verifikasi KYC anggota, klasifikasi 5 kelompok pihak, e-KTA, dan pusat bantuan.",
  },
  {
    key: "KERJASAMA_RISIKO_LEGAL",
    code: "DIR-02",
    name: "Direktorat Kerjasama, Risiko & Legal",
    head: "Indra Patra",
    mandate: "Kontrak pemasok/pembeli, deklarasi konflik kepentingan, OSS/NIB/KBLI, dan manajemen 6 risiko.",
  },
  {
    key: "KEUANGAN_OPERASI",
    code: "DIR-03",
    name: "Direktorat Keuangan & Operasi",
    head: "Jermia Eka Leksana",
    mandate: "Pembukuan, pemisahan 3 instrumen modal, invoicing, aging piutang, rekonsiliasi kas, dan SHU.",
  },
  {
    key: "USAHA_PUSAT_LABA",
    code: "DIR-04",
    name: "Direktorat Usaha / Pusat Laba",
    head: "Julisa Syari Natanegara",
    mandate: "Agregasi komoditas, katalog B2B/B2C, pengadaan, QC penerimaan, margin perdagangan vs komisi.",
  },
  {
    key: "TEKNOLOGI_PRODUK",
    code: "DIR-05",
    name: "Direktorat Teknologi & Produk",
    head: "Edwan Iskandar",
    mandate: "Pengaturan platform, integrasi payment/logistik, keamanan, kepatuhan UU PDP, dan audit sistem.",
  },
  {
    key: "MARKETING",
    code: "DIR-06",
    name: "Direktorat Marketing",
    head: "Teuku Mirza Muharsyah",
    mandate: "Promo produk lokal, kampanye Marketplace UMKM, banner, notifikasi, dan komunikasi anggota.",
  },
  {
    key: "INVESTASI_USAHA",
    code: "DIR-07",
    name: "Direktorat Investasi & Pengembangan Usaha",
    head: "Muhamad Aditya",
    mandate: "Kurasi & studi kelayakan proyek Crowdfunding / Modal Penyertaan, dan kemitraan strategis.",
  },
  {
    key: "PENDIDIKAN",
    code: "DIR-08",
    name: "Direktorat Pendidikan",
    head: "Achmad Rivai",
    mandate: "Program & Kegiatan, pelatihan UMKM, literasi perkoperasian, absensi, dan sertifikat digital.",
  },
] as const;

export const ORGANIZATION_LEADERSHIP = {
  legalName: "Koperasi Pemasaran Multi Pihak Digital Rakyat Indonesia Kodrati",
  shortName: "KOPERASI KODRATI",
  legalBasis: "Permenkop UKM No. 8 Tahun 2021 & No. 8 Tahun 2023 • PP No. 33/1998 • Permendag No. 19/2026 • UU PDP No. 27/2022",
  address: "Jl. Sultan Agung No. 9, RT.1/RW.1, Guntur, Kecamatan Setiabudi, Kota Jakarta Selatan, DKI Jakarta 12980",
  pembina: [{ name: "Muhammad Nazaruddin", role: "Pembina / Penasihat (Akses Baca Strategis, Non-Operasional)" }],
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

export const SIMPANAN_POKOK_AMOUNT = 25_000;
export const SIMPANAN_WAJIB_MONTHLY_AMOUNT = 10_000;
export const KOIN_MERAH_PUTIH_POINTS_RATE = 100; // 100 Poin = 1 Koin Merah Putih (KMP)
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
    title: "Voucher Belanja Marketplace UMKM Rp 50.000",
    cost: 500,
    category: "Belanja UMKM",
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
    title: "Akses VIP Workshop Sertifikasi Ekspor UMKM",
    cost: 750,
    category: "Pendidikan",
    koinReward: 0,
  },
  {
    id: "rew-project",
    title: "Voucher Tambahan Partisipasi Proyek Produktif Rp 100.000",
    cost: 1000,
    category: "Crowdfunding",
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
    notesPlaceholder: "Konfirmasi kecocokan mutasi bank masuk dan pelunasan HPP ke pemasok anggota...",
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
    notesPlaceholder: "Contoh: 150 karung dijemput dari gudang produsen dalam kondisi segel utuh...",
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

  // Segregation of Duties: Pengawas/SPI, Pembina & Anggota are read-only / non-executive and cannot execute commercial transitions
  const isReadOnlyGovernance =
    params.actorRoles.length === 0 ||
    params.actorRoles.every((r) => ["PENGAWAS", "SPI", "PEMBINA", "ANGGOTA"].includes(r));
  if (isReadOnlyGovernance) {
    return {
      allowed: false,
      reason: "Akses ditolak (Segregation of Duties): Peran Pengawas/SPI/Pembina/Anggota tidak boleh mengeksekusi transisi transaksi operasional.",
    };
  }

  // Only Mitra Logistik or Executive Pengurus can advance SHIPMENT_POD -> INVOICE_AGING via POD/verification
  if (
    params.actorRoles.every((r) => r === "MITRA_LOGISTIK" || r === "ANGGOTA") &&
    params.nextStage !== "INVOICE_AGING"
  ) {
    return {
      allowed: false,
      reason: "Akses ditolak (Segregation of Duties): Mitra Logistik hanya berwenang memperbarui pengiriman & memicu Invoicing melalui POD.",
    };
  }

  // Segregation of Duties: PO creator cannot self-approve final Reconciliation
  if (
    params.nextStage === "RECONCILIATION" &&
    params.poCreatorId &&
    params.poCreatorId === params.actorId &&
    !params.actorRoles.includes("PENGURUS_PUSAT")
  ) {
    return {
      allowed: false,
      reason: "Pemisahan Tugas (Segregation of Duties): Pembuat PO tidak boleh menyetujui sendiri Rekonsiliasi & Pelunasan Pemasok.",
    };
  }

  return { allowed: true };
}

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

export interface MarginSensitivityInput {
  revenue: number;
  baseHpp: number;
  baseLogistics: number;
  hppDeltaPct: number;
  logisticsDeltaPct: number;
  revenueModel: "TRADING_MARGIN" | "MARKETING_COMMISSION";
  commissionRate?: number; // e.g., 0.08 = 8%
}

export function calculateMarginSensitivity(input: MarginSensitivityInput) {
  const adjustedHpp = Math.round(input.baseHpp * (1 + input.hppDeltaPct / 100));
  const adjustedLogistics = Math.round(input.baseLogistics * (1 + input.logisticsDeltaPct / 100));

  if (input.revenueModel === "MARKETING_COMMISSION") {
    const rate = input.commissionRate ?? 0.08;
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
    currentTier: "BRONZE",
    nextTier: "SILVER",
    current: safePoints,
    target: 1500,
    percent: Math.min(100, Math.round((safePoints / 1500) * 100)),
  };
}
