# PRODUCT.md — Koperasi Digital Rakyat Indonesia (KODRATI)

## 1. Identitas Lembaga
- **Nama Konsep**: Koperasi Pemasaran Digital Rakyat Indonesia Kodrati (**KODRATI**)
- **Nama Badan Hukum (Rencana Pengesahan)**: *Koperasi Pemasaran Multi Pihak Digital Rakyat Indonesia Kodrati* (sesuai Permenkop UKM No. 8 Tahun 2021 Pasal 6)
- **Bentuk & Pola**: Koperasi Primer • Jenis **Pemasaran** • Model **Multi Pihak** • Pola **Konvensional**
- **Wilayah Kerja**: Nasional / Lintas Provinsi dengan struktur **Kantor Pusat + Unit Koperasi Daerah**
- **Alamat Kedudukan**: Jl. Sultan Agung No. 9, RT.1/RW.1, Guntur, Kecamatan Setiabudi, Kota Jakarta Selatan, DKI Jakarta 12980
- **Tagline**:
  - *"Dari Anggota, Oleh Anggota, Untuk Indonesia Sejahtera"*
  - *"Bersama Anggota Membangun Ekonomi Rakyat Digital dan Berkelanjutan"*
  - *"Bersinergi • Transparan • Profesional • Berdaya"*
- **Nilai Inti**: Profesional, Integritas, Inovasi, Kebersamaan.

## 2. Kepatuhan Hukum & Batasan Regulasi (Non-Negotiable)
1. **Permenkop UKM No. 8/2021 & No. 8/2023 (Pengecualian USP)**:
   - Koperasi Multi Pihak mengecualikan Unit Simpan Pinjam (USP). KODRATI tidak beroperasi sebagai bank atau simpan-pinjam publik tanpa izin terpisah.
   - `Simpanan Pokok` dan `Simpanan Wajib` dicatat sebagai Modal Sendiri anggota sesuai AD/ART (berhak atas SHU).
   - `Tabungan Saya` (`Tabungan Anggota`, `Tabungan Pendidikan`, `Tabungan Hari Raya`, `Tabungan Kesehatan`, dan pos kustom) adalah **Pos Simpanan Sukarela / Alokasi Dana Terencana Khusus Anggota**, bukan penghimpunan dana masyarakat umum.
2. **UU Perkoperasian & PP No. 33/1998 (Pemisahan 3 Instrumen Modal)**:
   - Pembukuan dan pelaporan memisahkan secara tegas:
     1. **Modal Sendiri** (Simpanan Pokok, Simpanan Wajib, Hibah, Dana Cadangan)
     2. **Pinjaman Mitra** (pembiayaan dari mitra lembaga/bank dengan tenor & jadwal jatuh tempo)
     3. **Modal Penyertaan** (partisipasi pendanaan proyek produktif berbasis perjanjian, studi kelayakan, profil risiko, dan bagi hasil berbasis kinerja nyata — bukan imbal hasil tetap).
3. **Kepatuhan Sistem Pembayaran & PMSE (Permendag No. 19/2026)**:
   - KODRATI bukan Penyelenggara Jasa Pembayaran (PJP). Seluruh arus dana (`Setor`, `Tarik`, `Bayar`, `Transfer`) diproses melalui Bank / Payment Gateway berizin (Virtual Account, QRIS, Transfer Bank Terverifikasi) dan dicatat melalui buku besar double-entry dengan `idempotencyKey`.
4. **UU No. 27/2022 tentang Pelindungan Data Pribadi (UU PDP)**:
   - Persetujuan privasi eksplisit (`pdpConsentAt`), perlindungan data sensitif (NIK/NPWP/rekening), kontrol akses berbasis peran (RBAC), audit trail append-only/immutable, serta hak akses, koreksi, unduh data, dan kanal pengaduan privasi.

