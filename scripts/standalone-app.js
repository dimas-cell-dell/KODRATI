(function () {
  "use strict";

  const STORAGE_KEY = "kodrati_standalone_v2026_latest";
  const A = window.KODRATI_ASSETS || {};
  const img = (p) => A[p] || p;

  // --- Formatting Helpers ---
  const rp = (n, showSign = false) => {
    const abs = Math.abs(Math.round(Number(n) || 0));
    const str = "Rp " + abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    if (!showSign) return n < 0 ? "- " + str : str;
    return n >= 0 ? "+ " + str : "- " + str;
  };
  const num = (n) => Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const nowLabel = () => {
    const d = new Date();
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${hh}:${mm}`;
  };

  // --- Crisp Lucide-style Inline SVG Icons ---
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    piggy: '<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
    store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M2 7h20v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z"/>',
    sprout: '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
    cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6"/>',
    headset: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    downLeft: '<path d="M17 7 7 17"/><path d="M17 17H7V7"/>',
    upRight: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
    swap: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    arrowR: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    rotate: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    pkg: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  };
  const icon = (name, size = 18, extra = "") =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${ICONS[name] || ""}</svg>`;

  // Deterministic crisp SVG QR pattern
  function qrSvg(seed, size = 76) {
    const cells = 15;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const cell = size / cells;
    let rects = "";
    const finder = (ox, oy) => {
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const edge = r === 0 || r === 4 || c === 0 || c === 4;
          const mid = r === 2 && c === 2;
          if (edge || mid) {
            rects += `<rect x="${(ox + c) * cell}" y="${(oy + r) * cell}" width="${cell}" height="${cell}" fill="#0A2240"/>`;
          }
        }
      }
    };
    finder(0, 0);
    finder(cells - 5, 0);
    finder(0, cells - 5);
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const inF = (r < 6 && c < 6) || (r < 6 && c >= cells - 6) || (r >= cells - 6 && c < 6);
        if (inF) continue;
        hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619);
        if ((hash >>> 0) % 2 === 0) {
          rects += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="#0A2240"/>`;
        }
      }
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="display:block;background:#fff">${rects}</svg>`;
  }

  // --- Authoritative Stage & Logistics Evidence Config ---
  const ORDER_STAGES = [
    { key: "PO", step: 1, label: "Pemesanan (PO)" },
    { key: "QC_RECEIPT", step: 2, label: "Penerimaan & QC" },
    { key: "SHIPMENT_POD", step: 3, label: "Pengiriman & POD" },
    { key: "INVOICE_AGING", step: 4, label: "Penagihan (Invoice)" },
    { key: "RECONCILIATION", step: 5, label: "Rekonsiliasi & Bayar Pemasok" },
  ];
  const NEXT_ADMIN_STAGE = {
    PO: "QC_RECEIPT",
    QC_RECEIPT: "SHIPMENT_POD",
    SHIPMENT_POD: "INVOICE_AGING",
    INVOICE_AGING: "RECONCILIATION",
    RECONCILIATION: null,
  };
  const STAGE_CFG = {
    QC_RECEIPT: {
      step: 2,
      title: "Tahap 2 — Penerimaan & Verifikasi QC",
      evidenceType: "BERITA_ACARA_QC",
      refLabel: "Nomor Berita Acara QC *",
      refPh: "Misal: BA-QC-2026-0107",
      notesLabel: "Catatan Pemeriksaan Kuantitas & Kualitas *",
      photoLabel: "Foto Bukti Barang & Berita Acara QC *",
    },
    SHIPMENT_POD: {
      step: 3,
      title: "Tahap 3 — Penerbitan Surat Jalan & Serah Terima Armada",
      evidenceType: "SURAT_JALAN_SERAH_TERIMA",
      refLabel: "Nomor Surat Jalan / Resi Serah Terima *",
      refPh: "Misal: SJ-KDR-2026-0105",
      notesLabel: "Catatan Serah Terima ke Mitra Logistik *",
      photoLabel: "Foto Bukti Muat / Surat Jalan Terverifikasi *",
    },
    INVOICE_AGING: {
      step: 4,
      title: "Tahap 4 — Verifikasi POD & Penerbitan Invoice",
      evidenceType: "INVOICE_DAN_POD",
      refLabel: "Nomor Invoice / Kode Referensi POD *",
      refPh: "Misal: INV-KDR-2026-0104",
      notesLabel: "Catatan Verifikasi POD & Penagihan *",
      photoLabel: "Foto Bukti POD / Dokumen Invoice *",
    },
    RECONCILIATION: {
      step: 5,
      title: "Tahap 5 — Rekonsiliasi & Pelunasan Pemasok",
      evidenceType: "BUKTI_PELUNASAN_PEMASOK",
      refLabel: "Nomor Referensi Transfer / Bukti Mutasi *",
      refPh: "Misal: TRF-BCA-2026-0098",
      notesLabel: "Catatan Rekonsiliasi Kas & Pelunasan *",
      photoLabel: "Foto / Tangkapan Layar Bukti Transfer Pelunasan *",
    },
  };

  const SHIPMENT_FLOW = ["MENUNGGU_JEMPUT", "DIJEMPUT", "DI_HUB_QC", "DALAM_PENGIRIMAN", "TERKIRIM"];
  const LOGISTICS_STEPS = [
    { key: "DIJEMPUT", step: 1, label: "Dijemput dari Produsen", short: "Dijemput", type: "LOGISTIK_DIJEMPUT", refLabel: "Nomor Manifest Penjemputan *", refPh: "Misal: MNF-JPT-2026-0106", photoLabel: "Foto Bukti Muat / Penjemputan Barang *" },
    { key: "DI_HUB_QC", step: 2, label: "Di Gudang / Hub QC", short: "Di Hub QC", type: "LOGISTIK_DI_HUB_QC", refLabel: "Nomor Cek Hub / Kode Segel QC *", refPh: "Misal: HUB-QC-2026-0106", photoLabel: "Foto Bukti Barang di Gudang / Hub QC *" },
    { key: "DALAM_PENGIRIMAN", step: 3, label: "Dalam Pengiriman", short: "Dikirim", type: "LOGISTIK_DALAM_PENGIRIMAN", refLabel: "Nomor Resi Rute / Plat Armada *", refPh: "Misal: ARM-B9124KDR-0106", photoLabel: "Foto Bukti Armada & Muatan Siap Kirim *" },
    { key: "TERKIRIM", step: 4, label: "Terkirim (POD)", short: "Terkirim (POD)", type: "POD_BUKTI_TERIMA", refLabel: "Nomor Berita Acara POD / Resi Terima *", refPh: "Misal: POD-2026-0104", photoLabel: "Foto Bukti Serah Terima (POD) *" },
  ];
  const getNextShip = (curr) => {
    const i = SHIPMENT_FLOW.indexOf(curr);
    return i >= 0 && i < SHIPMENT_FLOW.length - 1 ? SHIPMENT_FLOW[i + 1] : null;
  };

  const PROFILES = [
    { id: "anggota", name: "Oza Hotama", firstName: "Oza", role: "Anggota Aktif", roleFull: "Anggota • Kelompok D (Pengolah & UMKM)", memberNo: "KK-2026-000123", unit: "Kantor Pusat KODRATI (Nasional)", route: "beranda" },
    { id: "admin", name: "Engeline Kawilarang", firstName: "Engeline", role: "Ketua Pengurus Pusat", roleFull: "Pengurus Pusat & 8 Direktorat", memberNo: "KK-2026-000001", unit: "Kantor Pusat KODRATI (Nasional)", route: "admin" },
    { id: "spi", name: "S. Suparmaji", firstName: "Suparmaji", role: "Pengawas & SPI", roleFull: "Ketua Pengawas & SPI Independen", memberNo: "KK-2026-000002", unit: "Kantor Pusat KODRATI (Nasional)", route: "spi" },
    { id: "logistik", name: "Budi Santoso (Logistik Nusantara)", firstName: "Budi", role: "Mitra Logistik", roleFull: "Mitra Logistik & Armada (Kelompok C)", memberNo: "KK-2026-000045", unit: "Unit Koperasi Daerah Jawa Barat", route: "logistik" },
  ];

  const DIRECTORATES = [
    { code: "DIR-01", name: "Direktorat Keanggotaan, SDM & Layanan", head: "Rita Nopita", mandate: "Verifikasi KYC anggota, klasifikasi 5 kelompok pihak, e-KTA, dan pusat bantuan." },
    { code: "DIR-02", name: "Direktorat Kerjasama, Risiko & Legal", head: "Indra Patra", mandate: "Kontrak pemasok/pembeli, deklarasi konflik kepentingan, OSS/NIB/KBLI, dan manajemen 6 risiko." },
    { code: "DIR-03", name: "Direktorat Keuangan & Operasi", head: "Jermia Eka Leksana", mandate: "Pembukuan, pemisahan 3 instrumen modal, invoicing, aging piutang, rekonsiliasi kas, dan SHU." },
    { code: "DIR-04", name: "Direktorat Usaha / Pusat Laba", head: "Julisa Syari Natanegara", mandate: "Agregasi komoditas, katalog B2B/B2C, pengadaan, QC penerimaan, margin perdagangan vs komisi." },
    { code: "DIR-05", name: "Direktorat Teknologi & Produk", head: "Edwan Iskandar", mandate: "Pengaturan platform, integrasi payment/logistik, keamanan, kepatuhan UU PDP, dan audit sistem." },
    { code: "DIR-06", name: "Direktorat Marketing", head: "Teuku Mirza Muharsyah", mandate: "Promo produk lokal, kampanye Marketplace UMKM, banner, notifikasi, dan komunikasi anggota." },
    { code: "DIR-07", name: "Direktorat Investasi & Pengembangan Usaha", head: "Muhamad Aditya", mandate: "Kurasi & studi kelayakan proyek Crowdfunding / Modal Penyertaan, dan kemitraan strategis." },
    { code: "DIR-08", name: "Direktorat Pendidikan", head: "Achmad Rivai", mandate: "Program & Kegiatan, pelatihan UMKM, literasi perkoperasian, absensi, dan sertifikat digital." },
  ];

  // --- Initial Seeded State (Mirrors prisma/seed.ts) ---
  function createInitialState() {
    return {
      portal: "anggota",
      route: "beranda",
      adminTab: "workflow",
      spiTab: "risiko",
      logTab: "aktif",
      marketCat: "ALL",
      marketSearch: "",
      marketPromo: false,
      points: 2450,
      koinMerahPutih: 12,
      accounts: [
        { id: "acc-pokok", type: "SIMPANAN_POKOK", name: "Simpanan Pokok", balance: 25000, status: "Lunas (1×)", statutory: true },
        { id: "acc-wajib", type: "SIMPANAN_WAJIB", name: "Simpanan Wajib", balance: 70000, status: "Rp 10 rb / bln", statutory: true },
        { id: "acc-anggota", type: "TABUNGAN_ANGGOTA", name: "Tabungan Anggota", balance: 1500000, target: 5000000, statutory: false },
        { id: "acc-didik", type: "TABUNGAN_PENDIDIKAN", name: "Tabungan Pendidikan", balance: 750000, target: 3000000, statutory: false },
        { id: "acc-raya", type: "TABUNGAN_HARI_RAYA", name: "Tabungan Hari Raya", balance: 500000, target: 2500000, statutory: false },
        { id: "acc-sehat", type: "TABUNGAN_KESEHATAN", name: "Tabungan Kesehatan", balance: 0, target: 2000000, statutory: false },
      ],
      transactions: [
        { id: "tx-1", ref: "KDR-20260712-0001", type: "SIMPANAN_WAJIB", dir: "CREDIT", amount: 10000, pts: 50, channel: "VA Mandiri", title: "Setoran Simpanan Wajib", date: "12 Jul 2026, 10:24", desc: "Iuran Simpanan Wajib Juli 2026 (Rp 10.000/bulan) melalui Virtual Account Bank Mandiri" },
        { id: "tx-2", ref: "KDR-20260711-0042", type: "MARKETPLACE", dir: "DEBIT", amount: 85000, pts: 0, channel: "QRIS", title: "Pembelian Produk UMKM", date: "11 Jul 2026, 16:40", desc: "Kopi Arabika Gayo Specialty 250g — Marketplace UMKM KODRATI" },
        { id: "tx-3", ref: "KDR-20260710-0019", type: "TABUNGAN_SETOR", dir: "CREDIT", amount: 200000, pts: 20, channel: "VA BCA", title: "Top Up Tabungan Pendidikan", date: "10 Jul 2026, 09:15", desc: "Alokasi dana terencana pendidikan anggota melalui VA BCA" },
        { id: "tx-4", ref: "KDR-20260708-0087", type: "CROWDFUNDING", dir: "DEBIT", amount: 500000, pts: 100, channel: "VA Mandiri", title: "Partisipasi Crowdfunding", date: "8 Jul 2026, 14:05", desc: "Modal Penyertaan Proyek Energi Bersama Panel Surya Desa" },
        { id: "tx-5", ref: "KDR-20260707-0115", type: "POIN_BONUS", dir: "CREDIT", amount: 0, pts: 150, channel: "Poin Sistem", title: "Poin Investasi (Bonus Belanja)", date: "7 Jul 2026, 11:30", desc: "Reward partisipasi transaksi UMKM & ketepatan Simpanan Wajib" },
      ],
      products: [
        { id: "p1", sku: "KDR-KPI-001", name: "Kopi Arabika Gayo Specialty 250g", cat: "KOPI_NUSANTARA", unit: "Pouch 250g", price: 85000, wholesale: 68000, minW: 12, discount: 30, promo: true, stock: 148, rating: 4.9, sold: 412, producer: "KUB Kopi Gayo Lestari", unitName: "Unit Sumatera Utara", img: "/images/products/kopi-gayo.jpg" },
        { id: "p2", sku: "KDR-BRS-002", name: "Beras Organik Pandan Wangi Cianjur 5kg", cat: "HASIL_PERTANIAN", unit: "Karung 5kg", price: 112000, wholesale: 96000, minW: 20, discount: 10, promo: true, stock: 320, rating: 4.9, sold: 685, producer: "Sentra Padi Organik Cianjur", unitName: "Unit Jawa Barat", img: "/images/products/beras-cianjur.jpg" },
        { id: "p3", sku: "KDR-MDU-003", name: "Madu Hutan Liar Sumbawa Murni 500ml", cat: "OLAHAN_UMKM", unit: "Botol 500ml", price: 135000, wholesale: 110000, minW: 10, discount: 15, promo: true, stock: 94, rating: 4.8, sold: 230, producer: "Oza Hotama UMKM", unitName: "Kantor Pusat KODRATI", img: "/images/products/madu-sumbawa.jpg" },
        { id: "p4", sku: "KDR-KRJ-004", name: "Keranjang Anyaman Rotan Nusantara (Set 3)", cat: "KERAJINAN", unit: "Set (3 pcs)", price: 195000, wholesale: 158000, minW: 8, discount: 0, promo: false, stock: 56, rating: 4.7, sold: 118, producer: "Pengrajin Rotan Jatim", unitName: "Unit Jawa Timur", img: "/images/products/rotan-nusantara.jpg" },
        { id: "p5", sku: "KDR-B2B-005", name: "Green Bean Kopi Toraja Sapan Grade 1 (10kg)", cat: "BAHAN_BAKU_B2B", unit: "Karung 10kg", price: 1450000, wholesale: 1320000, minW: 5, discount: 0, promo: false, stock: 42, rating: 5.0, sold: 74, producer: "KUB Kopi Gayo Lestari", unitName: "Unit Sumatera Utara", img: "/images/products/green-bean-toraja.jpg" },
        { id: "p6", sku: "KDR-SBL-006", name: "Sambal Roa Asap Manado Premium 200g", cat: "OLAHAN_UMKM", unit: "Jar 200g", price: 52000, wholesale: 42000, minW: 15, discount: 20, promo: true, stock: 210, rating: 4.9, sold: 519, producer: "Oza Hotama UMKM", unitName: "Kantor Pusat KODRATI", img: "/images/products/sambal-roa.jpg" },
      ],
      cart: [{ productId: "p1", qty: 1 }, { productId: "p3", qty: 1 }],
      projects: [
        { id: "cf1", title: "Proyek Energi Bersama Panel Surya Desa", sector: "Energi Bersih & Pertanian", unit: "Unit Jawa Barat", target: 500000000, collected: 340000000, tenor: 24, risk: "TERUKUR", supporters: 128, img: "/images/promo-panel-surya.jpg" },
        { id: "cf2", title: "Penggilingan & Agregasi Beras Organik Terpadu", sector: "Pangan & Agribisnis", unit: "Unit Jawa Barat", target: 350000000, collected: 262500000, tenor: 18, risk: "RENDAH", supporters: 94, img: "/images/projects/penggilingan-beras.jpg" },
        { id: "cf3", title: "Rumah Kemas & Roastery Kopi UMKM Nusantara", sector: "Pengolahan UMKM", unit: "Unit Sumatera Utara", target: 250000000, collected: 145000000, tenor: 12, risk: "MENENGAH", supporters: 62, img: "/images/projects/rumah-kemas-kopi.jpg" },
      ],
      programs: [
        { id: "ev1", title: "Pelatihan Digital Marketing UMKM", cat: "PELATIHAN", date: "20 Juli 2026 • Online & Offline", loc: "Kantor Pusat Jakarta & Zoom", quota: 120, reg: 84, pts: 75, img: "/images/promo-digital-marketing.jpg", ticket: null },
        { id: "ev2", title: "Workshop Standar QC & Kemasan Ekspor", cat: "PELATIHAN", date: "28 Juli 2026 • Offline", loc: "Unit Koperasi Daerah Bandung", quota: 60, reg: 46, pts: 100, img: "/images/programs/workshop-qc.jpg", ticket: null },
        { id: "ev3", title: "Rapat Kelompok Pihak & Pra-RAT 2026", cat: "RAT", date: "15 Agustus 2026 • Hybrid", loc: "Jakarta Selatan & Nasional", quota: 500, reg: 318, pts: 120, img: "/images/programs/rapat-anggota.jpg", ticket: "TKT-KDR-2026-0123" },
      ],
      proposals: [
        { id: "prop1", level: "RAT_PARIPURNA", title: "Pengesahan Alokasi SHU 2026 (40% Jasa Usaha, 25% Jasa Modal)", yes: 842, total: 910, myVote: null },
        { id: "prop2", level: "KELOMPOK_PIHAK", title: "Standarisasi SLA Pengiriman Mitra Logistik Kelompok C (< 48 Jam)", yes: 194, total: 215, myVote: null },
      ],
      orders: [
        {
          id: "ord-107", orderNumber: "PO-KDR-2026-0107", waybillNumber: "SJ-KDR-2026-0107",
          buyerLabel: "Oza Hotama (Anggota UMKM)", unitName: "Kantor Pusat KODRATI", channel: "B2C ANGGOTA",
          revenueModel: "MARKETING_COMMISSION", totalAmount: 423000, marginAmount: 40500, totalQty: 3,
          itemSummary: "Madu Hutan Liar Sumbawa Murni 500ml (×3)",
          shippingAddress: "Jl. Tebet Raya No. 44, Jakarta Selatan, DKI Jakarta",
          currentStage: "PO", shipmentStatus: "MENUNGGU_JEMPUT",
          podReceiverName: null, podSignatureCode: null, podNotes: null, podPhotoUrl: null,
          stageLogs: [
            { id: "sl-107-1", stage: "PO", type: "PO_TERKONFIRMASI", ref: "PO-KDR-2026-0107", actor: "Oza Hotama", role: "ANGGOTA", notes: "Pesanan 3 botol Madu Sumbawa terkonfirmasi via QRIS. Menunggu Berita Acara QC.", photoUrl: null, qcPassed: null, qcRejected: null, date: "12 Jul 2026, 09:10" },
          ],
        },
        {
          id: "ord-105", orderNumber: "PO-KDR-2026-0105", waybillNumber: "SJ-KDR-2026-0105",
          buyerLabel: "Koperasi Konsumen Mitra Bandung (B2B)", unitName: "Unit Jawa Barat", channel: "B2B KONSOLIDASI",
          revenueModel: "TRADING_MARGIN", totalAmount: 19850000, marginAmount: 1750000, totalQty: 200,
          itemSummary: "Beras Organik Pandan Wangi Cianjur 5kg (×200)",
          shippingAddress: "Gudang Distribusi Bandung Timur, Jl. Soekarno Hatta No. 510, Bandung",
          currentStage: "QC_RECEIPT", shipmentStatus: "MENUNGGU_JEMPUT",
          podReceiverName: null, podSignatureCode: null, podNotes: null, podPhotoUrl: null,
          stageLogs: [
            { id: "sl-105-1", stage: "PO", type: "PO_TERKONFIRMASI", ref: "PO-KDR-2026-0105", actor: "Engeline Kawilarang", role: "PENGURUS_PUSAT", notes: "Konsolidasi PO B2B 1 ton Beras Organik Pandan Wangi.", photoUrl: null, qcPassed: null, qcRejected: null, date: "10 Jul 2026, 08:30" },
            { id: "sl-105-2", stage: "QC_RECEIPT", type: "BERITA_ACARA_QC", ref: "BA-QC-2026-0105", actor: "Jermia Eka Leksana", role: "KEPALA_DIREKTORAT", notes: "QC Gudang Cianjur: 200 karung lolos uji kadar air 11.8% & segel karung utuh.", photoUrl: "/images/products/beras-cianjur.jpg", qcPassed: 200, qcRejected: 0, date: "11 Jul 2026, 13:15" },
          ],
        },
        {
          id: "ord-106", orderNumber: "PO-KDR-2026-0106", waybillNumber: "SJ-KDR-2026-0106",
          buyerLabel: "Koperasi Mitra UMKM Depok (B2B)", unitName: "Unit Jawa Barat", channel: "B2B KONSOLIDASI",
          revenueModel: "TRADING_MARGIN", totalAmount: 1405000, marginAmount: 235000, totalQty: 20,
          itemSummary: "Kopi Arabika Gayo Specialty 250g (×20)",
          shippingAddress: "Jl. Margonda Raya No. 210, Kota Depok, Jawa Barat",
          currentStage: "SHIPMENT_POD", shipmentStatus: "MENUNGGU_JEMPUT",
          podReceiverName: null, podSignatureCode: null, podNotes: null, podPhotoUrl: null,
          stageLogs: [
            { id: "sl-106-1", stage: "PO", type: "PO_TERKONFIRMASI", ref: "PO-KDR-2026-0106", actor: "Engeline Kawilarang", role: "PENGURUS_PUSAT", notes: "PO B2B 20 pouch Kopi Arabika Gayo terkonfirmasi dengan KUB Gayo.", photoUrl: null, qcPassed: null, qcRejected: null, date: "11 Jul 2026, 10:00" },
            { id: "sl-106-2", stage: "QC_RECEIPT", type: "BERITA_ACARA_QC", ref: "BA-QC-2026-0106", actor: "Jermia Eka Leksana", role: "KEPALA_DIREKTORAT", notes: "QC Gudang: 20 pouch lulus uji kadar air & segel kemasan utuh.", photoUrl: "/images/products/kopi-gayo.jpg", qcPassed: 20, qcRejected: 0, date: "11 Jul 2026, 14:20" },
            { id: "sl-106-3", stage: "SHIPMENT_POD", type: "SURAT_JALAN_SERAH_TERIMA", ref: "SJ-KDR-2026-0106", actor: "Engeline Kawilarang", role: "PENGURUS_PUSAT", notes: "Surat Jalan SJ-KDR-2026-0106 diterbitkan, barang siap dijemput Mitra Logistik.", photoUrl: "/images/promo-produk-lokal.jpg", qcPassed: null, qcRejected: null, date: "12 Jul 2026, 08:15" },
          ],
        },
        {
          id: "ord-104", orderNumber: "PO-KDR-2026-0104", waybillNumber: "SJ-KDR-2026-0104",
          buyerLabel: "Oza Hotama (Anggota UMKM)", unitName: "Kantor Pusat KODRATI", channel: "B2C ANGGOTA",
          revenueModel: "TRADING_MARGIN", totalAmount: 242000, marginAmount: 38000, totalQty: 2,
          itemSummary: "Beras Organik Pandan Wangi Cianjur 5kg (×2)",
          shippingAddress: "Jl. Tebet Raya No. 44, Jakarta Selatan, DKI Jakarta",
          currentStage: "SHIPMENT_POD", shipmentStatus: "DALAM_PENGIRIMAN",
          podReceiverName: null, podSignatureCode: null, podNotes: null, podPhotoUrl: null,
          stageLogs: [
            { id: "sl-104-1", stage: "PO", type: "PO_TERKONFIRMASI", ref: "PO-KDR-2026-0104", actor: "Engeline Kawilarang", role: "PENGURUS_PUSAT", notes: "PO terkonfirmasi dengan Sentra Padi Organik Cianjur.", photoUrl: null, qcPassed: null, qcRejected: null, date: "10 Jul 2026, 11:00" },
            { id: "sl-104-2", stage: "QC_RECEIPT", type: "BERITA_ACARA_QC", ref: "BA-QC-2026-0104", actor: "Jermia Eka Leksana", role: "KEPALA_DIREKTORAT", notes: "Berita Acara QC: 2 karung lolos uji kadar air & segel utuh.", photoUrl: "/images/products/beras-cianjur.jpg", qcPassed: 2, qcRejected: 0, date: "11 Jul 2026, 09:30" },
            { id: "sl-104-3", stage: "SHIPMENT_POD", type: "LOGISTIK_DALAM_PENGIRIMAN", ref: "ARM-B9124KDR-0104", actor: "Budi Santoso", role: "MITRA_LOGISTIK", notes: "[Dalam Pengiriman] Armada B 9124 KDR berangkat dari Hub QC menuju Jakarta Selatan.", photoUrl: "/images/showcase-marketplace.jpg", qcPassed: null, qcRejected: null, date: "12 Jul 2026, 07:45" },
          ],
        },
        {
          id: "ord-098", orderNumber: "PO-KDR-2026-0098", waybillNumber: "SJ-KDR-2026-0098",
          buyerLabel: "Roastery Nusantara Jakarta (B2B)", unitName: "Unit Sumatera Utara", channel: "B2B KONSOLIDASI",
          revenueModel: "MARKETING_COMMISSION", totalAmount: 6820000, marginAmount: 440000, totalQty: 90,
          itemSummary: "Kopi Arabika Gayo Specialty 250g (×90)",
          shippingAddress: "Jl. Kemang Selatan VIII No. 12, Jakarta Selatan",
          currentStage: "INVOICE_AGING", shipmentStatus: "TERKIRIM",
          podReceiverName: "Raka Pratama (Kepala Gudang)", podSignatureCode: "POD-SIG-9821A",
          podNotes: "Diterima lengkap 5 karung tanpa kerusakan kemasan.", podPhotoUrl: "/images/products/kopi-gayo.jpg",
          stageLogs: [
            { id: "sl-098-1", stage: "QC_RECEIPT", type: "BERITA_ACARA_QC", ref: "BA-QC-2026-0098", actor: "Jermia Eka Leksana", role: "KEPALA_DIREKTORAT", notes: "QC lulus 100%.", photoUrl: "/images/products/kopi-gayo.jpg", qcPassed: 90, qcRejected: 0, date: "19 Mei 2026, 10:00" },
            { id: "sl-098-2", stage: "SHIPMENT_POD", type: "POD_BUKTI_TERIMA", ref: "POD-SIG-9821A", actor: "Budi Santoso", role: "MITRA_LOGISTIK", notes: "POD terunggah & ditandatangani penerima Raka Pratama.", photoUrl: "/images/showcase-marketplace.jpg", qcPassed: null, qcRejected: null, date: "20 Mei 2026, 14:20" },
          ],
        },
        {
          id: "ord-091", orderNumber: "PO-KDR-2026-0091", waybillNumber: "SJ-KDR-2026-0091",
          buyerLabel: "Oza Hotama (Anggota UMKM)", unitName: "Kantor Pusat KODRATI", channel: "B2C ANGGOTA",
          revenueModel: "TRADING_MARGIN", totalAmount: 97000, marginAmount: 19000, totalQty: 1,
          itemSummary: "Kopi Arabika Gayo Specialty 250g (×1)",
          shippingAddress: "Jl. Tebet Raya No. 44, Jakarta Selatan",
          currentStage: "RECONCILIATION", shipmentStatus: "TERKIRIM",
          podReceiverName: "Oza Hotama", podSignatureCode: "POD-SIG-9102K",
          podNotes: "Barang diterima baik.", podPhotoUrl: "/images/products/kopi-gayo.jpg",
          stageLogs: [
            { id: "sl-091-1", stage: "QC_RECEIPT", type: "BERITA_ACARA_QC", ref: "BA-QC-2026-0091", actor: "Jermia Eka Leksana", role: "KEPALA_DIREKTORAT", notes: "Lolos QC.", photoUrl: "/images/products/kopi-gayo.jpg", qcPassed: 1, qcRejected: 0, date: "11 Jul 2026, 12:10" },
            { id: "sl-091-2", stage: "SHIPMENT_POD", type: "POD_BUKTI_TERIMA", ref: "POD-SIG-9102K", actor: "Budi Santoso", role: "MITRA_LOGISTIK", notes: "Terkirim sesuai SLA.", photoUrl: "/images/showcase-marketplace.jpg", qcPassed: null, qcRejected: null, date: "11 Jul 2026, 17:45" },
            { id: "sl-091-3", stage: "RECONCILIATION", type: "BUKTI_PELUNASAN_PEMASOK", ref: "TRF-KDR-2026-0091", actor: "Jermia Eka Leksana", role: "KEPALA_DIREKTORAT", notes: "Jurnal double-entry terbukukan & dana pemasok dilunasi.", photoUrl: "/images/promo-produk-lokal.jpg", qcPassed: null, qcRejected: null, date: "12 Jul 2026, 09:00" },
          ],
        },
      ],
      findings: [
        { id: "f1", code: "SPI-2026-004", title: "Aging Piutang B2B Roastery > 30 Hari", dir: "Direktorat Keuangan & Operasi", sev: "MAYOR", status: "PROSES_CAPA", desc: "Tagihan PO-KDR-2026-0098 melewati batas 30 hari.", capa: "Penagihan aktif & penguncian limit kredit B2B sementara." },
        { id: "f2", code: "SPI-2026-003", title: "Standarisasi Foto Berita Acara QC Unit Daerah", dir: "Direktorat Usaha / Pusat Laba", sev: "MINOR", status: "SELESAI", desc: "Kewajiban lampiran foto bukti QC di seluruh transaksi.", capa: "Sistem wajib unggah foto bukti aktif di Portal Admin & Logistik." },
      ],
      auditLogs: [
        { date: "12 Jul 2026, 10:24", actor: "Oza Hotama", role: "ANGGOTA", action: "DEPOSIT_SIMPANAN_WAJIB", entity: "SavingsTransaction", detail: "Rp 250.000 via VA Mandiri (Double-Entry Balanced)" },
        { date: "12 Jul 2026, 08:15", actor: "Engeline Kawilarang", role: "PENGURUS_PUSAT", action: "ADVANCE_ORDER_SHIPMENT_POD", entity: "Order", detail: "SJ-KDR-2026-0106 terbit dengan foto bukti muat" },
        { date: "12 Jul 2026, 07:45", actor: "Budi Santoso", role: "MITRA_LOGISTIK", action: "LOGISTICS_STEP_DALAM_PENGIRIMAN", entity: "Order", detail: "ARM-B9124KDR-0104 — foto armada terlampir" },
      ],
      simModel: "TRADING_MARGIN",
      simRevenue: 120000000,
      simHppDelta: 0,
      simLogDelta: 0,
    };
  }

  let state = (() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return Object.assign(createInitialState(), JSON.parse(saved));
    } catch {}
    return createInitialState();
  })();

  let ui = {
    openDropdown: null, // 'notif' | 'msg' | 'profile' | null
    searchQuery: "",
    ektaFlipped: false,
    mobileMenu: false,
  };

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function addAudit(action, entity, detail) {
    const p = PROFILES.find((x) => x.id === state.portal) || PROFILES[0];
    state.auditLogs.unshift({
      date: nowLabel(),
      actor: p.name,
      role: state.portal.toUpperCase(),
      action,
      entity,
      detail,
    });
  }

  function toast(title, desc, kind = "success") {
    const root = document.getElementById("toast-root");
    const el = document.createElement("div");
    el.className = `toast-item ${kind}`;
    el.innerHTML = `<div style="font-weight:800;color:#0F172A">${esc(title)}</div>${desc ? `<div style="margin-top:2px;color:#475569;font-size:11.5px">${esc(desc)}</div>` : ""}`;
    root.appendChild(el);
    setTimeout(() => el.remove(), 4200);
  }

  // --- Client-side Photo Compression via Canvas (Identical to EvidencePhotoField.tsx) ---
  function compressPhotoFile(file) {
    return new Promise((resolve, reject) => {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        return reject(new Error("Format foto harus JPG, PNG, atau WEBP."));
      }
      if (file.size > 8 * 1024 * 1024) {
        return reject(new Error("Ukuran foto maksimal 8 MB."));
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Gagal membaca berkas foto."));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error("Foto tidak dapat diproses."));
        image.onload = () => {
          const maxW = 960;
          const scale = image.width > maxW ? maxW / image.width : 1;
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(image.width * scale));
          c.height = Math.max(1, Math.round(image.height * scale));
          const ctx = c.getContext("2d");
          ctx.drawImage(image, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.8));
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  // --- Top-Level Modal & Drawer Helper (z-index: 1000) ---
  function closeModal() {
    const root = document.getElementById("modal-root");
    root.innerHTML = "";
    root.classList.remove("open");
  }
  function openModal(html, onBind) {
    const root = document.getElementById("modal-root");
    root.innerHTML = html;
    root.classList.add("open");
    root.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target === el || el.tagName === "BUTTON") closeModal();
      });
    });
    if (onBind) onBind(root);
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      if (ui.openDropdown) { ui.openDropdown = null; render(); }
    }
  });

  // --- 3D SVG Charts (Lightweight, Zero External Library) ---
  function svgMini3DBars(vals) {
    const max = Math.max(...vals.map((v) => v.value), 1);
    const bars = vals.map((v, i) => {
      const h = Math.max(12, Math.round((v.value / max) * 44));
      const x = 4 + i * 18;
      const y = 52 - h;
      return `
        <g>
          <polygon points="${x},${y} ${x + 5},${y - 4} ${x + 15},${y - 4} ${x + 10},${y}" fill="#FDE68A"/>
          <polygon points="${x + 10},${y} ${x + 15},${y - 4} ${x + 15},${52 - 4} ${x + 10},52" fill="#92400E"/>
          <rect x="${x}" y="${y}" width="10" height="${h}" rx="1.5" fill="url(#goldBarGrad)"/>
          <title>${esc(v.label)}: ${num(v.value)} Poin</title>
        </g>`;
    }).join("");
    return `<svg width="82" height="58" viewBox="0 0 82 58" aria-label="Grafik batang 3D pertumbuhan poin">
      <defs><linearGradient id="goldBarGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FBBF24"/><stop offset="100%" stop-color="#B45309"/></linearGradient></defs>
      ${bars}
    </svg>`;
  }

  function svgExtrudedBars3D(items, unitLabel = "jt") {
    const W = 440, H = 200, base = 165;
    const max = Math.max(...items.map((d) => d.value), 1);
    const colW = Math.floor((W - 60) / items.length);
    const bars = items.map((d, i) => {
      const h = Math.max(14, Math.round((d.value / max) * 124));
      const bw = Math.min(44, colW - 22);
      const x = 36 + i * colW + (colW - bw) / 2;
      const y = base - h;
      return `
        <g>
          <polygon points="${x},${y} ${x + 10},${y - 8} ${x + bw + 10},${y - 8} ${x + bw},${y}" fill="${d.cap}"/>
          <polygon points="${x + bw},${y} ${x + bw + 10},${y - 8} ${x + bw + 10},${base - 8} ${x + bw},${base}" fill="${d.side}"/>
          <rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="2" fill="${d.front}"/>
          <text x="${x + bw / 2}" y="${y - 12}" text-anchor="middle" font-size="11" font-weight="800" fill="#0F172A">${d.value}${unitLabel}</text>
          <text x="${x + bw / 2}" y="${base + 18}" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">${esc(d.label)}</text>
        </g>`;
    }).join("");
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;max-height:220px">
      <line x1="24" y1="${base}" x2="${W - 14}" y2="${base}" stroke="#CBD5E1" stroke-width="1.5"/>
      ${bars}
    </svg>`;
  }

  function svgDonut3D(slices, centerTitle, centerValue) {
    const total = slices.reduce((s, x) => s + x.value, 0) || 1;
    const cx = 86, cy = 82, r = 60, ir = 38;
    let angle = -Math.PI / 2;
    let topPaths = "", depthPaths = "";
    slices.forEach((sl) => {
      const sweep = (sl.value / total) * Math.PI * 2;
      if (sweep <= 0.001) return;
      const a1 = angle, a2 = angle + sweep;
      angle = a2;
      const large = sweep > Math.PI ? 1 : 0;
      const p = (rad, a, dy = 0) => `${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + dy + rad * Math.sin(a)).toFixed(1)}`;
      const dTop = `M ${p(r, a1)} A ${r} ${r} 0 ${large} 1 ${p(r, a2)} L ${p(ir, a2)} A ${ir} ${ir} 0 ${large} 0 ${p(ir, a1)} Z`;
      const dBot = `M ${p(r, a1, 9)} A ${r} ${r} 0 ${large} 1 ${p(r, a2, 9)} L ${p(ir, a2, 9)} A ${ir} ${ir} 0 ${large} 0 ${p(ir, a1, 9)} Z`;
      depthPaths += `<path d="${dBot}" fill="${sl.depth}"/>`;
      topPaths += `<path d="${dTop}" fill="${sl.color}" stroke="#fff" stroke-width="1.5"><title>${esc(sl.label)}: ${sl.display}</title></path>`;
    });
    const legend = slices.map((sl) => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;padding:4px 0">
        <span style="display:flex;align-items:center;gap:7px;color:#334155;font-weight:600">
          <span style="width:10px;height:10px;border-radius:3px;background:${sl.color};display:inline-block"></span>${esc(sl.label)}
        </span>
        <span class="tabular-nums" style="font-weight:800;color:#0F172A">${esc(sl.display)}</span>
      </div>`).join("");
    return `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:18px">
      <svg width="174" height="176" viewBox="0 0 174 176" style="flex-shrink:0">
        ${depthPaths}${topPaths}
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#64748B">${esc(centerTitle)}</text>
        <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="12" font-weight="800" fill="#0A2240">${esc(centerValue)}</text>
      </svg>
      <div style="flex:1;min-width:170px">${legend}</div>
    </div>`;
  }

  function svgCoin3D() {
    return `<svg width="46" height="46" viewBox="0 0 56 56" style="flex-shrink:0;filter:drop-shadow(0 6px 10px rgba(180,83,9,0.28))">
      <defs>
        <linearGradient id="coinRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE68A"/><stop offset="50%" stop-color="#D97706"/><stop offset="100%" stop-color="#92400E"/></linearGradient>
        <linearGradient id="coinFace" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="52%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#B45309"/></linearGradient>
      </defs>
      <ellipse cx="28" cy="31" rx="22" ry="22" fill="url(#coinRim)"/>
      <circle cx="28" cy="27" r="22" fill="url(#coinFace)" stroke="#FEF9C3" stroke-width="1.8"/>
      <circle cx="28" cy="27" r="16.5" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.2" stroke-dasharray="2 2"/>
      <path d="M28 16c-5 4-6 9-2 15 4-3 6-8 2-15zm0 15v7" fill="#FFFBEB" stroke="#92400E" stroke-width="1.2" stroke-linecap="round"/>
    </svg>`;
  }

  // --- Shared Helpers ---
  function getSummary() {
    const pokok = state.accounts.find((a) => a.type === "SIMPANAN_POKOK")?.balance || 0;
    const wajib = state.accounts.find((a) => a.type === "SIMPANAN_WAJIB")?.balance || 0;
    const vols = state.accounts.filter((a) => !a.statutory);
    const totalTab = vols.reduce((s, a) => s + a.balance, 0);
    return { pokok, wajib, vols, totalTab };
  }
  function getTier(pts) {
    if (pts >= 15000) return { name: "Platinum", target: 15000, pct: 100 };
    if (pts >= 5000) return { name: "Gold", target: 15000, pct: Math.round((pts / 15000) * 100) };
    if (pts >= 1500) return { name: "Silver", target: 5000, pct: Math.round((pts / 5000) * 100) };
    return { name: "Bronze", target: 1500, pct: Math.round((pts / 1500) * 100) };
  }

  // --- Modals & Drawers ---
  function openPhotoLightbox(title, ref, photoUrl, actor, notes, date) {
    openModal(`
      <div class="overlay-backdrop" data-close-modal>
        <div class="modal-box" style="max-width:580px">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #E2E8F0;padding-bottom:12px">
            <div>
              <div style="font-size:14px;font-weight:800;color:#0F172A">${esc(title)}</div>
              ${ref ? `<div class="tabular-nums" style="font-size:12px;font-weight:700;color:#2563EB">Ref: ${esc(ref)}</div>` : ""}
            </div>
            <button type="button" class="icon-btn" data-close-modal aria-label="Tutup">${icon("x", 18)}</button>
          </div>
          <div style="margin:14px 0;background:#F1F5F9;border-radius:14px;padding:12px;text-align:center">
            <img src="${img(photoUrl)}" alt="${esc(title)}" class="kodrati-photo-vivid" style="max-height:52vh;margin:0 auto;border-radius:10px;border:1px solid #CBD5E1"/>
          </div>
          <div style="font-size:12px;color:#334155">
            ${notes ? `<p style="margin:0 0 6px"><strong>Catatan Verifikasi:</strong> ${esc(notes)}</p>` : ""}
            <div style="display:flex;justify-content:space-between;font-size:11px;color:#64748B">
              <span>${actor ? "Diverifikasi oleh " + esc(actor) : ""}</span>
              <span>${esc(date || "")}</span>
            </div>
          </div>
        </div>
      </div>
    `);
  }

  function openQrModal() {
    const p = PROFILES.find((x) => x.id === state.portal) || PROFILES[0];
    openModal(`
      <div class="overlay-backdrop" data-close-modal>
        <div class="modal-box" style="max-width:420px;text-align:center">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #E2E8F0;padding-bottom:12px">
            <span style="display:flex;align-items:center;gap:6px;font-size:14px;font-weight:800;color:#0A2240">${icon("shield", 18)} Kartu Anggota Digital (e-KTA)</span>
            <button type="button" class="icon-btn" data-close-modal aria-label="Tutup">${icon("x", 18)}</button>
          </div>
          <img src="${img("/images/logo-kodrati.png")}" alt="Logo KODRATI" style="height:46px;margin:14px auto 10px;object-fit:contain"/>
          <div style="display:inline-block;padding:14px;border-radius:16px;border:1px solid #E2E8F0;box-shadow:0 8px 20px rgba(15,23,42,0.08)">
            ${qrSvg("KODRATI|" + p.memberNo + "|" + p.name, 168)}
          </div>
          <div style="margin-top:12px;font-size:17px;font-weight:800;color:#0F172A">${esc(p.name.toUpperCase())}</div>
          <div class="tabular-nums" style="font-size:13px;font-weight:700;color:#334155">${esc(p.memberNo)}</div>
          <div style="margin-top:4px;font-size:11.5px;color:#64748B">${esc(p.roleFull)} • ${esc(p.unit)}</div>
          <div style="margin-top:14px;display:flex;gap:8px">
            <button type="button" id="btn-print-ekta" class="btn btn-navy" style="flex:1">Cetak / Simpan PDF</button>
            <button type="button" class="btn btn-outline" data-close-modal>Tutup</button>
          </div>
        </div>
      </div>
    `, (root) => {
      root.querySelector("#btn-print-ekta").onclick = () => window.print();
    });
  }

  function openReceiptModal(tx) {
    const p = PROFILES[0];
    openModal(`
      <div class="drawer-backdrop" data-close-modal>
        <div class="drawer-box">
          <div class="drawer-header">
            <div>
              <div style="font-size:15px;font-weight:800">Resi Transaksi Digital</div>
              <div class="tabular-nums" style="font-size:12px;color:#2563EB;font-weight:700">${esc(tx.ref)}</div>
            </div>
            <button type="button" class="icon-btn" data-close-modal>${icon("x", 18)}</button>
          </div>
          <div class="drawer-body">
            <div style="text-align:center;padding:10px 0">
              <img src="${img("/images/logo-kodrati.png")}" alt="KODRATI" style="height:42px;margin:0 auto 10px;object-fit:contain"/>
              <span class="pill" style="background:#ECFDF5;color:#047857">BERHASIL TERBUKUKAN</span>
              <div class="tabular-nums" style="margin-top:10px;font-size:26px;font-weight:800;color:${tx.dir === "CREDIT" ? "#047857" : "#DC2626"}">
                ${tx.amount === 0 ? "+ " + num(tx.pts) + " Poin" : rp(tx.dir === "CREDIT" ? tx.amount : -tx.amount, true)}
              </div>
              <div style="margin-top:4px;font-size:13px;font-weight:700;color:#0F172A">${esc(tx.title)}</div>
            </div>
            <div class="card" style="padding:14px;font-size:12px;display:flex;flex-direction:column;gap:8px">
              <div style="display:flex;justify-content:space-between"><span style="color:#64748B">Anggota</span><strong>${esc(p.name)} (${p.memberNo})</strong></div>
              <div style="display:flex;justify-content:space-between"><span style="color:#64748B">Waktu</span><strong class="tabular-nums">${esc(tx.date)}</strong></div>
              <div style="display:flex;justify-content:space-between"><span style="color:#64748B">Kanal Pembayaran</span><strong>${esc(tx.channel)}</strong></div>
              <div style="border-top:1px solid #F1F5F9;padding-top:8px;color:#475569">${esc(tx.desc)}</div>
            </div>
          </div>
          <div class="drawer-footer">
            <button type="button" class="btn btn-navy" style="flex:1" onclick="window.print()">Cetak Resi</button>
            <button type="button" class="btn btn-outline" data-close-modal>Tutup</button>
          </div>
        </div>
      </div>
    `);
  }

  function openQuickActionDrawer(mode) {
    const titles = { SETOR: "Setor Simpanan / Top Up Tabungan", TARIK: "Tarik Saldo Tabungan Sukarela", BAYAR: "Bayar Tagihan / Pembelian", TRANSFER: "Transfer Antar Pos Tabungan" };
    const accOpts = state.accounts.map((a) => `<option value="${a.id}">${esc(a.name)} — Saldo: ${rp(a.balance)}</option>`).join("");
    openModal(`
      <div class="drawer-backdrop" data-close-modal>
        <div class="drawer-box">
          <div class="drawer-header">
            <div>
              <div style="font-size:15px;font-weight:800">${titles[mode]}</div>
              <div style="font-size:11.5px;color:#64748B">Double-Entry Ledger & Audit Trail SPI Aktif</div>
            </div>
            <button type="button" class="icon-btn" data-close-modal>${icon("x", 18)}</button>
          </div>
          <form id="qa-form" style="display:flex;flex-direction:column;flex:1;overflow:hidden">
            <div class="drawer-body">
              <div>
                <label class="field-label">${mode === "SETOR" ? "Tujuan Pos Simpanan / Tabungan *" : "Sumber Pos Tabungan *"}</label>
                <select id="qa-acc" class="field-select">${accOpts}</select>
              </div>
              ${mode === "TRANSFER" ? `<div><label class="field-label">Pos Tabungan Tujuan *</label><select id="qa-target" class="field-select">${state.accounts.filter((a) => !a.statutory).map((a) => `<option value="${a.id}">${esc(a.name)} — ${rp(a.balance)}</option>`).join("")}</select></div>` : ""}
              <div>
                <label class="field-label">Nominal Transaksi (Rupiah) *</label>
                <input id="qa-amt" type="number" min="10000" step="10000" value="250000" required class="field-input tabular-nums" style="font-size:16px;font-weight:800"/>
              </div>
              <div>
                <label class="field-label">Kanal Pembayaran *</label>
                <select id="qa-ch" class="field-select">
                  <option value="VA Mandiri">Virtual Account Bank Mandiri</option>
                  <option value="VA BCA">Virtual Account Bank BCA</option>
                  <option value="QRIS">QRIS Resmi KODRATI</option>
                </select>
              </div>
              <div>
                <label class="field-label">Catatan (Opsional)</label>
                <input id="qa-note" type="text" placeholder="Contoh: Iuran bulanan atau top up tabungan..." class="field-input"/>
              </div>
              <div id="qa-err" style="display:none;background:#FEF2F2;border:1px solid #FECACA;color:#B91C1C;border-radius:12px;padding:10px;font-size:12px;font-weight:600"></div>
            </div>
            <div class="drawer-footer">
              <button type="button" class="btn btn-outline" data-close-modal>Batal</button>
              <button type="submit" class="btn btn-navy" style="flex:1">Konfirmasi Transaksi</button>
            </div>
          </form>
        </div>
      </div>
    `, (root) => {
      root.querySelector("#qa-form").onsubmit = (e) => {
        e.preventDefault();
        const acc = state.accounts.find((a) => a.id === root.querySelector("#qa-acc").value);
        const amt = Math.round(Number(root.querySelector("#qa-amt").value) || 0);
        const ch = root.querySelector("#qa-ch").value;
        const note = root.querySelector("#qa-note").value.trim();
        const errBox = root.querySelector("#qa-err");
        const showErr = (m) => { errBox.textContent = m; errBox.style.display = "block"; };

        if (amt < 10000) return showErr("Nominal transaksi minimal Rp 10.000.");
        if (mode === "SETOR" && acc.type === "SIMPANAN_POKOK") {
          if (acc.balance > 0) return showErr("Simpanan Pokok (Rp 25.000) hanya dibayarkan sekali saja dan sudah tercatat lunas.");
          if (amt !== 25000) return showErr("Nominal Simpanan Pokok tepat Rp 25.000 (sekali bayar).");
        }
        if (mode === "SETOR" && acc.type === "SIMPANAN_WAJIB" && amt % 10000 !== 0) {
          return showErr("Simpanan Wajib adalah Rp 10.000 per bulan (atau kelipatan Rp 10.000).");
        }
        if (mode !== "SETOR" && acc.statutory) {
          return showErr("Kepatuhan Permenkop: Simpanan Pokok & Simpanan Wajib (Modal Sendiri) tidak dapat ditarik selama masih berstatus anggota aktif.");
        }
        if (mode !== "SETOR" && acc.balance < amt) {
          return showErr("Saldo pos tabungan tidak mencukupi.");
        }
        if (mode === "TRANSFER") {
          const tgt = state.accounts.find((a) => a.id === root.querySelector("#qa-target").value);
          if (!tgt || tgt.id === acc.id) return showErr("Pilih pos tujuan yang berbeda dari pos sumber.");
          acc.balance -= amt;
          tgt.balance += amt;
          state.transactions.unshift({
            id: "tx-" + Date.now(), ref: "KDR-" + Date.now().toString().slice(-6),
            type: "TRANSFER", dir: "DEBIT", amount: amt, pts: 15, channel: "Internal Pos",
            title: `Transfer ke ${tgt.name}`, date: nowLabel(),
            desc: note || `Pemindahan saldo dari ${acc.name} ke ${tgt.name}`,
          });
          state.points += 15;
        } else if (mode === "SETOR") {
          acc.balance += amt;
          const pts = Math.max(10, Math.floor(amt / 5000));
          state.points += pts;
          state.transactions.unshift({
            id: "tx-" + Date.now(), ref: "KDR-" + Date.now().toString().slice(-6),
            type: acc.type === "SIMPANAN_WAJIB" ? "SIMPANAN_WAJIB" : "TABUNGAN_SETOR",
            dir: "CREDIT", amount: amt, pts, channel: ch,
            title: `Setor ${acc.name}`, date: nowLabel(),
            desc: note || `Setoran melalui ${ch}`,
          });
        } else {
          acc.balance -= amt;
          state.transactions.unshift({
            id: "tx-" + Date.now(), ref: "KDR-" + Date.now().toString().slice(-6),
            type: mode, dir: "DEBIT", amount: amt, pts: 0, channel: ch,
            title: `${mode === "TARIK" ? "Penarikan" : "Pembayaran"} ${acc.name}`, date: nowLabel(),
            desc: note || `Transaksi melalui ${ch}`,
          });
        }
        addAudit(`MEMBER_${mode}`, "SavingsTransaction", `${acc.name} ${rp(amt)} via ${ch}`);
        save();
        closeModal();
        toast("Transaksi Berhasil!", `${acc.name}: ${rp(amt)} telah terbukukan.`);
        render();
      };
    });
  }

  function openNewSavingsModal() {
    openModal(`
      <div class="overlay-backdrop" data-close-modal>
        <div class="modal-box" style="max-width:420px">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #E2E8F0;padding-bottom:12px">
            <div style="font-size:15px;font-weight:800">Buka Pos Tabungan Terencana Baru</div>
            <button type="button" class="icon-btn" data-close-modal>${icon("x", 18)}</button>
          </div>
          <form id="ns-form" style="margin-top:14px;display:flex;flex-direction:column;gap:12px">
            <div><label class="field-label">Nama Pos Tabungan *</label><input id="ns-name" required placeholder="Misal: Tabungan Modal Usaha UMKM" class="field-input"/></div>
            <div><label class="field-label">Target Nominal (Rp) *</label><input id="ns-target" type="number" min="100000" value="5000000" required class="field-input tabular-nums"/></div>
            <div style="display:flex;gap:8px;margin-top:6px">
              <button type="button" class="btn btn-outline" data-close-modal>Batal</button>
              <button type="submit" class="btn btn-navy" style="flex:1">Buat Pos Tabungan</button>
            </div>
          </form>
        </div>
      </div>
    `, (root) => {
      root.querySelector("#ns-form").onsubmit = (e) => {
        e.preventDefault();
        const name = root.querySelector("#ns-name").value.trim();
        const target = Number(root.querySelector("#ns-target").value) || 1000000;
        if (name.length < 3) return;
        state.accounts.push({ id: "acc-" + Date.now(), type: "TABUNGAN_KUSTOM", name, balance: 0, target, statutory: false });
        addAudit("OPEN_SAVINGS_ACCOUNT", "SavingsAccount", `${name} (Target ${rp(target)})`);
        save();
        closeModal();
        toast("Pos Tabungan Dibuat", `${name} kini aktif dan siap diisi saldo.`);
        render();
      };
    });
  }

  function openCartDrawer() {
    const items = state.cart.map((c) => {
      const p = state.products.find((x) => x.id === c.productId);
      if (!p) return null;
      const unitPrice = p.discount > 0 ? Math.round((p.price * (100 - p.discount)) / 100) : p.price;
      return { ...c, p, unitPrice };
    }).filter(Boolean);
    const subtotal = items.reduce((s, it) => s + it.unitPrice * it.qty, 0);

    openModal(`
      <div class="drawer-backdrop" data-close-modal>
        <div class="drawer-box">
          <div class="drawer-header">
            <div><div style="font-size:15px;font-weight:800">Keranjang Belanja UMKM</div><div style="font-size:11.5px;color:#64748B">${items.reduce((s, i) => s + i.qty, 0)} item terkurasi QC</div></div>
            <button type="button" class="icon-btn" data-close-modal>${icon("x", 18)}</button>
          </div>
          <div class="drawer-body">
            ${items.length === 0 ? `<p style="text-align:center;color:#64748B;font-size:13px;padding:30px 0">Keranjang Anda masih kosong.</p>` : items.map((it) => `
              <div style="display:flex;gap:10px;align-items:center;border:1px solid #E2E8F0;border-radius:12px;padding:10px">
                <img src="${img(it.p.img)}" alt="${esc(it.p.name)}" class="kodrati-photo-vivid" style="width:52px;height:52px;border-radius:8px;object-fit:cover"/>
                <div style="flex:1;min-width:0">
                  <div style="font-size:12px;font-weight:700">${esc(it.p.name)}</div>
                  <div class="tabular-nums" style="font-size:12px;font-weight:800;color:#DC2626">${rp(it.unitPrice)} × ${it.qty}</div>
                </div>
                <button type="button" data-rm-cart="${it.p.id}" class="btn btn-outline btn-sm">Hapus</button>
              </div>`).join("")}
            ${items.length > 0 ? `
              <div><label class="field-label">Alamat Pengiriman *</label><input id="chk-addr" value="Jl. Tebet Raya No. 44, Jakarta Selatan, DKI Jakarta" class="field-input"/></div>
              <div class="card" style="padding:12px;background:#F8FAFC;font-size:12px">
                <div style="display:flex;justify-content:space-between"><span>Subtotal</span><strong class="tabular-nums">${rp(subtotal)}</strong></div>
                <div style="display:flex;justify-content:space-between;margin-top:4px"><span>Ongkir Mitra Logistik</span><strong class="tabular-nums">${rp(18000)}</strong></div>
                <div style="display:flex;justify-content:space-between;margin-top:6px;padding-top:6px;border-top:1px solid #E2E8F0;font-size:14px"><strong>Total</strong><strong class="tabular-nums" style="color:#0A2240">${rp(subtotal + 18000)}</strong></div>
              </div>` : ""}
          </div>
          <div class="drawer-footer">
            <button type="button" class="btn btn-outline" data-close-modal>Tutup</button>
            ${items.length > 0 ? `<button type="button" id="btn-checkout" class="btn btn-crimson" style="flex:1">Checkout & Buat PO</button>` : ""}
          </div>
        </div>
      </div>
    `, (root) => {
      root.querySelectorAll("[data-rm-cart]").forEach((b) => {
        b.onclick = () => {
          state.cart = state.cart.filter((c) => c.productId !== b.dataset.rmCart);
          save();
          openCartDrawer();
          render();
        };
      });
      const chk = root.querySelector("#btn-checkout");
      if (chk) {
        chk.onclick = () => {
          const addr = root.querySelector("#chk-addr").value.trim() || "Jakarta Selatan";
          const code = Math.random().toString(36).slice(2, 8).toUpperCase();
          const ordNo = "PO-KDR-2026-" + code;
          const totalQty = items.reduce((s, i) => s + i.qty, 0);
          state.orders.unshift({
            id: "ord-" + Date.now(), orderNumber: ordNo, waybillNumber: "SJ-KDR-2026-" + code,
            buyerLabel: "Oza Hotama (Anggota UMKM)", unitName: "Kantor Pusat KODRATI", channel: "B2C ANGGOTA",
            revenueModel: "TRADING_MARGIN", totalAmount: subtotal + 18000, marginAmount: Math.round(subtotal * 0.14), totalQty,
            itemSummary: items.map((i) => `${i.p.name} (×${i.qty})`).join(", "),
            shippingAddress: addr, currentStage: "PO", shipmentStatus: "MENUNGGU_JEMPUT",
            podReceiverName: null, podSignatureCode: null, podNotes: null, podPhotoUrl: null,
            stageLogs: [{ id: "sl-" + Date.now(), stage: "PO", type: "PO_TERKONFIRMASI", ref: ordNo, actor: "Oza Hotama", role: "ANGGOTA", notes: "Pesanan Marketplace baru dibuat. Menunggu Berita Acara QC & Foto.", photoUrl: null, qcPassed: null, qcRejected: null, date: nowLabel() }],
          });
          const pts = Math.max(25, Math.floor(subtotal / 2000));
          state.points += pts;
          state.transactions.unshift({
            id: "tx-" + Date.now(), ref: ordNo, type: "MARKETPLACE", dir: "DEBIT", amount: subtotal + 18000, pts, channel: "VA Mandiri",
            title: `Pembelian Produk UMKM (${items.length} item)`, date: nowLabel(),
            desc: `Pesanan ${ordNo} masuk Tahap 1 Kontrol (PO)`,
          });
          state.cart = [];
          addAudit("MARKETPLACE_CHECKOUT_PO", "Order", `${ordNo} (${rp(subtotal + 18000)})`);
          save();
          closeModal();
          toast(`Pesanan ${ordNo} Dibuat!`, `Masuk Tahap 1 PO di Portal Admin (+${pts} Poin).`);
          render();
        };
      }
    });
  }

  // --- STRICT MANDATORY EVIDENCE & PHOTO DRAWER (Admin 5-Stage Control) ---
  function openAdminEvidenceDrawer(orderId, nextStage) {
    const ord = state.orders.find((o) => o.id === orderId);
    if (!ord) return;
    const cfg = STAGE_CFG[nextStage];
    const existingPodReady = ord.shipmentStatus === "TERKIRIM" && Boolean(ord.podReceiverName) && Boolean(ord.podPhotoUrl);
    let photoUrl = "";
    let photoName = "";

    openModal(`
      <div class="drawer-backdrop" data-close-modal>
        <div class="drawer-box" style="max-width:480px">
          <div class="drawer-header">
            <div>
              <span class="pill" style="background:#EFF6FF;color:#2563EB">${esc(ord.orderNumber)}</span>
              <div style="margin-top:4px;font-size:15px;font-weight:800">${esc(cfg.title)}</div>
              <div style="font-size:11.5px;color:#64748B">${esc(ord.buyerLabel)} • ${esc(ord.itemSummary)}</div>
            </div>
            <button type="button" class="icon-btn" data-close-modal>${icon("x", 18)}</button>
          </div>
          <form id="adm-ev-form" style="display:flex;flex-direction:column;flex:1;overflow:hidden">
            <div class="drawer-body">
              ${nextStage === "INVOICE_AGING" && !existingPodReady ? `<div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:10px;font-size:11.5px;color:#78350F"><strong>Perhatian — POD Logistik Belum Tercatat:</strong> Status pengiriman saat ini <strong>${esc(ord.shipmentStatus.replaceAll("_", " "))}</strong>. Disarankan menunggu Mitra Logistik mengunggah POD, atau isi Nama Penerima & Foto Bukti POD lengkap di bawah ini.</div>` : ""}
              <div>
                <label class="field-label">${esc(cfg.refLabel)}</label>
                <input id="ev-ref" required placeholder="${esc(cfg.refPh)}" class="field-input"/>
              </div>
              ${nextStage === "QC_RECEIPT" ? `
                <div class="grid-2" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:12px">
                  <div><label class="field-label">Jumlah Lolos QC *</label><input id="ev-qc-pass" type="number" min="1" value="${ord.totalQty}" class="field-input tabular-nums" style="font-weight:800"/></div>
                  <div><label class="field-label">Jumlah Ditolak</label><input id="ev-qc-rej" type="number" min="0" value="0" class="field-input tabular-nums" style="font-weight:800"/></div>
                </div>` : ""}
              ${nextStage === "INVOICE_AGING" && !existingPodReady ? `<div><label class="field-label">Nama Penerima Barang (POD) *</label><input id="ev-pod-recv" required placeholder="Misal: Oza Hotama / Kepala Gudang" class="field-input"/></div>` : ""}
              <div>
                <label class="field-label">${esc(cfg.notesLabel)}</label>
                <textarea id="ev-notes" rows="3" required placeholder="Tulis hasil pemeriksaan / verifikasi bukti minimal 8 karakter..." class="field-textarea"></textarea>
              </div>
              <div>
                <label class="field-label">${esc(cfg.photoLabel)}</label>
                <input id="ev-file" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" style="display:none"/>
                <div id="ev-photo-area">
                  <button type="button" id="ev-pick-btn" style="width:100%;border:2px dashed #CBD5E1;border-radius:14px;background:#F8FAFC;padding:18px;display:flex;flex-direction:column;align-items:center;gap:6px">
                    <span style="width:40px;height:40px;border-radius:12px;background:#fff;color:#2563EB;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(15,23,42,0.08)">${icon("camera", 20)}</span>
                    <span style="font-size:12px;font-weight:800;color:#0F172A">Klik untuk Unggah / Ambil Foto Bukti Wajib</span>
                    <span style="font-size:11px;color:#64748B">Format JPG, PNG, atau WEBP (maks. 8 MB)</span>
                  </button>
                </div>
                <div id="ev-photo-err" style="display:none;margin-top:6px;font-size:11px;font-weight:700;color:#DC2626"></div>
              </div>
              <div id="ev-checklist" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:12px;font-size:11.5px"></div>
            </div>
            <div class="drawer-footer">
              <button type="button" class="btn btn-outline" data-close-modal>Batal</button>
              <button type="submit" id="ev-submit" disabled class="btn btn-navy" style="flex:1">Simpan Bukti & Lanjut Tahap ${cfg.step}</button>
            </div>
          </form>
        </div>
      </div>
    `, (root) => {
      const refEl = root.querySelector("#ev-ref");
      const notesEl = root.querySelector("#ev-notes");
      const qcPassEl = root.querySelector("#ev-qc-pass");
      const qcRejEl = root.querySelector("#ev-qc-rej");
      const recvEl = root.querySelector("#ev-pod-recv");
      const fileEl = root.querySelector("#ev-file");
      const photoArea = root.querySelector("#ev-photo-area");
      const photoErr = root.querySelector("#ev-photo-err");
      const checkEl = root.querySelector("#ev-checklist");
      const submitBtn = root.querySelector("#ev-submit");

      const updateCheck = () => {
        const okRef = refEl.value.trim().length >= 4;
        const okNotes = notesEl.value.trim().length >= 8;
        const okPhoto = Boolean(photoUrl);
        const okQc = nextStage !== "QC_RECEIPT" || (Number(qcPassEl?.value) >= 1 && Number(qcRejEl?.value) >= 0);
        const okRecv = nextStage !== "INVOICE_AGING" || existingPodReady || (recvEl?.value.trim().length >= 2);
        const rows = [
          { ok: okRef, t: "Nomor dokumen / referensi bukti (min. 4 karakter)" },
          ...(nextStage === "QC_RECEIPT" ? [{ ok: okQc, t: "Jumlah lolos QC minimal 1 unit" }] : []),
          ...(nextStage === "INVOICE_AGING" && !existingPodReady ? [{ ok: okRecv, t: "Nama penerima barang (POD)" }] : []),
          { ok: okNotes, t: "Catatan pemeriksaan bukti (min. 8 karakter)" },
          { ok: okPhoto, t: "Foto bukti terunggah (JPG / PNG / WEBP)" },
        ];
        checkEl.innerHTML = `<div style="font-weight:800;margin-bottom:6px">Syarat Wajib Sebelum Melanjutkan:</div>` + rows.map((r) =>
          `<div style="display:flex;align-items:center;gap:6px;margin-top:4px;font-weight:600;color:${r.ok ? "#047857" : "#64748B"}">${r.ok ? "✓" : "○"} ${esc(r.t)}</div>`
        ).join("");
        submitBtn.disabled = !(okRef && okNotes && okPhoto && okQc && okRecv);
      };

      const bindPick = () => {
        const b = root.querySelector("#ev-pick-btn");
        if (b) b.onclick = () => fileEl.click();
        const rm = root.querySelector("#ev-rm-btn");
        if (rm) rm.onclick = () => {
          photoUrl = ""; photoName = "";
          photoArea.innerHTML = `<button type="button" id="ev-pick-btn" style="width:100%;border:2px dashed #CBD5E1;border-radius:14px;background:#F8FAFC;padding:18px;display:flex;flex-direction:column;align-items:center;gap:6px"><span style="width:40px;height:40px;border-radius:12px;background:#fff;color:#2563EB;display:flex;align-items:center;justify-content:center">${icon("camera", 20)}</span><span style="font-size:12px;font-weight:800">Klik untuk Unggah / Ambil Foto Bukti Wajib</span></button>`;
          bindPick();
          updateCheck();
        };
      };

      fileEl.onchange = async () => {
        const f = fileEl.files?.[0];
        if (!f) return;
        photoErr.style.display = "none";
        try {
          photoUrl = await compressPhotoFile(f);
          photoName = f.name;
          photoArea.innerHTML = `<div style="display:flex;gap:10px;align-items:center;border:1px solid #A7F3D0;background:#ECFDF5;border-radius:12px;padding:10px">
            <img src="${photoUrl}" alt="Pratinjau" style="width:84px;height:66px;object-fit:cover;border-radius:8px;border:1px solid #CBD5E1"/>
            <div style="flex:1;min-width:0;font-size:11.5px">
              <div style="font-weight:800;color:#047857">✓ Foto bukti terlampir</div>
              <div style="color:#475569;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(photoName)}</div>
              <div style="margin-top:6px;display:flex;gap:6px">
                <button type="button" id="ev-pick-btn" class="btn btn-outline btn-sm">Ganti</button>
                <button type="button" id="ev-rm-btn" class="btn btn-outline btn-sm" style="color:#DC2626">Hapus</button>
              </div>
            </div>
          </div>`;
          bindPick();
          updateCheck();
        } catch (err) {
          photoErr.textContent = err.message;
          photoErr.style.display = "block";
        }
      };

      [refEl, notesEl, qcPassEl, qcRejEl, recvEl].forEach((el) => el && el.addEventListener("input", updateCheck));
      bindPick();
      updateCheck();

      root.querySelector("#adm-ev-form").onsubmit = (e) => {
        e.preventDefault();
        if (submitBtn.disabled) return;
        const cleanRef = refEl.value.trim();
        const cleanNotes = notesEl.value.trim();
        ord.stageLogs.push({
          id: "sl-" + Date.now(), stage: nextStage, type: cfg.evidenceType, ref: cleanRef,
          actor: "Engeline Kawilarang", role: "PENGURUS_PUSAT", notes: cleanNotes,
          photoUrl, qcPassed: nextStage === "QC_RECEIPT" ? Number(qcPassEl.value) : null,
          qcRejected: nextStage === "QC_RECEIPT" ? Number(qcRejEl.value) : null, date: nowLabel(),
        });
        ord.currentStage = nextStage;
        if (nextStage === "SHIPMENT_POD") ord.shipmentStatus = "MENUNGGU_JEMPUT";
        if (nextStage === "INVOICE_AGING" && !existingPodReady) {
          ord.shipmentStatus = "TERKIRIM";
          ord.podReceiverName = recvEl.value.trim();
          ord.podNotes = cleanNotes;
          ord.podSignatureCode = "POD-ADM-" + Math.random().toString(36).slice(2, 8).toUpperCase();
          ord.podPhotoUrl = photoUrl;
        }
        addAudit(`ADVANCE_ORDER_${nextStage}`, "Order", `${ord.orderNumber} Ref ${cleanRef} (Foto bukti terverifikasi)`);
        save();
        closeModal();
        toast(`Tahap ${cfg.step} Terverifikasi!`, `${ord.orderNumber} lanjut ke ${nextStage.replaceAll("_", " ")} dengan bukti & foto.`);
        render();
      };
    });
  }

  // --- STRICT MANDATORY EVIDENCE & PHOTO DRAWER (Logistics 4-Step Sequential) ---
  function openLogisticsStepDrawer(orderId, nextStepKey) {
    const ord = state.orders.find((o) => o.id === orderId);
    const stepCfg = LOGISTICS_STEPS.find((s) => s.key === nextStepKey);
    if (!ord || !stepCfg) return;
    let photoUrl = "";
    let photoName = "";

    openModal(`
      <div class="drawer-backdrop" data-close-modal>
        <div class="drawer-box" style="max-width:460px">
          <div class="drawer-header">
            <div>
              <span class="pill" style="background:#EFF6FF;color:#2563EB">Tahap ${stepCfg.step} dari 4</span>
              <div style="margin-top:4px;font-size:15px;font-weight:800">${esc(stepCfg.label)}</div>
              <div class="tabular-nums" style="font-size:11.5px;color:#64748B">${esc(ord.waybillNumber)} • ${esc(ord.orderNumber)}</div>
            </div>
            <button type="button" class="icon-btn" data-close-modal>${icon("x", 18)}</button>
          </div>
          <form id="log-ev-form" style="display:flex;flex-direction:column;flex:1;overflow:hidden">
            <div class="drawer-body">
              <div><label class="field-label">${esc(stepCfg.refLabel)}</label><input id="lev-ref" required placeholder="${esc(stepCfg.refPh)}" class="field-input"/></div>
              ${nextStepKey === "TERKIRIM" ? `<div><label class="field-label">Nama Penerima Barang *</label><input id="lev-recv" required placeholder="Misal: Oza Hotama / Kepala Gudang Penerima" class="field-input"/></div>` : ""}
              <div><label class="field-label">Catatan Kondisi Muatan & Pengiriman *</label><textarea id="lev-notes" rows="3" required placeholder="Jelaskan kondisi segel QC dan posisi armada minimal 8 karakter..." class="field-textarea"></textarea></div>
              <div>
                <label class="field-label">${esc(stepCfg.photoLabel)}</label>
                <input id="lev-file" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" style="display:none"/>
                <div id="lev-photo-area">
                  <button type="button" id="lev-pick-btn" style="width:100%;border:2px dashed #CBD5E1;border-radius:14px;background:#F8FAFC;padding:18px;display:flex;flex-direction:column;align-items:center;gap:6px">
                    <span style="width:40px;height:40px;border-radius:12px;background:#fff;color:#059669;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(15,23,42,0.08)">${icon("camera", 20)}</span>
                    <span style="font-size:12px;font-weight:800;color:#0F172A">Klik untuk Unggah / Ambil Foto Bukti Wajib</span>
                    <span style="font-size:11px;color:#64748B">Format JPG, PNG, atau WEBP (maks. 8 MB)</span>
                  </button>
                </div>
                <div id="lev-err" style="display:none;margin-top:6px;font-size:11px;font-weight:700;color:#DC2626"></div>
              </div>
              <div id="lev-check" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:12px;font-size:11.5px"></div>
              ${nextStepKey === "TERKIRIM" ? `<div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:12px;padding:10px;font-size:11.5px;color:#065F46">Mengonfirmasi POD + Foto akan menerbitkan kode tanda tangan digital dan <strong>memicu Tahap 4 Penagihan (Invoicing)</strong> di Portal Admin secara otomatis.</div>` : ""}
            </div>
            <div class="drawer-footer">
              <button type="button" class="btn btn-outline" data-close-modal>Batal</button>
              <button type="submit" id="lev-submit" disabled class="btn btn-emerald" style="flex:1">${nextStepKey === "TERKIRIM" ? "Konfirmasi POD & Picu Invoicing" : `Simpan Bukti & Lanjut Tahap ${stepCfg.step}`}</button>
            </div>
          </form>
        </div>
      </div>
    `, (root) => {
      const refEl = root.querySelector("#lev-ref");
      const recvEl = root.querySelector("#lev-recv");
      const notesEl = root.querySelector("#lev-notes");
      const fileEl = root.querySelector("#lev-file");
      const area = root.querySelector("#lev-photo-area");
      const errEl = root.querySelector("#lev-err");
      const checkEl = root.querySelector("#lev-check");
      const submitBtn = root.querySelector("#lev-submit");

      const updateCheck = () => {
        const okRef = refEl.value.trim().length >= 4;
        const okRecv = nextStepKey !== "TERKIRIM" || (recvEl?.value.trim().length >= 2);
        const okNotes = notesEl.value.trim().length >= 8;
        const okPhoto = Boolean(photoUrl);
        const rows = [
          { ok: okRef, t: "Nomor manifest / resi bukti (min. 4 karakter)" },
          ...(nextStepKey === "TERKIRIM" ? [{ ok: okRecv, t: "Nama penerima barang (POD)" }] : []),
          { ok: okNotes, t: "Catatan kondisi muatan (min. 8 karakter)" },
          { ok: okPhoto, t: "Foto bukti tahapan terunggah (JPG / PNG / WEBP)" },
        ];
        checkEl.innerHTML = `<div style="font-weight:800;margin-bottom:6px">Syarat Wajib Tahap Pengiriman:</div>` + rows.map((r) =>
          `<div style="display:flex;align-items:center;gap:6px;margin-top:4px;font-weight:600;color:${r.ok ? "#047857" : "#64748B"}">${r.ok ? "✓" : "○"} ${esc(r.t)}</div>`
        ).join("");
        submitBtn.disabled = !(okRef && okRecv && okNotes && okPhoto);
      };

      const bindPick = () => {
        const b = root.querySelector("#lev-pick-btn");
        if (b) b.onclick = () => fileEl.click();
        const rm = root.querySelector("#lev-rm-btn");
        if (rm) rm.onclick = () => {
          photoUrl = ""; photoName = "";
          area.innerHTML = `<button type="button" id="lev-pick-btn" style="width:100%;border:2px dashed #CBD5E1;border-radius:14px;background:#F8FAFC;padding:18px;display:flex;flex-direction:column;align-items:center;gap:6px"><span style="width:40px;height:40px;border-radius:12px;background:#fff;color:#059669;display:flex;align-items:center;justify-content:center">${icon("camera", 20)}</span><span style="font-size:12px;font-weight:800">Klik untuk Unggah / Ambil Foto Bukti Wajib</span></button>`;
          bindPick();
          updateCheck();
        };
      };

      fileEl.onchange = async () => {
        const f = fileEl.files?.[0];
        if (!f) return;
        errEl.style.display = "none";
        try {
          photoUrl = await compressPhotoFile(f);
          photoName = f.name;
          area.innerHTML = `<div style="display:flex;gap:10px;align-items:center;border:1px solid #A7F3D0;background:#ECFDF5;border-radius:12px;padding:10px">
            <img src="${photoUrl}" alt="Pratinjau" style="width:84px;height:66px;object-fit:cover;border-radius:8px;border:1px solid #CBD5E1"/>
            <div style="flex:1;min-width:0;font-size:11.5px">
              <div style="font-weight:800;color:#047857">✓ Foto bukti terlampir</div>
              <div style="color:#475569;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(photoName)}</div>
              <div style="margin-top:6px;display:flex;gap:6px">
                <button type="button" id="lev-pick-btn" class="btn btn-outline btn-sm">Ganti</button>
                <button type="button" id="lev-rm-btn" class="btn btn-outline btn-sm" style="color:#DC2626">Hapus</button>
              </div>
            </div>
          </div>`;
          bindPick();
          updateCheck();
        } catch (err) {
          errEl.textContent = err.message;
          errEl.style.display = "block";
        }
      };

      [refEl, recvEl, notesEl].forEach((el) => el && el.addEventListener("input", updateCheck));
      bindPick();
      updateCheck();

      root.querySelector("#log-ev-form").onsubmit = (e) => {
        e.preventDefault();
        if (submitBtn.disabled) return;
        const cleanRef = refEl.value.trim();
        const cleanNotes = notesEl.value.trim();
        const isPod = nextStepKey === "TERKIRIM";
        const podSig = isPod ? "POD-SIG-" + Math.random().toString(36).slice(2, 8).toUpperCase() : null;
        ord.shipmentStatus = nextStepKey;
        if (isPod) {
          ord.currentStage = "INVOICE_AGING";
          ord.podReceiverName = recvEl.value.trim();
          ord.podNotes = cleanNotes;
          ord.podSignatureCode = podSig;
          ord.podPhotoUrl = photoUrl;
        }
        ord.stageLogs.push({
          id: "sl-" + Date.now(), stage: isPod ? "INVOICE_AGING" : "SHIPMENT_POD",
          type: stepCfg.type, ref: cleanRef, actor: "Budi Santoso (Logistik Nusantara)", role: "MITRA_LOGISTIK",
          notes: isPod ? `POD Terverifikasi (${podSig}) — Diterima oleh ${ord.podReceiverName}. ${cleanNotes}` : `[${stepCfg.label}] ${cleanNotes}`,
          photoUrl, qcPassed: null, qcRejected: null, date: nowLabel(),
        });
        addAudit(isPod ? "UPLOAD_POD_TRIGGER_INVOICING" : `LOGISTICS_STEP_${nextStepKey}`, "Order", `${ord.waybillNumber} Ref ${cleanRef} (Foto bukti terlampir)`);
        save();
        closeModal();
        toast(isPod ? "POD & Foto Terverifikasi!" : `Tahap Pengiriman Lanjut: ${stepCfg.label}`, isPod ? `Kode Tanda Tangan: ${podSig} — Tahap 4 Invoicing dipicu otomatis.` : `Bukti ${cleanRef} & foto tersimpan.`);
        render();
      };
    });
  }

  function openWaybillModal(ord) {
    openModal(`
      <div class="overlay-backdrop" data-close-modal>
        <div class="modal-box">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #E2E8F0;padding-bottom:12px">
            <div style="display:flex;align-items:center;gap:10px">
              <img src="${img("/images/logo-kodrati-mark.png")}" alt="KODRATI" style="height:36px"/>
              <div><div style="font-size:15px;font-weight:800">SURAT JALAN DIGITAL</div><div class="tabular-nums" style="font-size:12px;font-weight:700;color:#2563EB">${esc(ord.waybillNumber)}</div></div>
            </div>
            <button type="button" class="icon-btn" data-close-modal>${icon("x", 18)}</button>
          </div>
          <div style="display:flex;justify-content:space-between;gap:14px;margin-top:14px;font-size:12px">
            <div style="display:flex;flex-direction:column;gap:6px">
              <div><strong>No. Pesanan (PO):</strong> ${esc(ord.orderNumber)}</div>
              <div><strong>Unit Asal:</strong> ${esc(ord.unitName)}</div>
              <div><strong>Penerima:</strong> ${esc(ord.buyerLabel)}</div>
              <div><strong>Tujuan:</strong> ${esc(ord.shippingAddress)}</div>
              <div><strong>Muatan:</strong> ${esc(ord.itemSummary)}</div>
            </div>
            <div style="padding:8px;border:1px solid #E2E8F0;border-radius:12px;flex-shrink:0">${qrSvg("KODRATI-SJ|" + ord.waybillNumber, 84)}</div>
          </div>
          <div style="display:flex;gap:8px;margin-top:18px">
            <button type="button" class="btn btn-navy" style="flex:1" onclick="window.print()">Cetak Surat Jalan</button>
            <button type="button" class="btn btn-outline" data-close-modal>Tutup</button>
          </div>
        </div>
      </div>
    `);
  }

  // --- Page Renderers ---
  function renderBeranda() {
    const { pokok, wajib, vols, totalTab } = getSummary();
    const tier = getTier(state.points);
    const p = PROFILES[0];
    const solar = state.projects[0];
    const solarPct = Math.min(100, Math.round((solar.collected / solar.target) * 100));
    const miniBars = [
      { label: "Apr", value: Math.round(state.points * 0.64) },
      { label: "Mei", value: Math.round(state.points * 0.78) },
      { label: "Jun", value: Math.round(state.points * 0.9) },
      { label: "Jul", value: state.points },
    ];

    return `
      <div style="display:flex;flex-direction:column;gap:20px">
        <div>
          <section class="hero-box">
            <img src="${img("/images/hero-nusantara.jpg")}" alt="" class="hero-bg kodrati-photo-hero"/>
            <div class="hero-scrim scrim-hero-bright"></div>
            <div class="hero-grid">
              <div class="ekta-wrap">
                <div id="ekta-card" class="ekta-card ${ui.ektaFlipped ? "flipped" : ""}">
                  <div class="ekta-face">
                    <div class="ekta-sheen"></div>
                    <div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center">
                      <div style="display:flex;align-items:center;gap:8px">
                        <span style="background:#fff;border-radius:10px;padding:4px 7px;display:inline-flex;align-items:center"><img src="${img("/images/logo-kodrati-mark.png")}" alt="KODRATI" style="height:26px"/></span>
                        <div style="font-size:11px;font-weight:800;line-height:1.15;letter-spacing:0.04em">KOPERASI<br/>KODRATI</div>
                      </div>
                      <div style="display:flex;align-items:center;gap:6px">
                        <button type="button" id="btn-flip-ekta" title="Balik Kartu 3D" style="width:28px;height:28px;border-radius:999px;border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,0.12);color:#fff;display:flex;align-items:center;justify-content:center">${icon("rotate", 13)}</button>
                        <span style="background:#16A34A;color:#fff;padding:3px 10px;border-radius:999px;font-size:10px;font-weight:800">AKTIF</span>
                      </div>
                    </div>
                    <div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:flex-end;gap:10px">
                      <div>
                        <div style="font-size:16px;font-weight:800;letter-spacing:0.02em">${esc(p.name.toUpperCase())}</div>
                        <div style="font-size:10px;color:#CBD5E1;margin-top:3px">Nomor Anggota</div>
                        <div class="tabular-nums" style="font-size:13px;font-weight:800">${esc(p.memberNo)}</div>
                        <div style="font-size:10px;color:#CBD5E1;margin-top:4px">Anggota Sejak <strong style="color:#fff">12 Januari 2026</strong></div>
                      </div>
                      <button type="button" id="btn-qr-zoom" title="Perbesar QR e-KTA" style="padding:4px;border-radius:10px;background:#fff;border:0;box-shadow:0 8px 16px rgba(0,0,0,0.35)">
                        ${qrSvg("KODRATI|" + p.memberNo, 62)}
                      </button>
                    </div>
                  </div>
                  <div class="ekta-face ekta-back">
                    <div style="display:flex;justify-content:space-between;align-items:center">
                      <span style="font-size:11px;font-weight:800;color:#FDE68A">VERIFIKASI MULTI PIHAK • UU PDP</span>
                      <button type="button" id="btn-flip-back" style="width:28px;height:28px;border-radius:999px;border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,0.12);color:#fff;display:flex;align-items:center;justify-content:center">${icon("rotate", 13)}</button>
                    </div>
                    <div style="font-size:11.5px;color:#E2E8F0;line-height:1.5">
                      <div><strong>Kelompok:</strong> ${esc(p.roleFull)}</div>
                      <div><strong>Unit:</strong> ${esc(p.unit)}</div>
                      <div><strong>Level:</strong> ${tier.name} (${num(state.points)} Poin)</div>
                    </div>
                    <div style="display:flex;gap:8px">
                      <button type="button" id="btn-copy-no" class="btn btn-sm" style="flex:1;background:rgba(255,255,255,0.16);color:#fff;border:1px solid rgba(255,255,255,0.25)">Salin No. Anggota</button>
                      <button type="button" id="btn-qr-zoom-2" class="btn btn-sm" style="background:#F59E0B;color:#0A2240">Perbesar QR</button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
                  <div style="min-width:0;flex:1">
                    <h1 class="hero-title">Halo, ${esc(p.firstName)}!</h1>
                    <p class="hero-sub" style="max-width:340px">Bersama Koperasi Kodrati membangun ekonomi anggota dan masyarakat.</p>
                  </div>
                  <p class="hero-quote" style="flex-shrink:0">&ldquo;Dari Anggota, Oleh Anggota, Untuk Indonesia Sejahtera&rdquo;</p>
                </div>
                <div class="quick-grid">
                  ${[
                    { m: "SETOR", l: "Setor", ic: "downLeft", bg: "#2563EB" },
                    { m: "TARIK", l: "Tarik", ic: "upRight", bg: "#0F766E" },
                    { m: "BAYAR", l: "Bayar", ic: "receipt", bg: "#F59E0B" },
                    { m: "TRANSFER", l: "Transfer", ic: "swap", bg: "#E11D48" },
                  ].map((q) => `
                    <button type="button" class="quick-tile" data-qa="${q.m}">
                      <span class="quick-circle" style="background:${q.bg};box-shadow:0 6px 14px ${q.bg}55">${icon(q.ic, 20)}</span>
                      <span class="lbl">${q.l}</span>
                    </button>`).join("")}
                </div>
              </div>
            </div>
          </section>

          <section class="kpi-overlap">
            <button type="button" class="kpi-card" data-nav="simpanan">
              <span class="kpi-icon" style="background:#EFF6FF;color:#2563EB">${icon("wallet", 22)}</span>
              <div><div style="font-size:12px;color:#64748B;font-weight:600">Simpanan Pokok</div><div class="tabular-nums" style="font-size:18px;font-weight:800">${rp(pokok)}</div><div style="font-size:11px;color:#047857;font-weight:700">✓ Sekali Bayar (Rp 25 rb)</div></div>
            </button>
            <button type="button" class="kpi-card" data-nav="simpanan">
              <span class="kpi-icon" style="background:#ECFDF5;color:#047857">${icon("cal", 22)}</span>
              <div><div style="font-size:12px;color:#64748B;font-weight:600">Simpanan Wajib</div><div class="tabular-nums" style="font-size:18px;font-weight:800">${rp(wajib)}</div><div style="font-size:11px;color:#047857;font-weight:700">✓ Rp 10 rb / bulan</div></div>
            </button>
            <button type="button" class="kpi-card" data-nav="tabungan">
              <span class="kpi-icon" style="background:#FAF5FF;color:#9333EA">${icon("piggy", 22)}</span>
              <div><div style="font-size:12px;color:#64748B;font-weight:600">Total Tabungan</div><div class="tabular-nums" style="font-size:18px;font-weight:800">${rp(totalTab)}</div><div style="font-size:11px;color:#047857;font-weight:700">✓ ${vols.length} Jenis Tabungan</div></div>
            </button>
            <button type="button" class="kpi-card" data-nav="poin">
              <span class="kpi-icon" style="background:#FFF7ED;color:#EA580C">${icon("trend", 22)}</span>
              <div><div style="font-size:12px;color:#64748B;font-weight:600">Poin Investasi</div><div class="tabular-nums" style="font-size:18px;font-weight:800;color:#0A2240">${num(state.points)} Poin</div><div style="font-size:11px;color:#2563EB;font-weight:700">Lihat Detail →</div></div>
            </button>
          </section>
        </div>

        <!-- Row 2: 3 Vivid Photo Ecosystem Cards -->
        <section class="grid-3">
          <article class="eco-card" style="background:#0F766E;color:#fff">
            <img src="${img("/images/showcase-marketplace.jpg")}" alt="Marketplace UMKM" class="bg kodrati-photo-vivid"/>
            <div class="scrim scrim-marketplace"></div>
            <div class="inner">
              <div style="display:flex;align-items:flex-start;gap:10px">
                <span style="width:34px;height:34px;border-radius:999px;background:#fff;color:#0F766E;display:flex;align-items:center;justify-content:center;flex-shrink:0">${icon("store", 17)}</span>
                <h2 style="margin:0;font-size:15px;font-weight:800;line-height:1.2">MARKETPLACE<br/>UMKM KOPERASI</h2>
              </div>
              <p style="margin:8px 0 0;font-size:12px;color:#ECFDF5">Produk berkualitas dari anggota untuk anggota</p>
            </div>
            <div style="position:relative;z-index:10;margin-top:14px">
              <button type="button" class="btn btn-crimson btn-sm" data-nav="marketplace">Jelajahi Produk ${icon("arrowR", 14)}</button>
            </div>
          </article>

          <article class="eco-card" style="background:#FFFBEB">
            <img src="${img("/images/showcase-crowdfunding.jpg")}" alt="Crowdfunding" class="bg kodrati-photo-vivid"/>
            <div class="scrim scrim-crowdfunding"></div>
            <div class="inner">
              <div style="display:flex;align-items:flex-start;gap:10px">
                <span style="width:34px;height:34px;border-radius:999px;background:#FEF3C7;color:#EA580C;display:flex;align-items:center;justify-content:center;flex-shrink:0">${icon("sprout", 17)}</span>
                <h2 style="margin:0;font-size:15px;font-weight:800;line-height:1.2;color:#0A2240">CROWDFUNDING<br/>INVESTASI</h2>
              </div>
              <p style="margin:8px 0 0;font-size:12px;color:#334155;font-weight:500">Bersama membiayai usaha produktif anggota</p>
            </div>
            <div style="position:relative;z-index:10;margin-top:14px">
              <button type="button" class="btn btn-amber btn-sm" data-nav="crowdfunding">Lihat Proyek ${icon("arrowR", 14)}</button>
            </div>
          </article>

          <article class="eco-card" style="background:#F0F9FF">
            <img src="${img("/images/showcase-program.jpg")}" alt="Program & Kegiatan" class="bg kodrati-photo-vivid"/>
            <div class="scrim scrim-program"></div>
            <div class="inner">
              <div style="display:flex;align-items:flex-start;gap:10px">
                <span style="width:34px;height:34px;border-radius:999px;background:#DBEAFE;color:#2563EB;display:flex;align-items:center;justify-content:center;flex-shrink:0">${icon("cal", 17)}</span>
                <h2 style="margin:0;font-size:15px;font-weight:800;line-height:1.2;color:#0A2240">PROGRAM<br/>&amp; KEGIATAN</h2>
              </div>
              <p style="margin:8px 0 0;font-size:12px;color:#334155;font-weight:500">Pelatihan, pemberdayaan, agenda, dan kegiatan sosial koperasi.</p>
            </div>
            <div style="position:relative;z-index:10;margin-top:14px">
              <button type="button" class="btn btn-blue btn-sm" data-nav="program">Lihat Program ${icon("arrowR", 14)}</button>
            </div>
          </article>
        </section>

        <!-- Row 3: 3 Operational Panels -->
        <section class="grid-3">
          <div class="card" style="padding:18px;display:flex;flex-direction:column;justify-content:space-between">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                <h2 style="margin:0;font-size:15.5px;font-weight:800">Tabungan Saya</h2>
                <button type="button" data-nav="tabungan" style="border:0;background:0;color:#2563EB;font-size:12px;font-weight:700">Lihat Semua →</button>
              </div>
              ${vols.slice(0, 4).map((a) => `
                <button type="button" class="list-row" data-nav="tabungan">
                  <div><div style="font-size:13px;font-weight:700">${esc(a.name)}</div><div style="font-size:11px;color:#64748B">Saldo tersedia</div></div>
                  <div class="tabular-nums" style="font-size:13px;font-weight:800">${rp(a.balance)} ›</div>
                </button>`).join("")}
            </div>
            <button type="button" id="btn-open-sav" class="btn btn-outline" style="width:100%;margin-top:12px;color:#1D4ED8">${icon("plus", 15)} Buka Tabungan Baru</button>
          </div>

          <div class="card" style="padding:18px;display:flex;flex-direction:column;justify-content:space-between">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
                <h2 style="margin:0;font-size:15.5px;font-weight:800">Poin Investasi</h2>
                <button type="button" data-nav="poin" style="border:0;background:0;color:#2563EB;font-size:12px;font-weight:700">Lihat Detail →</button>
              </div>
              <div class="gold-box" style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                <div style="display:flex;align-items:center;gap:10px">
                  ${svgCoin3D()}
                  <div>
                    <div style="font-size:11.5px;font-weight:600;color:#78350F">Saldo Poin</div>
                    <div class="tabular-nums" style="font-size:21px;font-weight:800;color:#0A2240">${num(state.points)} Poin</div>
                    <div class="tabular-nums" style="margin-top:2px;font-size:11px;font-weight:800;color:#DC2626">● ${num(state.koinMerahPutih || 0)} Koin Merah Putih</div>
                  </div>
                </div>
                ${svgMini3DBars(miniBars)}
              </div>
              <div class="grid-3" style="margin-top:14px;gap:8px;text-align:center">
                <button type="button" data-nav="marketplace" style="border:0;background:0;padding:6px;border-radius:10px"><span style="width:38px;height:38px;border-radius:999px;background:#FEF3C7;color:#B45309;display:flex;align-items:center;justify-content:center;margin:0 auto">${icon("award", 18)}</span><div style="margin-top:5px;font-size:11px;font-weight:700">Kumpulkan Poin</div></button>
                <button type="button" data-nav="poin" style="border:0;background:0;padding:6px;border-radius:10px"><span style="width:38px;height:38px;border-radius:999px;background:#D1FAE5;color:#047857;display:flex;align-items:center;justify-content:center;margin:0 auto">${icon("star", 18)}</span><div style="margin-top:5px;font-size:11px;font-weight:700">Tukar Reward</div></button>
                <button type="button" data-nav="crowdfunding" style="border:0;background:0;padding:6px;border-radius:10px"><span style="width:38px;height:38px;border-radius:999px;background:#DBEAFE;color:#2563EB;display:flex;align-items:center;justify-content:center;margin:0 auto">${icon("sprout", 18)}</span><div style="margin-top:5px;font-size:11px;font-weight:700">Dukung Proyek</div></button>
              </div>
            </div>
            <div style="margin-top:12px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:10px 12px">
              <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:6px">
                <div><strong>Menuju Level Berikutnya</strong><div class="tabular-nums" style="color:#64748B">${num(state.points)} / ${num(tier.target)} Poin</div></div>
                <strong style="color:#334155">Level ${tier.name} ›</strong>
              </div>
              <div class="prog-track"><div class="prog-fill-blue" style="width:${tier.pct}%"></div></div>
            </div>
          </div>

          <div class="card" style="padding:18px;display:flex;flex-direction:column;justify-content:space-between">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                <h2 style="margin:0;font-size:15.5px;font-weight:800">Transaksi Terakhir</h2>
                <button type="button" data-nav="transaksi" style="border:0;background:0;color:#2563EB;font-size:12px;font-weight:700">Lihat Semua →</button>
              </div>
              ${state.transactions.slice(0, 5).map((tx) => `
                <button type="button" class="list-row" data-receipt="${tx.id}">
                  <div style="min-width:0"><div style="font-size:12.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(tx.title)}</div><div class="tabular-nums" style="font-size:11px;color:#64748B">${esc(tx.date)}</div></div>
                  <span class="tabular-nums" style="font-size:12.5px;font-weight:800;white-space:nowrap;color:${tx.dir === "CREDIT" ? "#047857" : "#DC2626"}">
                    ${tx.amount === 0 ? "+ " + num(tx.pts) + " Poin" : rp(tx.dir === "CREDIT" ? tx.amount : -tx.amount, true)}
                  </span>
                </button>`).join("")}
            </div>
            <div style="text-align:center;font-size:11px;color:#64748B;margin-top:8px">Klik transaksi mana pun untuk melihat Resi Digital.</div>
          </div>
        </section>

        <!-- Row 4: 3 Vivid Promo Cards -->
        <section>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <h2 style="margin:0;font-size:16.5px;font-weight:800">Program &amp; Promo Terbaru</h2>
            <button type="button" data-nav="program" style="border:0;background:0;color:#2563EB;font-size:12px;font-weight:700">Lihat Semua →</button>
          </div>
          <div class="grid-3">
            <article class="promo-card">
              <img src="${img("/images/promo-digital-marketing.jpg")}" alt="Pelatihan Digital Marketing" class="bg kodrati-photo-vivid"/>
              <div class="scrim scrim-promo-light"></div>
              <div class="inner"><h3 style="margin:0;font-size:13.5px;font-weight:800;color:#0A2240">Pelatihan Digital Marketing UMKM</h3><p style="margin:4px 0 0;font-size:11px;color:#475569;font-weight:600">20 Juli 2026 • Online &amp; Offline</p></div>
              <div style="position:relative;z-index:10;margin-top:10px"><button type="button" class="btn btn-blue btn-sm" data-nav="program">Daftar Sekarang</button></div>
            </article>
            <article class="promo-card">
              <img src="${img("/images/promo-panel-surya.jpg")}" alt="Panel Surya Desa" class="bg kodrati-photo-vivid"/>
              <div class="scrim scrim-promo-light"></div>
              <div class="inner"><h3 style="margin:0;font-size:13.5px;font-weight:800;color:#0A2240">Proyek Energi Bersama Panel Surya Desa</h3><p class="tabular-nums" style="margin:4px 0 0;font-size:11px;color:#475569;font-weight:600">Target: ${rp(solar.target)}</p></div>
              <div style="position:relative;z-index:10;margin-top:10px;display:flex;align-items:center;gap:10px">
                <div style="flex:1;display:flex;align-items:center;gap:6px"><div class="prog-track"><div class="prog-fill-amber" style="width:${solarPct}%"></div></div><strong class="tabular-nums" style="font-size:11px">${solarPct}%</strong></div>
                <button type="button" class="btn btn-amber btn-sm" data-nav="crowdfunding">Dukung Proyek</button>
              </div>
            </article>
            <article class="promo-card">
              <img src="${img("/images/promo-produk-lokal.jpg")}" alt="Promo Produk Lokal" class="bg kodrati-photo-vivid"/>
              <div class="scrim scrim-promo-light"></div>
              <div class="inner"><h3 style="margin:0;font-size:13.5px;font-weight:800;color:#0A2240">Promo Produk Lokal</h3><p style="margin:4px 0 0;font-size:12px;color:#DC2626;font-weight:800">Diskon hingga 30%</p></div>
              <div style="position:relative;z-index:10;margin-top:10px"><button type="button" class="btn btn-crimson btn-sm" data-nav="marketplace">Belanja Sekarang</button></div>
            </article>
          </div>
        </section>
      </div>`;
  }

  function renderSimpanan() {
    const { pokok, wajib, totalTab } = getSummary();
    const donut = svgDonut3D([
      { label: "Simpanan Pokok", value: pokok, display: rp(pokok), color: "#2563EB", depth: "#1E3A8A" },
      { label: "Simpanan Wajib", value: wajib, display: rp(wajib), color: "#0F766E", depth: "#115E59" },
      { label: "Pos Tabungan Sukarela", value: totalTab, display: rp(totalTab), color: "#D4A017", depth: "#92400E" },
    ], "Total Aset", rp(pokok + wajib + totalTab));
    return `
      <div style="display:flex;flex-direction:column;gap:18px">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px">
          <div><h1 style="margin:0;font-size:22px;font-weight:800">Simpanan Pokok, Wajib &amp; Estimasi SHU</h1><p style="margin:4px 0 0;font-size:13px;color:#475569">Modal Sendiri anggota sesuai AD/ART &amp; Permenkop UKM.</p></div>
          <button type="button" class="btn btn-navy" data-qa="SETOR">${icon("plus", 15)} Setor Simpanan Wajib</button>
        </div>
        <div class="grid-2">
          <div class="card" style="padding:20px"><h2 style="margin:0 0 12px;font-size:15px;font-weight:800">Komposisi Aset Anggota (3D Donut)</h2>${donut}</div>
          <div class="card" style="padding:20px">
            <h2 style="margin:0 0 12px;font-size:15px;font-weight:800">Estimasi SHU Tahunan (Transparan)</h2>
            <div style="display:flex;flex-direction:column;gap:10px;font-size:13px">
              <div style="display:flex;justify-content:space-between;padding:10px;border-radius:12px;background:#F8FAFC"><span>Partisipasi Modal (25% Pool)</span><strong class="tabular-nums" style="color:#0A2240">${rp(Math.round((pokok + wajib) * 0.18))}</strong></div>
              <div style="display:flex;justify-content:space-between;padding:10px;border-radius:12px;background:#F8FAFC"><span>Kontribusi Jasa Usaha UMKM (40% Pool)</span><strong class="tabular-nums" style="color:#047857">${rp(285000)}</strong></div>
              <div style="display:flex;justify-content:space-between;padding:12px;border-radius:12px;background:#EFF6FF;color:#0A2240"><strong>Total Estimasi SHU Anda</strong><strong class="tabular-nums" style="font-size:16px">${rp(Math.round((pokok + wajib) * 0.18) + 285000)}</strong></div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderTabungan() {
    const { vols, totalTab } = getSummary();
    return `
      <div style="display:flex;flex-direction:column;gap:18px">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px">
          <div><h1 style="margin:0;font-size:22px;font-weight:800">Tabungan Terencana Anggota</h1><p style="margin:4px 0 0;font-size:13px;color:#475569">Total Saldo Aktif: <strong class="tabular-nums">${rp(totalTab)}</strong> (${vols.length} pos)</p></div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-outline" id="btn-open-sav">${icon("plus", 15)} Buka Pos Baru</button>
            <button type="button" class="btn btn-navy" data-qa="SETOR">Top Up Tabungan</button>
          </div>
        </div>
        <div class="grid-2">
          ${vols.map((a) => {
            const pct = a.target ? Math.min(100, Math.round((a.balance / a.target) * 100)) : 50;
            return `<div class="card" style="padding:18px">
              <div style="display:flex;justify-content:space-between;align-items:center"><strong>${esc(a.name)}</strong><span class="pill" style="background:#ECFDF5;color:#047857">AKTIF</span></div>
              <div class="tabular-nums" style="margin-top:8px;font-size:22px;font-weight:800;color:#0A2240">${rp(a.balance)}</div>
              <div style="margin-top:10px;display:flex;justify-content:space-between;font-size:11px;color:#64748B"><span>Target ${rp(a.target || 2000000)}</span><strong class="tabular-nums">${pct}%</strong></div>
              <div class="prog-track" style="margin-top:4px"><div class="prog-fill-blue" style="width:${pct}%"></div></div>
            </div>`;
          }).join("")}
        </div>
      </div>`;
  }

  function renderPoin() {
    const kmpBalance = state.koinMerahPutih || 0;
    const rewards = [
      { id: "r0", title: "5 Koin Merah Putih (KMP)", cost: 500, kmp: 5 },
      { id: "r1", title: "Voucher Belanja Marketplace UMKM Rp 50.000", cost: 500, kmp: 0 },
      { id: "r2", title: "Gratis Ongkir Mitra Logistik KODRATI (3x)", cost: 300, kmp: 0 },
      { id: "r3", title: "Akses VIP Workshop Sertifikasi Ekspor UMKM", cost: 750, kmp: 0 },
      { id: "r4", title: "Voucher Partisipasi Proyek Produktif Rp 100.000", cost: 1000, kmp: 0 },
    ];
    const chart = svgExtrudedBars3D([
      { label: "Feb", value: 1100, front: "#F59E0B", cap: "#FDE68A", side: "#92400E" },
      { label: "Mar", value: 1450, front: "#F59E0B", cap: "#FDE68A", side: "#92400E" },
      { label: "Apr", value: 1780, front: "#F59E0B", cap: "#FDE68A", side: "#92400E" },
      { label: "Mei", value: 2100, front: "#F59E0B", cap: "#FDE68A", side: "#92400E" },
      { label: "Jul", value: state.points, front: "#D97706", cap: "#FEF08A", side: "#78350F" },
    ], "");
    return `
      <div style="display:flex;flex-direction:column;gap:18px">
        <div>
          <h1 style="margin:0;font-size:22px;font-weight:800">Poin Investasi &amp; Koin Merah Putih (KMP)</h1>
          <p style="margin:4px 0 0;font-size:13px;color:#475569">Tukarkan Poin Investasi Anda langsung menjadi <strong>Koin Merah Putih (100 Poin = 1 KMP)</strong> atau voucher ekosistem KODRATI.</p>
        </div>

        <div class="card" style="padding:18px;border-color:#FECACA;background:linear-gradient(135deg,#FFF5F5 0%,#FFFFFF 100%)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
            <div style="display:flex;align-items:center;gap:12px">
              <span style="width:44px;height:44px;border-radius:999px;border:2px solid #D4A017;overflow:hidden;position:relative;background:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0">
                <span style="position:absolute;top:0;left:0;right:0;height:50%;background:#DC2626"></span>
                <span style="position:relative;z-index:2;background:#fff;border-radius:999px;padding:1px 4px;font-size:9px;font-weight:900;color:#0A2240;border:1px solid #D4A017">KMP</span>
              </span>
              <div>
                <div style="font-size:12px;font-weight:700;color:#64748B">Saldo Koin Merah Putih Anda</div>
                <div class="tabular-nums" style="font-size:24px;font-weight:800;color:#DC2626">${num(kmpBalance)} Koin <span style="font-size:12px;color:#334155">(100 Poin = 1 KMP)</span></div>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
              ${[1, 5, 10, 25].map((q) => `
                <button type="button" class="btn btn-crimson btn-sm" data-kmp-qty="${q}" ${state.points < q * 100 ? "disabled" : ""}>Tukar ${q} KMP (${num(q * 100)} Poin)</button>
              `).join("")}
            </div>
          </div>
        </div>

        <div class="grid-2">
          <div class="card" style="padding:20px"><h2 style="margin:0 0 8px;font-size:15px;font-weight:800">Pertumbuhan Poin Investasi (3D Gold Bar)</h2>${chart}</div>
          <div class="card" style="padding:20px">
            <h2 style="margin:0 0 12px;font-size:15px;font-weight:800">Tukar Poin Anda (Saldo: <span class="tabular-nums" style="color:#B45309">${num(state.points)} Poin</span>)</h2>
            <div style="display:flex;flex-direction:column;gap:10px">
              ${rewards.map((r) => `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border:1px solid #E2E8F0;border-radius:12px;padding:12px">
                  <div><div style="font-size:13px;font-weight:700">${esc(r.title)}</div><div class="tabular-nums" style="font-size:11.5px;color:#B45309;font-weight:800">${num(r.cost)} Poin</div></div>
                  <button type="button" class="btn btn-amber btn-sm" data-redeem="${r.cost}" data-redeem-kmp="${r.kmp}" data-redeem-title="${esc(r.title)}" ${state.points < r.cost ? "disabled" : ""}>Tukar</button>
                </div>`).join("")}
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderMarketplace() {
    const cats = [["ALL", "Semua"], ["KOPI_NUSANTARA", "Kopi"], ["HASIL_PERTANIAN", "Pertanian"], ["OLAHAN_UMKM", "Olahan UMKM"], ["KERAJINAN", "Kerajinan"], ["BAHAN_BAKU_B2B", "B2B"]];
    const list = state.products.filter((p) => {
      if (state.marketCat !== "ALL" && p.cat !== state.marketCat) return false;
      if (state.marketPromo && !p.promo) return false;
      if (state.marketSearch && !p.name.toLowerCase().includes(state.marketSearch.toLowerCase())) return false;
      return true;
    });
    return `
      <div style="display:flex;flex-direction:column;gap:18px">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px">
          <div><h1 style="margin:0;font-size:22px;font-weight:800">Marketplace UMKM &amp; Pemasaran Digital</h1><p style="margin:4px 0 0;font-size:13px;color:#475569">Katalog B2C &amp; Grosir B2B terkurasi Lolos QC KODRATI.</p></div>
          <button type="button" id="btn-open-cart-2" class="btn btn-crimson">${icon("cart", 15)} Keranjang (${state.cart.reduce((s, i) => s + i.qty, 0)})</button>
        </div>
        <div class="card" style="padding:14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center">
          ${cats.map(([k, l]) => `<button type="button" data-mcat="${k}" class="btn btn-sm ${state.marketCat === k ? "btn-crimson" : "btn-outline"}">${l}</button>`).join("")}
          <button type="button" id="btn-mpromo" class="btn btn-sm ${state.marketPromo ? "btn-amber" : "btn-outline"}">Promo Diskon</button>
        </div>
        <div class="grid-3">
          ${list.map((p) => {
            const eff = p.discount > 0 ? Math.round((p.price * (100 - p.discount)) / 100) : p.price;
            return `<article class="card" style="overflow:hidden;display:flex;flex-direction:column">
              <div style="position:relative;aspect-ratio:4/3;overflow:hidden;background:#F1F5F9">
                <img src="${img(p.img)}" alt="${esc(p.name)}" class="kodrati-photo-vivid" style="width:100%;height:100%;object-fit:cover"/>
                <div style="position:absolute;top:10px;left:10px;display:flex;gap:6px">
                  <span class="pill" style="background:#047857;color:#fff">✓ Lolos QC</span>
                  ${p.discount ? `<span class="pill" style="background:#DC2626;color:#fff">-${p.discount}%</span>` : ""}
                </div>
              </div>
              <div style="padding:14px;flex:1;display:flex;flex-direction:column;justify-content:space-between">
                <div>
                  <div style="font-size:11px;color:#64748B;font-weight:600">${esc(p.unitName)} • ★ ${p.rating} (${p.sold})</div>
                  <h3 style="margin:4px 0 0;font-size:14px;font-weight:800">${esc(p.name)}</h3>
                  <div style="margin-top:10px;background:#F8FAFC;border-radius:10px;padding:8px 10px;font-size:12px">
                    <div style="display:flex;justify-content:space-between"><span>Eceran (${p.unit})</span><strong class="tabular-nums" style="color:#DC2626;font-size:14px">${rp(eff)}</strong></div>
                    <div style="display:flex;justify-content:space-between;margin-top:4px;font-size:11px;color:#475569"><span>Grosir B2B (≥${p.minW})</span><strong class="tabular-nums">${rp(p.wholesale)}</strong></div>
                  </div>
                </div>
                <button type="button" class="btn btn-navy btn-sm" style="width:100%;margin-top:12px" data-add-cart="${p.id}">+ Tambah ke Keranjang</button>
              </div>
            </article>`;
          }).join("")}
        </div>
      </div>`;
  }

  function renderCrowdfunding() {
    return `
      <div style="display:flex;flex-direction:column;gap:18px">
        <div><h1 style="margin:0;font-size:22px;font-weight:800">Crowdfunding &amp; Modal Penyertaan (PP No. 33/1998)</h1><p style="margin:4px 0 0;font-size:13px;color:#475569">Pembukuan ring-fenced terpisah dengan bagi hasil kinerja usaha nyata (non-fixed).</p></div>
        <div class="grid-3">
          ${state.projects.map((p) => {
            const pct = Math.min(100, Math.round((p.collected / p.target) * 100));
            return `<article class="card" style="overflow:hidden;display:flex;flex-direction:column">
              <div style="position:relative;aspect-ratio:16/10;overflow:hidden">
                <img src="${img(p.img)}" alt="${esc(p.title)}" class="kodrati-photo-vivid" style="width:100%;height:100%;object-fit:cover"/>
                <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,23,42,0.4) 0%,rgba(15,23,42,0) 28%,rgba(15,23,42,0) 68%,rgba(15,23,42,0.78) 100%);padding:12px;display:flex;flex-direction:column;justify-content:space-between">
                  <div style="display:flex;justify-content:space-between"><span class="pill" style="background:rgba(255,255,255,0.95);color:#0A2240">${esc(p.sector)}</span><span class="pill" style="background:#EA580C;color:#fff">Risiko: ${p.risk}</span></div>
                  <div style="color:#fff;font-size:11px;font-weight:700">${esc(p.unit)}</div>
                </div>
              </div>
              <div style="padding:16px;flex:1;display:flex;flex-direction:column;justify-content:space-between">
                <div>
                  <h3 style="margin:0;font-size:15px;font-weight:800">${esc(p.title)}</h3>
                  <div style="margin-top:10px;display:flex;justify-content:space-between;font-size:12px"><strong class="tabular-nums" style="color:#EA580C">${rp(p.collected)}</strong><span class="tabular-nums" style="color:#64748B">Target ${rp(p.target)}</span></div>
                  <div class="prog-track" style="margin-top:5px"><div class="prog-fill-amber" style="width:${pct}%"></div></div>
                  <div style="margin-top:6px;display:flex;justify-content:space-between;font-size:11px;color:#64748B"><span>${p.supporters} partisipan • ${pct}%</span><span>Tenor ${p.tenor} bln</span></div>
                </div>
                <button type="button" class="btn btn-amber" style="width:100%;margin-top:14px" data-cf="${p.id}">Ikut Partisipasi (+Rp 250.000)</button>
              </div>
            </article>`;
          }).join("")}
        </div>
      </div>`;
  }

  function renderProgram() {
    return `
      <div style="display:flex;flex-direction:column;gap:18px">
        <h1 style="margin:0;font-size:22px;font-weight:800">Program, Pelatihan &amp; E-Governance RAT</h1>
        <div class="grid-3">
          ${state.programs.map((ev) => `
            <article class="card" style="overflow:hidden;display:flex;flex-direction:column">
              <div style="position:relative;aspect-ratio:16/10;overflow:hidden">
                <img src="${img(ev.img)}" alt="${esc(ev.title)}" class="kodrati-photo-vivid" style="width:100%;height:100%;object-fit:cover"/>
                <span class="pill" style="position:absolute;top:10px;left:10px;background:#2563EB;color:#fff">${ev.cat}</span>
                <span class="pill" style="position:absolute;top:10px;right:10px;background:#fff;color:#B45309">+${ev.pts} Poin</span>
              </div>
              <div style="padding:16px;flex:1;display:flex;flex-direction:column;justify-content:space-between">
                <div><h3 style="margin:0;font-size:15px;font-weight:800">${esc(ev.title)}</h3><p style="margin:6px 0 0;font-size:12px;color:#475569">${esc(ev.date)}<br/>${esc(ev.loc)}</p></div>
                <div style="margin-top:14px">
                  ${ev.ticket ? `<div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:12px;padding:10px;font-size:12px;font-weight:800;color:#047857">✓ Terdaftar • Tiket ${esc(ev.ticket)}</div>` : `<button type="button" class="btn btn-blue" style="width:100%" data-reg="${ev.id}">Daftar Sekarang (1-Klik)</button>`}
                </div>
              </div>
            </article>`).join("")}
        </div>
        <div class="card" style="padding:18px">
          <h2 style="margin:0 0 12px;font-size:15.5px;font-weight:800">E-Voting Rapat Anggota Multi Pihak</h2>
          <div class="grid-2">
            ${state.proposals.map((pr) => `
              <div style="border:1px solid #E2E8F0;border-radius:14px;padding:14px;background:#F8FAFC">
                <span class="pill" style="background:#0A2240;color:#fff">${pr.level.replace("_", " ")}</span>
                <div style="margin-top:8px;font-size:13.5px;font-weight:800">${esc(pr.title)}</div>
                <div class="tabular-nums" style="margin-top:6px;font-size:12px;color:#475569">Setuju: ${pr.yes} dari ${pr.total} suara</div>
                <div style="margin-top:10px;display:flex;gap:8px">
                  ${pr.myVote ? `<span class="pill" style="background:#ECFDF5;color:#047857">✓ Suara Anda: ${pr.myVote}</span>` : `<button type="button" class="btn btn-emerald btn-sm" data-vote="${pr.id}:SETUJU">Setuju</button><button type="button" class="btn btn-outline btn-sm" data-vote="${pr.id}:ABSTAIN">Abstain</button>`}
                </div>
              </div>`).join("")}
          </div>
        </div>
      </div>`;
  }

  function renderTransaksi() {
    return `
      <div style="display:flex;flex-direction:column;gap:16px">
        <h1 style="margin:0;font-size:22px;font-weight:800">Riwayat Transaksi &amp; Mutasi Rekening</h1>
        <div class="card" style="padding:14px">
          ${state.transactions.map((tx) => `
            <button type="button" class="list-row" data-receipt="${tx.id}">
              <div><div style="font-size:13.5px;font-weight:700">${esc(tx.title)}</div><div class="tabular-nums" style="font-size:11.5px;color:#64748B">${esc(tx.ref)} • ${esc(tx.date)} • ${esc(tx.channel)}</div></div>
              <span class="tabular-nums" style="font-size:14px;font-weight:800;color:${tx.dir === "CREDIT" ? "#047857" : "#DC2626"}">
                ${tx.amount === 0 ? "+ " + num(tx.pts) + " Poin" : rp(tx.dir === "CREDIT" ? tx.amount : -tx.amount, true)}
              </span>
            </button>`).join("")}
        </div>
      </div>`;
  }

  function renderProfil() {
    const p = PROFILES.find((x) => x.id === state.portal) || PROFILES[0];
    return `
      <div style="display:flex;flex-direction:column;gap:18px">
        <h1 style="margin:0;font-size:22px;font-weight:800">Profil Keanggotaan &amp; Struktur Organisasi KODRATI</h1>
        <div class="card" style="padding:18px;display:flex;align-items:center;gap:16px;flex-wrap:wrap">
          <img src="${img("/images/avatar-oza.jpg")}" alt="${esc(p.name)}" class="kodrati-photo-vivid" style="width:68px;height:68px;border-radius:999px;object-fit:cover;object-position:top;border:3px solid #E2E8F0"/>
          <div><div style="font-size:17px;font-weight:800">${esc(p.name)}</div><div class="tabular-nums" style="font-size:13px;color:#2563EB;font-weight:700">${esc(p.memberNo)} • ${esc(p.roleFull)}</div><div style="font-size:12px;color:#64748B">${esc(p.unit)} • Kepatuhan UU PDP No. 27/2022 Aktif</div></div>
        </div>
        <div class="grid-4">
          ${DIRECTORATES.map((d) => `<div class="card" style="padding:14px;font-size:12px"><span class="pill" style="background:#EFF6FF;color:#2563EB">${d.code}</span><div style="margin-top:6px;font-weight:800;font-size:13px">${esc(d.name)}</div><div style="margin-top:3px;font-weight:700;color:#0A2240">Direktur: ${esc(d.head)}</div><p style="margin:6px 0 0;color:#475569;font-size:11.5px">${esc(d.mandate)}</p></div>`).join("")}
        </div>
      </div>`;
  }

  // --- PORTAL ADMIN & 8 DIREKTORAT (With Strict Evidence + Photo 5-Stage Control!) ---
  function renderAdmin() {
    const rev = state.simRevenue;
    const hpp = Math.round(rev * 0.833333 * (1 + state.simHppDelta / 100));
    const log = Math.round(rev * 0.066667 * (1 + state.simLogDelta / 100));
    const net = state.simModel === "TRADING_MARGIN" ? rev - hpp - log : Math.round(rev * 0.1) - Math.round(log * 0.5);
    const pct = ((net / rev) * 100).toFixed(1);

    return `
      <div style="display:flex;flex-direction:column;gap:18px">
        <div>
          <h1 style="margin:0;font-size:22px;font-weight:800">Portal Pengurus Pusat &amp; 8 Direktorat KODRATI</h1>
          <p style="margin:4px 0 0;font-size:13px;color:#475569">Pemantauan 5 KPI Eksekutif, <strong>5 Tahap Kontrol Transaksi (Wajib Bukti &amp; Foto)</strong>, 3 Instrumen Modal, &amp; Simulator Margin 3D.</p>
        </div>
        <div class="tab-bar">
          ${[["workflow", `5 Tahap Kontrol (${state.orders.length})`], ["kpi", "5 KPI & Grafik 3D"], ["simulator", "Simulator Margin 3D"], ["direktorat", "8 Direktorat"]].map(([k, l]) =>
            `<button type="button" class="tab-btn ${state.adminTab === k ? "active" : ""}" data-atab="${k}">${l}</button>`
          ).join("")}
        </div>

        ${state.adminTab === "workflow" ? `
          <div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:14px;padding:14px;font-size:12px;color:#0A2240">
            <strong>Aturan Wajib Bukti &amp; Foto Aktif:</strong> Pesanan <strong>tidak dapat melanjutkan tahap</strong> jika Nomor Dokumen Bukti (QC/Surat Jalan/POD/Transfer), Catatan Pemeriksaan (min. 8 karakter), dan <strong>Foto Bukti</strong> belum diunggah.
          </div>
          ${state.orders.map((ord) => {
            const curStep = ORDER_STAGES.find((s) => s.key === ord.currentStage)?.step || 1;
            const nextStage = NEXT_ADMIN_STAGE[ord.currentStage];
            return `<div class="card" style="padding:18px">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;border-bottom:1px solid #F1F5F9;padding-bottom:12px">
                <div>
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                    <strong class="tabular-nums" style="font-size:14px">${esc(ord.orderNumber)}</strong>
                    <span class="pill" style="background:#F1F5F9;color:#334155">${esc(ord.channel)}</span>
                    <span class="pill" style="background:#ECFDF5;color:#047857">${ord.revenueModel === "TRADING_MARGIN" ? "Margin Perdagangan" : "Komisi Pemasaran"}</span>
                  </div>
                  <div style="margin-top:4px;font-size:12px;font-weight:700">${esc(ord.buyerLabel)} • ${esc(ord.unitName)}</div>
                  <div style="font-size:12px;color:#64748B">${esc(ord.itemSummary)}</div>
                </div>
                <div style="text-align:right"><div class="tabular-nums" style="font-size:15px;font-weight:800;color:#0A2240">${rp(ord.totalAmount)}</div><div class="tabular-nums" style="font-size:11.5px;font-weight:700;color:#047857">Kontribusi: ${rp(ord.marginAmount)}</div></div>
              </div>

              <div class="grid-5" style="margin-top:14px">
                ${ORDER_STAGES.map((st) => {
                  const done = st.step < curStep || (st.step === 5 && curStep === 5);
                  const active = st.step === curStep && curStep < 5;
                  return `<div style="border-radius:12px;padding:10px;font-size:11.5px;border:1px solid ${active ? "#2563EB" : done ? "#A7F3D0" : "#E2E8F0"};background:${active ? "#EFF6FF" : done ? "#ECFDF5" : "#F8FAFC"}">
                    <div style="display:flex;justify-content:space-between;align-items:center">
                      <span style="width:22px;height:22px;border-radius:7px;background:${active ? "#2563EB" : done ? "#059669" : "#CBD5E1"};color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:11px">${st.step}</span>
                      <span style="font-size:10px;font-weight:800;color:${active ? "#2563EB" : done ? "#047857" : "#94A3B8"}">${done ? "Selesai" : active ? "Aktif" : "Antre"}</span>
                    </div>
                    <div style="margin-top:6px;font-weight:800;color:#0F172A">${esc(st.label)}</div>
                  </div>`;
                }).join("")}
              </div>

              ${ord.stageLogs.length > 0 ? `
                <div style="margin-top:14px;border-top:1px solid #F1F5F9;padding-top:12px">
                  <div style="font-size:11px;font-weight:800;color:#475569;margin-bottom:8px">RIWAYAT BUKTI &amp; FOTO TERVERIFIKASI (${ord.stageLogs.length})</div>
                  <div class="grid-2" style="gap:8px">
                    ${ord.stageLogs.map((l) => `
                      <div style="display:flex;gap:10px;align-items:flex-start;border:1px solid #E2E8F0;border-radius:12px;padding:8px;background:#F8FAFC;font-size:11.5px">
                        ${l.photoUrl ? `<button type="button" data-lb-order="${ord.id}" data-lb-log="${l.id}" style="padding:0;border:1px solid #CBD5E1;border-radius:8px;overflow:hidden;width:58px;height:48px;flex-shrink:0;background:#fff"><img src="${img(l.photoUrl)}" alt="Foto Bukti" class="kodrati-photo-vivid" style="width:100%;height:100%;object-fit:cover"/></button>` : `<span style="width:58px;height:48px;border-radius:8px;border:1px solid #E2E8F0;background:#fff;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;color:#94A3B8;flex-shrink:0">PO</span>`}
                        <div style="min-width:0;flex:1">
                          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
                            <span class="pill" style="background:#0A2240;color:#fff;font-size:9.5px">${esc(l.stage.replaceAll("_", " "))}</span>
                            ${l.ref ? `<span class="tabular-nums" style="font-size:10px;font-weight:800;color:#2563EB">${esc(l.ref)}</span>` : ""}
                            ${l.qcPassed !== null ? `<span class="pill" style="background:#ECFDF5;color:#047857;font-size:9.5px">QC Lolos: ${l.qcPassed}</span>` : ""}
                          </div>
                          <div style="margin-top:3px;color:#334155">${esc(l.notes)}</div>
                          <div style="margin-top:2px;font-size:10px;color:#64748B">${esc(l.actor)} • ${esc(l.date)}</div>
                        </div>
                      </div>`).join("")}
                  </div>
                </div>` : ""}

              <div style="margin-top:14px;border-top:1px solid #F1F5F9;padding-top:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                ${nextStage ? `
                  <div style="font-size:12px;color:#475569"><strong>Wajib Bukti &amp; Foto:</strong> ${esc(STAGE_CFG[nextStage].title)}</div>
                  <button type="button" class="btn btn-navy" data-adm-adv="${ord.id}" data-adm-next="${nextStage}">${icon("camera", 15)} Input Bukti &amp; Lanjut: ${nextStage.replaceAll("_", " ")} ${icon("arrowR", 14)}</button>
                ` : `<div style="font-size:12px;font-weight:800;color:#047857">✓ Seluruh 5 Tahap Kontrol Selesai — Pemasok Dilunasi &amp; Jurnal Double-Entry Terbukukan.</div>`}
              </div>
            </div>`;
          }).join("")}
        ` : state.adminTab === "kpi" ? `
          <div class="grid-2">
            <div class="card" style="padding:18px"><h2 style="margin:0 0 10px;font-size:15px;font-weight:800">Struktur 3 Instrumen Modal (3D Bar — Rp Juta)</h2>${svgExtrudedBars3D([
              { label: "Modal Sendiri", value: 830, front: "#1D4ED8", cap: "#60A5FA", side: "#0A2240" },
              { label: "Pinjaman Mitra", value: 500, front: "#0D9488", cap: "#5EEAD4", side: "#115E59" },
              { label: "Modal Penyertaan", value: 602.5, front: "#F59E0B", cap: "#FDE68A", side: "#92400E" },
            ], "jt")}</div>
            <div class="card" style="padding:18px"><h2 style="margin:0 0 10px;font-size:15px;font-weight:800">Sebaran 5 Kelompok Pihak (3D Donut)</h2>${svgDonut3D([
              { label: "A. Produsen", value: 380, display: "380", color: "#0F766E", depth: "#115E59" },
              { label: "B. Pemasok", value: 290, display: "290", color: "#2563EB", depth: "#1E3A8A" },
              { label: "C. Logistik", value: 142, display: "142", color: "#D4A017", depth: "#92400E" },
              { label: "D. Pengolah UMKM", value: 490, display: "490", color: "#EA580C", depth: "#9A3412" },
              { label: "E. Pengembangan", value: 180, display: "180", color: "#DC2626", depth: "#991B1B" },
            ], "Anggota", "1.482")}</div>
          </div>
        ` : state.adminTab === "simulator" ? `
          <div class="grid-2">
            <div class="card" style="padding:18px;display:flex;flex-direction:column;gap:12px">
              <h2 style="margin:0;font-size:15px;font-weight:800">Parameter Sensitivitas Margin</h2>
              <div><label class="field-label">Sensitivitas HPP: ${state.simHppDelta >= 0 ? "+" : ""}${state.simHppDelta}%</label><input id="sim-hpp" type="range" min="-15" max="15" value="${state.simHppDelta}" style="width:100%"/></div>
              <div><label class="field-label">Sensitivitas Distribusi/QC: ${state.simLogDelta >= 0 ? "+" : ""}${state.simLogDelta}%</label><input id="sim-log" type="range" min="-20" max="20" value="${state.simLogDelta}" style="width:100%"/></div>
              <div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:12px;padding:12px;font-size:13px">
                Kontribusi Bersih: <strong class="tabular-nums" style="color:#047857;font-size:16px">${rp(net)} (${pct}%)</strong>
              </div>
            </div>
            <div class="card" style="padding:18px">
              <h2 style="margin:0 0 10px;font-size:15px;font-weight:800">Waterfall Kontribusi Ekonomi 3D (Rp Juta)</h2>
              ${svgExtrudedBars3D([
                { label: "Penjualan", value: Math.round(rev / 1e6), front: "#1D4ED8", cap: "#60A5FA", side: "#0A2240" },
                { label: "- HPP", value: Math.round(hpp / 1e6), front: "#DC2626", cap: "#FCA5A5", side: "#7F1D1D" },
                { label: "- Logistik/QC", value: Math.round(log / 1e6), front: "#EA580C", cap: "#FCD34D", side: "#9A3412" },
                { label: "Bersih", value: Math.max(0, Math.round(net / 1e6)), front: "#059669", cap: "#6EE7B7", side: "#065F46" },
              ], "jt")}
            </div>
          </div>
        ` : `
          <div class="grid-4">
            ${DIRECTORATES.map((d) => `<div class="card" style="padding:14px;font-size:12px"><span class="pill" style="background:#EFF6FF;color:#2563EB">${d.code}</span><div style="margin-top:6px;font-weight:800;font-size:13px">${esc(d.name)}</div><div style="margin-top:3px;font-weight:700;color:#0A2240">Direktur: ${esc(d.head)}</div><p style="margin:6px 0 0;color:#475569;font-size:11.5px">${esc(d.mandate)}</p></div>`).join("")}
          </div>
        `}
      </div>`;
  }

  // --- PORTAL PENGAWAS & SPI ---
  function renderSpi() {
    const dims = ["Piutang", "Stok", "Pendanaan", "COI", "Data PDP", "Izin"];
    const vals = [84, 92, 88, 95, 91, 90];
    const cx = 115, cy = 110, R = 76;
    const pts = vals.map((v, i) => {
      const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      const r = (v / 100) * R;
      return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
    const labels = dims.map((d, i) => {
      const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      return `<text x="${(cx + (R + 18) * Math.cos(a)).toFixed(1)}" y="${(cy + (R + 16) * Math.sin(a)).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">${d}</text>`;
    }).join("");

    return `
      <div style="display:flex;flex-direction:column;gap:18px">
        <div><h1 style="margin:0;font-size:22px;font-weight:800">Portal Pengawas Independen &amp; SPI</h1><p style="margin:4px 0 0;font-size:13px;color:#475569">Independen non-operasional dengan akses penuh atas Audit Trail Immutable &amp; CAPA.</p></div>
        <div class="tab-bar">
          ${[["risiko", "Radar 6 Risiko"], ["audit", `Immutable Audit Trail (${state.auditLogs.length})`], ["capa", `Temuan & CAPA (${state.findings.length})`]].map(([k, l]) =>
            `<button type="button" class="tab-btn ${state.spiTab === k ? "active" : ""}" data-stab="${k}">${l}</button>`
          ).join("")}
        </div>
        ${state.spiTab === "risiko" ? `
          <div class="card" style="padding:20px;display:flex;align-items:center;gap:24px;flex-wrap:wrap">
            <svg width="230" height="220" viewBox="0 0 230 220">
              <circle cx="${cx}" cy="${cy}" r="${R}" fill="#F8FAFC" stroke="#CBD5E1"/>
              <circle cx="${cx}" cy="${cy}" r="${R * 0.66}" fill="none" stroke="#E2E8F0" stroke-dasharray="3 3"/>
              <polygon points="${pts}" fill="rgba(37,99,235,0.24)" stroke="#2563EB" stroke-width="2.2"/>
              ${labels}
            </svg>
            <div style="flex:1;min-width:240px;font-size:12.5px;display:flex;flex-direction:column;gap:8px">
              <div style="font-size:15px;font-weight:800">Skor Pengendalian 6 Risiko Utama: 90/100 (TERKENDALI)</div>
              <div>• <strong>Segregation of Duties:</strong> Aktif di seluruh 5 Tahap Kontrol Transaksi.</div>
              <div>• <strong>Bukti &amp; Foto Wajib:</strong> Setiap perpindahan tahap QC, Surat Jalan, Logistik, POD &amp; Rekonsiliasi terekam dengan foto bukti.</div>
              <div>• <strong>Pemisahan 3 Modal:</strong> Modal Sendiri, Pinjaman Mitra, dan Modal Penyertaan terpisah penuh.</div>
            </div>
          </div>
        ` : state.spiTab === "audit" ? `
          <div class="card" style="padding:14px">
            ${state.auditLogs.map((l) => `
              <div class="list-row">
                <div><span class="pill" style="background:#EFF6FF;color:#0A2240;font-family:monospace">${esc(l.action)}</span><div style="margin-top:4px;font-size:12px;font-weight:700">${esc(l.actor)} (${esc(l.role)}) — ${esc(l.detail)}</div></div>
                <span class="tabular-nums" style="font-size:11px;color:#64748B;white-space:nowrap">${esc(l.date)}</span>
              </div>`).join("")}
          </div>
        ` : `
          <div style="display:flex;flex-direction:column;gap:12px">
            ${state.findings.map((f) => `<div class="card" style="padding:16px;font-size:12.5px"><div style="display:flex;justify-content:space-between"><strong class="tabular-nums">${esc(f.code)} • ${esc(f.title)}</strong><span class="pill" style="background:${f.status === "SELESAI" ? "#ECFDF5" : "#FEF3C7"};color:${f.status === "SELESAI" ? "#047857" : "#92400E"}">${f.status}</span></div><p style="margin:6px 0 0;color:#475569">${esc(f.desc)} — <strong>CAPA:</strong> ${esc(f.capa)}</p></div>`).join("")}
          </div>
        `}
      </div>`;
  }

  // --- PORTAL MITRA LOGISTIK (3 Tabs + Sequential 4-Step Pipeline + Mandatory Evidence & Photo!) ---
  function renderLogistik() {
    const aktif = state.orders.filter((o) => o.currentStage === "SHIPMENT_POD" && o.shipmentStatus !== "TERKIRIM");
    const antre = state.orders.filter((o) => o.currentStage === "PO" || o.currentStage === "QC_RECEIPT");
    const selesai = state.orders.filter((o) => o.shipmentStatus === "TERKIRIM" || o.currentStage === "INVOICE_AGING" || o.currentStage === "RECONCILIATION");
    const list = state.logTab === "aktif" ? aktif : state.logTab === "antre" ? antre : selesai;

    return `
      <div style="display:flex;flex-direction:column;gap:18px">
        <div>
          <h1 style="margin:0;font-size:22px;font-weight:800">Portal Mitra Logistik &amp; Distributor (Kelompok C)</h1>
          <p style="margin:4px 0 0;font-size:13px;color:#475569">Armada aktif: <strong>Budi Santoso (Logistik Nusantara)</strong> • Jalankan tahapan pengiriman secara berurutan (Dijemput → Di Hub QC → Dalam Pengiriman → Terkirim/POD) dengan <strong>bukti &amp; foto wajib</strong> di setiap tahap.</p>
        </div>

        <div class="tab-bar">
          <button type="button" class="tab-btn ${state.logTab === "aktif" ? "active" : ""}" data-ltab="aktif">Perlu Diproses (${aktif.length})</button>
          <button type="button" class="tab-btn ${state.logTab === "antre" ? "active" : ""}" data-ltab="antre">Menunggu QC / Surat Jalan (${antre.length})</button>
          <button type="button" class="tab-btn ${state.logTab === "selesai" ? "active" : ""}" data-ltab="selesai">Selesai &amp; POD (${selesai.length})</button>
        </div>

        ${list.length === 0 ? `<div class="card" style="padding:32px;text-align:center;color:#64748B;font-size:13px">Tidak ada pengiriman pada kategori ini.</div>` : list.map((s) => {
          const isAct = s.currentStage === "SHIPMENT_POD" && s.shipmentStatus !== "TERKIRIM";
          const isWait = s.currentStage === "PO" || s.currentStage === "QC_RECEIPT";
          const nextKey = isAct ? getNextShip(s.shipmentStatus) : null;
          const nextCfg = nextKey ? LOGISTICS_STEPS.find((x) => x.key === nextKey) : null;
          const curIdx = SHIPMENT_FLOW.indexOf(s.shipmentStatus);
          return `<div class="card" style="padding:18px">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;border-bottom:1px solid #F1F5F9;padding-bottom:12px">
              <div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                  <span class="pill" style="background:#0A2240;color:#fff">${icon("truck", 13)} ${esc(s.waybillNumber)}</span>
                  <span class="tabular-nums" style="font-size:12px;font-weight:700;color:#475569">${esc(s.orderNumber)}</span>
                  <span class="pill" style="background:${s.shipmentStatus === "TERKIRIM" ? "#ECFDF5" : isWait ? "#FFFBEB" : "#EFF6FF"};color:${s.shipmentStatus === "TERKIRIM" ? "#047857" : isWait ? "#92400E" : "#2563EB"}">${isWait ? "Tahap Admin: " + s.currentStage.replaceAll("_", " ") : s.shipmentStatus.replaceAll("_", " ")}</span>
                </div>
                <div style="margin-top:6px;font-size:14px;font-weight:800">${esc(s.buyerLabel)}</div>
                <div style="font-size:12px;color:#64748B;margin-top:2px">${icon("pin", 13)} ${esc(s.shippingAddress)} • ${esc(s.itemSummary)}</div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn btn-outline" data-waybill="${s.id}">${icon("file", 15)} Surat Jalan Digital</button>
                ${nextCfg ? `<button type="button" class="btn btn-emerald" data-log-next="${s.id}" data-log-step="${nextCfg.key}">${icon("camera", 15)} Lanjut Tahap ${nextCfg.step}: ${nextCfg.short} ${icon("arrowR", 14)}</button>` : ""}
              </div>
            </div>

            ${isAct ? `
              <div class="grid-4" style="margin-top:14px">
                ${LOGISTICS_STEPS.map((st) => {
                  const sIdx = SHIPMENT_FLOW.indexOf(st.key);
                  const done = curIdx >= sIdx;
                  const isNext = nextKey === st.key;
                  return `<button type="button" ${isNext ? `data-log-next="${s.id}" data-log-step="${st.key}"` : "disabled"} style="text-align:left;border-radius:12px;padding:10px 12px;border:1px solid ${isNext ? "#2563EB" : done ? "#A7F3D0" : "#E2E8F0"};background:${isNext ? "#EFF6FF" : done ? "#ECFDF5" : "#F8FAFC"};color:${isNext ? "#0A2240" : done ? "#047857" : "#94A3B8"};cursor:${isNext ? "pointer" : "default"}">
                    <div style="display:flex;justify-content:space-between;font-size:10px;font-weight:800">
                      <span>Tahap ${st.step}</span>
                      <span>${done ? "Selesai ✓" : isNext ? "Lanjut →" : "Terkunci"}</span>
                    </div>
                    <div style="margin-top:4px;font-size:12px;font-weight:800">${esc(st.label)}</div>
                  </button>`;
                }).join("")}
              </div>
            ` : isWait ? `
              <div style="margin-top:12px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:12px;font-size:12px;color:#78350F">
                <strong>Menunggu Verifikasi Gudang &amp; Surat Jalan:</strong> Tahapan logistik akan otomatis terbuka setelah Pengurus mengunggah bukti QC &amp; menerbitkan Surat Jalan (Tahap 3) di Portal Admin.
              </div>
            ` : `
              <div style="margin-top:12px;background:#ECFDF5;border:1px solid #A7F3D0;border-radius:12px;padding:12px;display:flex;align-items:center;gap:12px;font-size:12px;color:#065F46">
                ${s.podPhotoUrl ? `<button type="button" data-lb-pod="${s.id}" style="padding:0;border:1px solid #6EE7B7;border-radius:8px;overflow:hidden;width:54px;height:46px;flex-shrink:0"><img src="${img(s.podPhotoUrl)}" alt="Foto POD" class="kodrati-photo-vivid" style="width:100%;height:100%;object-fit:cover"/></button>` : ""}
                <div><strong>✓ POD Diterima oleh: ${esc(s.podReceiverName || "Tercatat")}</strong> (${esc(s.podSignatureCode || "TERVERIFIKASI")})<div>${esc(s.podNotes || "")}</div></div>
              </div>
            `}

            ${s.stageLogs.some((l) => l.photoUrl) ? `
              <div style="margin-top:12px;border-top:1px solid #F1F5F9;padding-top:10px;display:flex;flex-wrap:wrap;gap:8px">
                ${s.stageLogs.filter((l) => l.photoUrl).map((l) => `
                  <button type="button" data-lb-order="${s.id}" data-lb-log="${l.id}" style="display:flex;align-items:center;gap:8px;border:1px solid #E2E8F0;border-radius:10px;background:#F8FAFC;padding:4px 10px 4px 4px;font-size:11px">
                    <img src="${img(l.photoUrl)}" alt="Bukti" class="kodrati-photo-vivid" style="width:42px;height:36px;border-radius:7px;object-fit:cover"/>
                    <div style="text-align:left"><div style="font-weight:800;color:#0F172A">${esc((l.type || l.stage).replaceAll("_", " "))}</div><div class="tabular-nums" style="font-size:10px;color:#2563EB;font-weight:700">${esc(l.ref || "Lihat Foto")}</div></div>
                  </button>`).join("")}
              </div>` : ""}
          </div>`;
        }).join("")}
      </div>`;
  }

  // --- Main App Shell Render ---
  function render() {
    const p = PROFILES.find((x) => x.id === state.portal) || PROFILES[0];
    const cartCount = state.cart.reduce((s, c) => s + c.qty, 0);
    const navItems = [
      ["beranda", "Beranda", "home"],
      ["simpanan", "Simpanan", "wallet"],
      ["tabungan", "Tabungan", "piggy"],
      ["poin", "Poin Investasi", "award"],
      ["marketplace", "Marketplace UMKM", "store"],
      ["crowdfunding", "Crowdfunding", "sprout"],
      ["program", "Program & Kegiatan", "cal"],
      ["transaksi", "Transaksi", "receipt"],
      ["profil", "Profil & Pengaturan", "user"],
    ];

    let pageHtml = "";
    if (state.route === "beranda") pageHtml = renderBeranda();
    else if (state.route === "simpanan") pageHtml = renderSimpanan();
    else if (state.route === "tabungan") pageHtml = renderTabungan();
    else if (state.route === "poin") pageHtml = renderPoin();
    else if (state.route === "marketplace") pageHtml = renderMarketplace();
    else if (state.route === "crowdfunding") pageHtml = renderCrowdfunding();
    else if (state.route === "program") pageHtml = renderProgram();
    else if (state.route === "transaksi") pageHtml = renderTransaksi();
    else if (state.route === "profil") pageHtml = renderProfil();
    else if (state.route === "admin") pageHtml = renderAdmin();
    else if (state.route === "spi") pageHtml = renderSpi();
    else if (state.route === "logistik") pageHtml = renderLogistik();

    const searchMatches = ui.searchQuery.trim().length >= 2
      ? state.products.filter((x) => x.name.toLowerCase().includes(ui.searchQuery.trim().toLowerCase()))
      : [];

    document.getElementById("app").innerHTML = `
      <div class="app-shell">
        <aside class="sidebar">
          <div>
            <div class="sidebar-logo-box"><img src="${img("/images/logo-kodrati.png")}" alt="Logo Resmi KODRATI"/></div>
            <nav class="sidebar-nav" aria-label="Navigasi Utama">
              ${navItems.map(([k, l, ic]) => `<button type="button" class="nav-item ${state.route === k ? "active" : ""}" data-nav="${k}">${icon(ic, 18)}<span>${l}</span></button>`).join("")}
            </nav>
          </div>
          <div class="sidebar-bottom">
            <button type="button" class="help-card" id="btn-help">
              <span class="help-icon">${icon("headset", 18)}</span>
              <div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:700">Pusat Bantuan</div><div style="font-size:10.5px;color:#CBD5E1">Hubungi kami untuk informasi atau bantuan.</div></div>
              ${icon("chevR", 16)}
            </button>
            <div class="sidebar-banner">
              <img src="${img("/images/sidebar-community.jpg")}" alt="Komunitas Anggota KODRATI" class="kodrati-photo-vivid"/>
              <div class="sidebar-banner-scrim">
                <div style="font-size:11px;font-weight:800;letter-spacing:0.04em">KOPERASI KODRATI</div>
                <div style="font-size:10.5px;color:#F1F5F9;margin-top:2px">Kekuatan Anggota untuk Kesejahteraan Bersama</div>
              </div>
            </div>
          </div>
        </aside>

        <div class="main-wrap">
          <header class="topbar">
            <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:0">
              <button type="button" class="icon-btn mobile-menu-btn" id="btn-mob-menu" aria-label="Menu">${icon("menu", 20)}</button>
              <div class="search-wrap">
                <span class="search-icon">${icon("search", 16)}</span>
                <input id="global-search" class="search-input" value="${esc(ui.searchQuery)}" placeholder="Cari produk, program, investasi, atau informasi..."/>
                ${searchMatches.length > 0 ? `<div class="search-popover">${searchMatches.map((m) => `<button type="button" class="list-row" data-nav="marketplace"><strong style="font-size:12px">${esc(m.name)}</strong><strong class="tabular-nums" style="font-size:12px;color:#DC2626">${rp(m.price)}</strong></button>`).join("")}</div>` : ""}
              </div>
            </div>

            <div class="topbar-actions">
              <button type="button" class="icon-btn" id="btn-cart" aria-label="Keranjang">${icon("cart", 19)}${cartCount > 0 ? `<span class="badge-dot">${cartCount}</span>` : ""}</button>
              <div style="position:relative">
                <button type="button" class="profile-btn" id="btn-profile">
                  <img src="${img("/images/avatar-oza.jpg")}" alt="${esc(p.name)}" class="avatar-img kodrati-photo-vivid"/>
                  <div style="line-height:1.2"><div style="font-size:12.5px;font-weight:800;color:#0F172A">${esc(p.name)}</div><div style="font-size:11px;color:#64748B;font-weight:600">${esc(p.role)}</div></div>
                  ${icon("chevD", 15)}
                </button>
                ${ui.openDropdown === "profile" ? `
                  <div class="dropdown-panel">
                    <div style="font-size:11px;font-weight:800;color:#64748B;padding:4px 8px">GANTI PORTAL &amp; AKUN DEMO (4 PORTAL)</div>
                    ${PROFILES.map((pr) => `
                      <button type="button" data-switch-portal="${pr.id}" style="width:100%;text-align:left;padding:9px 10px;border-radius:10px;border:0;background:${state.portal === pr.id ? "#EFF6FF" : "transparent"};margin-top:3px">
                        <div style="font-size:12.5px;font-weight:800;color:${state.portal === pr.id ? "#1D4ED8" : "#0F172A"}">${esc(pr.name)}</div>
                        <div style="font-size:11px;color:#64748B">${esc(pr.roleFull)}</div>
                      </button>`).join("")}
                    <div style="border-top:1px solid #E2E8F0;margin-top:8px;padding-top:8px">
                      <button type="button" id="btn-reset-demo" class="btn btn-outline btn-sm" style="width:100%;color:#DC2626">Reset Data Demo ke Awal</button>
                    </div>
                  </div>` : ""}
              </div>
            </div>
          </header>

          <main class="page-content">${pageHtml}</main>
        </div>

        <nav class="mobile-bottom-nav" aria-label="Navigasi Mobile">
          ${[["beranda", "Beranda", "home"], ["simpanan", "Simpanan", "wallet"], ["marketplace", "UMKM", "store"], ["admin", "Admin", "building"], ["logistik", "Logistik", "truck"]].map(([k, l, ic]) =>
            `<button type="button" class="${state.route === k ? "active" : ""}" data-nav="${k}">${icon(ic, 18)}<span>${l}</span></button>`
          ).join("")}
        </nav>
      </div>`;

    bindEvents();
  }

  function bindEvents() {
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.onclick = () => {
        state.route = el.dataset.nav;
        if (state.route === "admin") state.portal = "admin";
        else if (state.route === "spi") state.portal = "spi";
        else if (state.route === "logistik") state.portal = "logistik";
        else state.portal = "anggota";
        ui.openDropdown = null;
        ui.searchQuery = "";
        save();
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    });

    const profBtn = document.getElementById("btn-profile");
    if (profBtn) profBtn.onclick = () => { ui.openDropdown = ui.openDropdown === "profile" ? null : "profile"; render(); };

    document.querySelectorAll("[data-switch-portal]").forEach((el) => {
      el.onclick = () => {
        const pr = PROFILES.find((x) => x.id === el.dataset.switchPortal);
        if (!pr) return;
        state.portal = pr.id;
        state.route = pr.route;
        ui.openDropdown = null;
        save();
        toast(`Beralih ke ${pr.role}`, pr.name);
        render();
      };
    });

    const resetBtn = document.getElementById("btn-reset-demo");
    if (resetBtn) resetBtn.onclick = () => {
      state = createInitialState();
      ui.openDropdown = null;
      save();
      toast("Data Demo Direset", "Seluruh saldo, transaksi, dan pesanan kembali ke kondisi awal.");
      render();
    };

    const gSearch = document.getElementById("global-search");
    if (gSearch) gSearch.oninput = (e) => { ui.searchQuery = e.target.value; render(); document.getElementById("global-search")?.focus(); };

    const cartBtn = document.getElementById("btn-cart");
    if (cartBtn) cartBtn.onclick = openCartDrawer;
    const cartBtn2 = document.getElementById("btn-open-cart-2");
    if (cartBtn2) cartBtn2.onclick = openCartDrawer;

    const helpBtn = document.getElementById("btn-help");
    if (helpBtn) helpBtn.onclick = () => toast("Pusat Bantuan KODRATI", "Hubungi Hotline Anggota: 021-8890-2026 atau layanan@kodrati.id");

    const mobMenu = document.getElementById("btn-mob-menu");
    if (mobMenu) mobMenu.onclick = () => {
      openModal(`<div class="drawer-backdrop" data-close-modal><div class="drawer-box" style="max-width:290px;background:#0A2240;color:#fff"><div class="sidebar-logo-box"><img src="${img("/images/logo-kodrati.png")}" alt="KODRATI"/></div><div style="padding:14px;display:flex;flex-direction:column;gap:4px">${PROFILES.map((pr) => `<button type="button" class="nav-item" data-mob-portal="${pr.id}">${esc(pr.role)} — ${esc(pr.firstName)}</button>`).join("")}</div></div></div>`, (root) => {
        root.querySelectorAll("[data-mob-portal]").forEach((b) => {
          b.onclick = () => {
            const pr = PROFILES.find((x) => x.id === b.dataset.mobPortal);
            state.portal = pr.id; state.route = pr.route; save(); closeModal(); render();
          };
        });
      });
    };

    // 3D e-KTA tilt + flip + QR modal
    const ekta = document.getElementById("ekta-card");
    if (ekta && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      ekta.onmousemove = (e) => {
        if (ui.ektaFlipped) return;
        const r = ekta.getBoundingClientRect();
        const rx = (((e.clientY - r.top) / r.height) - 0.5) * -10;
        const ry = (((e.clientX - r.left) / r.width) - 0.5) * 10;
        ekta.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
      };
      ekta.onmouseleave = () => { if (!ui.ektaFlipped) ekta.style.transform = ""; };
    }
    const f1 = document.getElementById("btn-flip-ekta");
    const f2 = document.getElementById("btn-flip-back");
    if (f1) f1.onclick = () => { ui.ektaFlipped = true; render(); };
    if (f2) f2.onclick = () => { ui.ektaFlipped = false; render(); };
    const q1 = document.getElementById("btn-qr-zoom");
    const q2 = document.getElementById("btn-qr-zoom-2");
    if (q1) q1.onclick = openQrModal;
    if (q2) q2.onclick = openQrModal;
    const copyNo = document.getElementById("btn-copy-no");
    if (copyNo) copyNo.onclick = () => {
      navigator.clipboard?.writeText(PROFILES[0].memberNo).catch(() => {});
      toast("Nomor Anggota Disalin", PROFILES[0].memberNo);
    };

    document.querySelectorAll("[data-qa]").forEach((b) => { b.onclick = () => openQuickActionDrawer(b.dataset.qa); });
    const openSav = document.getElementById("btn-open-sav");
    if (openSav) openSav.onclick = openNewSavingsModal;

    document.querySelectorAll("[data-receipt]").forEach((b) => {
      b.onclick = () => {
        const tx = state.transactions.find((t) => t.id === b.dataset.receipt);
        if (tx) openReceiptModal(tx);
      };
    });

    // Marketplace interactions
    document.querySelectorAll("[data-mcat]").forEach((b) => { b.onclick = () => { state.marketCat = b.dataset.mcat; render(); }; });
    const mp = document.getElementById("btn-mpromo");
    if (mp) mp.onclick = () => { state.marketPromo = !state.marketPromo; render(); };
    document.querySelectorAll("[data-add-cart]").forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.addCart;
        const ex = state.cart.find((c) => c.productId === id);
        if (ex) ex.qty += 1; else state.cart.push({ productId: id, qty: 1 });
        save();
        toast("Ditambahkan ke Keranjang", "Buka ikon Keranjang di kanan atas untuk Checkout.");
        render();
      };
    });

    // Poin Redeem, Koin Merah Putih Exchange, Crowdfunding, Program & Vote
    document.querySelectorAll("[data-kmp-qty]").forEach((b) => {
      b.onclick = () => {
        const qty = Number(b.dataset.kmpQty) || 0;
        const cost = qty * 100;
        if (qty < 1 || state.points < cost) return;
        state.points -= cost;
        state.koinMerahPutih = (state.koinMerahPutih || 0) + qty;
        const code = "KMP-" + Math.random().toString(36).slice(2, 8).toUpperCase();
        state.transactions.unshift({ id: "tx-" + Date.now(), ref: code, type: "POIN_REDEEM", dir: "DEBIT", amount: 0, pts: cost, channel: "Poin Sistem", title: `Tukar Poin ke ${qty} Koin Merah Putih`, date: nowLabel(), desc: `${num(cost)} Poin ditukar menjadi ${qty} Koin Merah Putih (KMP).` });
        addAudit("EXCHANGE_POINTS_TO_KMP", "MemberProfile", `${cost} Poin -> ${qty} Koin Merah Putih (${code})`);
        save();
        toast(`+${qty} Koin Merah Putih!`, `Saldo KMP Anda kini ${num(state.koinMerahPutih)} Koin.`);
        render();
      };
    });
    document.querySelectorAll("[data-redeem]").forEach((b) => {
      b.onclick = () => {
        const cost = Number(b.dataset.redeem);
        const kmpGain = Number(b.dataset.redeemKmp) || 0;
        if (state.points < cost) return;
        state.points -= cost;
        if (kmpGain > 0) state.koinMerahPutih = (state.koinMerahPutih || 0) + kmpGain;
        state.transactions.unshift({ id: "tx-" + Date.now(), ref: (kmpGain > 0 ? "KMP-" : "RWD-") + Date.now().toString().slice(-5), type: "POIN_REDEEM", dir: "DEBIT", amount: 0, pts: cost, channel: "Poin Sistem", title: "Tukar Reward: " + b.dataset.redeemTitle, date: nowLabel(), desc: "Penukaran Poin Investasi KODRATI" });
        save(); toast("Reward Berhasil Ditukar!", b.dataset.redeemTitle); render();
      };
    });
    document.querySelectorAll("[data-cf]").forEach((b) => {
      b.onclick = () => {
        const pr = state.projects.find((x) => x.id === b.dataset.cf);
        if (!pr) return;
        pr.collected += 250000; pr.supporters += 1; state.points += 50;
        state.transactions.unshift({ id: "tx-" + Date.now(), ref: "MP-" + Date.now().toString().slice(-5), type: "CROWDFUNDING", dir: "DEBIT", amount: 250000, pts: 50, channel: "VA Mandiri", title: "Partisipasi " + pr.title, date: nowLabel(), desc: "Modal Penyertaan PP No. 33/1998" });
        addAudit("CROWDFUNDING_PARTICIPATE", "CrowdfundingProject", `${pr.title} Rp 250.000`);
        save(); toast("Partisipasi Tercatat!", `${pr.title} (+Rp 250.000 & +50 Poin)`); render();
      };
    });
    document.querySelectorAll("[data-reg]").forEach((b) => {
      b.onclick = () => {
        const ev = state.programs.find((x) => x.id === b.dataset.reg);
        if (!ev) return;
        ev.ticket = "TKT-KDR-" + Math.random().toString(36).slice(2, 7).toUpperCase();
        ev.reg += 1; state.points += ev.pts;
        save(); toast("Pendaftaran Berhasil!", `Tiket ${ev.ticket} (+${ev.pts} Poin)`); render();
      };
    });
    document.querySelectorAll("[data-vote]").forEach((b) => {
      b.onclick = () => {
        const [id, choice] = b.dataset.vote.split(":");
        const pr = state.proposals.find((x) => x.id === id);
        if (!pr) return;
        pr.myVote = choice; pr.total += 1; if (choice === "SETUJU") pr.yes += 1;
        addAudit("GOVERNANCE_VOTE", "GovernanceProposal", `${pr.title} -> ${choice}`);
        save(); toast("Suara E-Governance Tercatat", `Pilihan: ${choice}`); render();
      };
    });

    // Admin Portal Tabs, Simulator & Strict Evidence Drawer
    document.querySelectorAll("[data-atab]").forEach((b) => { b.onclick = () => { state.adminTab = b.dataset.atab; save(); render(); }; });
    document.querySelectorAll("[data-stab]").forEach((b) => { b.onclick = () => { state.spiTab = b.dataset.stab; save(); render(); }; });
    document.querySelectorAll("[data-ltab]").forEach((b) => { b.onclick = () => { state.logTab = b.dataset.ltab; save(); render(); }; });

    const sHpp = document.getElementById("sim-hpp");
    const sLog = document.getElementById("sim-log");
    if (sHpp) sHpp.oninput = (e) => { state.simHppDelta = Number(e.target.value); render(); };
    if (sLog) sLog.oninput = (e) => { state.simLogDelta = Number(e.target.value); render(); };

    document.querySelectorAll("[data-adm-adv]").forEach((b) => {
      b.onclick = () => openAdminEvidenceDrawer(b.dataset.admAdv, b.dataset.admNext);
    });
    document.querySelectorAll("[data-log-next]").forEach((b) => {
      b.onclick = () => openLogisticsStepDrawer(b.dataset.logNext, b.dataset.logStep);
    });
    document.querySelectorAll("[data-waybill]").forEach((b) => {
      b.onclick = () => {
        const ord = state.orders.find((o) => o.id === b.dataset.waybill);
        if (ord) openWaybillModal(ord);
      };
    });
    document.querySelectorAll("[data-lb-order]").forEach((b) => {
      b.onclick = () => {
        const ord = state.orders.find((o) => o.id === b.dataset.lbOrder);
        const log = ord?.stageLogs.find((l) => l.id === b.dataset.lbLog);
        if (ord && log && log.photoUrl) {
          openPhotoLightbox(`${ord.orderNumber} — ${(log.type || log.stage).replaceAll("_", " ")}`, log.ref, log.photoUrl, log.actor, log.notes, log.date);
        }
      };
    });
    document.querySelectorAll("[data-lb-pod]").forEach((b) => {
      b.onclick = () => {
        const ord = state.orders.find((o) => o.id === b.dataset.lbPod);
        if (ord && ord.podPhotoUrl) {
          openPhotoLightbox(`Bukti POD — ${ord.waybillNumber}`, ord.podSignatureCode, ord.podPhotoUrl, ord.podReceiverName, ord.podNotes, "");
        }
      };
    });
  }

  render();
})();