## 3. Model Keanggotaan Multi Pihak (5 Kelompok Pihak)
Keanggotaan bersifat sukarela dan bebas dari kewajiban afiliasi politik:
- **Kelompok A — Produsen**: Petani, pekebun, peternak, nelayan, pengrajin.
- **Kelompok B — Pemasok & Pedagang**: Pedagang, pemasok, pemilik usaha, agen.
- **Kelompok C — Distributor & Jasa**: Pelaku distribusi, logistik, transportasi, pergudangan.
- **Kelompok D — Pengolah & UMKM**: Pengolah hasil, pengemasan, pengembangan produk turunan.
- **Kelompok E — Pengembangan Usaha**: Individu aktif dalam proyek dan kemitraan produktif.

## 4. Struktur Organisasi & Tata Kelola (Pusat + Unit Daerah)
- **Rapat Anggota Berjenjang**: Rapat Kelompok Pihak (mandat & utusan) → Rapat Anggota Paripurna / RAT (AD/ART, SHU, pertanggungjawaban).
- **Pembina / Penasihat**: Muhammad Nazaruddin *(akses baca strategis, non-operasional)*.
- **Pengawas (Independen)**: S. Suparmaji, Tri Firdaus Akbarsyah, Arsan Latif.
- **Satuan Pengawas Internal (SPI)**: Melapor langsung ke Pengawas (bukan ke Ketua/Direktur), memiliki akses penuh read-only atas audit trail, rekonsiliasi kas, aging piutang, deklarasi konflik kepentingan, dan log persetujuan.
- **Pengurus Eksekutif Inti**:
  - Ketua: Engeline Kawilarang
  - Wakil Ketua: Soegondo Makmur, Yunda Lestari
  - Sekretaris: Boni Agustino, Sonny Listhon
  - Bendahara: Sarju Widigdo
- **8 Direktorat Operasional**:
  1. Keanggotaan, SDM & Layanan — Rita Nopita
  2. Kerjasama, Risiko & Legal — Indra Patra
  3. Keuangan & Operasi — Jermia Eka Leksana
  4. Usaha / Pusat Laba — Julisa Syari Natanegara
  5. Teknologi & Produk — Edwan Iskandar
  6. Marketing — Teuku Mirza Muharsyah
  7. Investasi & Pengembangan Usaha — Muhamad Aditya
  8. Pendidikan — Achmad Rivai

## 5. Arsitektur 4 Portal & Alur Inti
1. **Portal Anggota** (9 menu: Beranda, Simpanan, Tabungan, Poin Investasi, Marketplace UMKM, Crowdfunding, Program & Kegiatan, Transaksi, Profil & Pengaturan) + Global Search, Notifikasi, Keranjang Belanja, Pesan, e-KTA QR, dan Quick Actions (`Setor`, `Tarik`, `Bayar`, `Transfer`).
2. **Portal Admin, Pengurus & 8 Direktorat**: 5 KPI Pemantauan (Anggota Aktif, Transaksi & Margin — terpisah antara Margin Perdagangan vs Komisi Pemasaran, Kualitas Layanan, Likuiditas & Aging Piutang, Kepatuhan), Alur 5 Tahap Kontrol Transaksi Perdagangan (PO → Penerimaan & QC → Pengiriman → Penagihan/Invoicing → Rekonsiliasi & Pembayaran Pemasok dengan Segregation of Duties), Manajemen 3 Instrumen Modal, Simulator Margin & SHU, serta Manajemen Unit Daerah.
3. **Portal Pengawas & SPI**: Immutable Audit Trail, Matriks 6 Risiko & Pengendalian Internal, Register Deklarasi Konflik Kepentingan, Manajemen Temuan Audit & CAPA, Laporan Pengawasan RAT.
4. **Portal Mitra Logistik & Distributor (Kelompok C)**: Daftar tugas pengiriman aktif, Surat Jalan Digital, pembaruan status pengiriman 4 tahap, dan unggah Proof of Delivery (POD) digital yang memicu tahap Invoicing secara otomatis.

## 6. Target Pengguna & Mode Permukaan
- **Mode Utama**: **Operate Mode** di seluruh 4 portal terautentikasi — mengutamakan kejelasan nominal, keterbacaan tabel/kartu, konsistensi komponen, keamanan transaksi, dan efisiensi penyelesaian tugas di Desktop (1440px), Tablet (1024px), dan Mobile (390px).
