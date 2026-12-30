# PRODUCT.md — Koperasi Pemasaran Multi Pihak KODRATI (Konsep Berjenjang 3 Tingkat)

**Acuan Resmi**: *Konsep Koperasi, Unit Usaha, dan Aplikasi KODRATI (Bahan Rapat Pendiri, Desember 2026 — 49 Slide)*

## 1. Identitas & Transformasi Strategis
- **Nama Badan Hukum (Rencana Pengesahan)**: *Koperasi Pemasaran Multi Pihak Digital Rakyat Indonesia Kodrati* (**KODRATI**)
- **Bentuk & Jenis**: Koperasi Primer • Jenis **Pemasaran** • Model **Multi Pihak (5 Kelompok Pihak)** • Berjenjang Wilayah **Kota → Provinsi → Nasional**
- **Alamat Kedudukan**: Jl. Sultan Agung No. 9, RT.1/RW.1, Guntur, Kecamatan Setiabudi, Kota Jakarta Selatan, DKI Jakarta 12980
- **Transformasi Inti (Meninggalkan Pola Bank / KSP)**:
  1. Aksi cepat khas koperasi: `Belanja di toko`, `Pesan jasa`, `Titip produk`, dan `Iuran saya` (menggantikan pola bank `Setor, Tarik, Transfer`).
  2. Modal anggota terfokus pada **Simpanan Pokok** (Rp 25.000 sekali bayar) dan **Simpanan Wajib** (Rp 10.000/bulan = Rp 120.000/tahun → total milik anggota Rp 145.000) + usulan administrasi & kartu Rp 15.000 (*Perlu diputuskan*). Pos tabungan ala bank & istilah `"deposito"` dihapus; syarat jaminan tier menggunakan istilah **`Penempatan jaminan`**.
  3. **Toko Koperasi 3 Tingkat** (`Toko Kota` → `Toko Provinsi` → `Toko Nasional`) yang mendahulukan produk UMKM anggota dengan alur kurasi bertahap (produk belum lolos dikembalikan dengan **catatan perbaikan**, bukan ditolak begitu saja).
  4. **Jasa Milik Anggota** (`Travel`, `Umroh khusus mitra PPIU berizin`, `EO`, `Bimbel`, `Jasa Lainnya`) dengan verifikasi izin oleh Pengelola Kota sebelum tayang dan bagi hasil komisi masuk SHU.
  5. **4 Tier Anggota** (`Tier 1 Classic`, `Tier 2 Silver`, `Tier 3 Gold`, `Tier 4 Platinum`) dengan 4 warna kartu e-KTA resmi dan **QR Code token acak non-PII**. Pembiayaan **tidak disetujui di aplikasi KODRATI**, melainkan **dilayani mitra atau KSP berizin** dengan status `"Menunggu keputusan rapat"`.

## 2. Kepatuhan Hukum & Guardrail Non-Negotiable
1. **Bukan Bank & Bukan KSP (UU 25/1992, Permenkop UKM No. 8/2021 & No. 8/2023)**:
   - Tidak ada persetujuan pinjaman internal, bunga simpanan, tabungan bebas tarik ala bank, atau label `"Deposito"`.
   - Plafon pembiayaan tier (`Rp 10 jt / Rp 25 jt / Rp 50 jt / Rp 100 jt`) adalah **batas atas, bukan hak otomatis**; penilaian kelayakan tetap di mitra/KSP berizin. Peringatan risiko cakupan jaminan Gold (`Rp 1 jt / Rp 50 jt = 2%`) dan Platinum (`Rp 5 jt / Rp 100 jt = 5%`) ditampilkan eksplisit.
   - Catatan evaluasi jenis koperasi (Slide 6): *"Bila toko lebih banyak melayani belanja anggota daripada memasarkan produknya, jenis koperasi perlu ditinjau ulang."*
2. **Pemisahan Garis Komando & Non-Afiliasi Politik**:
   - Keanggotaan bersifat sukarela tanpa syarat afiliasi politik.
   - **Garis Komando Koperasi** (Nasional / Provinsi / Kota) mengendalikan instruksi, rekening, aset, dan laporan.
   - **Garis Mitra Pembina** (DPP / DPD / DPC) bersifat pembinaan, kemitraan, sosialisasi, dan pendataan UMKM saja — **nol hak mutasi rekening, aset, atau persetujuan operasional**.
3. **Tunggakan 6 Bulan & Perlindungan Simpanan (Tanpa Kata "Hangus")**:
   - Tunggakan 6 bulan berturut-turut tanpa bukti *force majeure* tertulis menggugurkan: SHU tahun berjalan, hak suara Rapat Anggota, akses tier/promo/diskon, dan biaya administrasi Rp 15.000.
   - Simpanan Pokok & Simpanan Wajib yang telah disetor **tetap milik anggota dan dikembalikan sesuai ART** setelah kewajiban diselesaikan. Draf AD/ART disertai catatan: *"Ini draf bahan pembahasan. Redaksi akhir ditentukan bersama Notaris."*
4. **Kepatuhan Jasa Anggota & Umroh PPIU**:
   - Koperasi hanya memasarkan dan mencatat; anggota tetap penyelenggara dan bertanggung jawab penuh atas jasanya.
   - Paket Umroh wajib `isPpiuVerified = true`, tampil dengan badge `Khusus mitra PPIU` dan CTA `Minta info`.
5. **Integritas SHU & UU PDP No. 27/2022**:
   - SHU dihitung per tahun buku dan ditetapkan oleh RAT (`"Angka contoh, porsi ditetapkan RAT"`).
   - QR e-KTA hanya menyimpan `qrOpaqueToken` acak tanpa PII; data dibuka lewat server (`/api/kta/verify`) berdasarkan RBAC petugas.

## 3. Arsitektur 6 Peran Demo & Halaman Utama
- **Portal Anggota**: Beranda (`/`), Toko Koperasi 3 Tingkat (`/marketplace`), Jasa Anggota (`/jasa`), Iuran & Simulasi Tunggakan (`/simpanan`), Perkiraan SHU (`/shu`), Kartu Anggota e-KTA 4 Tier (`/kartu`), Crowdfunding Modal Penyertaan (`/crowdfunding`), Program & RAT (`/program`), Transaksi (`/transaksi`), Profil & UU PDP (`/profil`).
- **Portal Pengelola Wilayah 3 Tingkat (`/admin`)**: Mode `Pengelola Kota` (kurasi awal + catatan perbaikan, verifikasi izin jasa, review force majeure), `Pengelola Provinsi` (promosi Kota → Provinsi, distribusi antar-kota), `Pengelola Nasional` (promosi Provinsi → Nasional, 8 Direktorat, 5 Tahap Kontrol Perdagangan, 3 Instrumen Modal, Simulator Margin, dan **Lembar 4 Keputusan Rapat Pendiri** persisten).
- **Portal Pengawas & SPI (`/spi`)**: Immutable Audit Trail, Matriks 6 Risiko, Register COI, Temuan Audit & CAPA.
- **Portal Mitra Logistik (`/logistik`)**: Surat Jalan Digital & 4 tahap pengiriman wajib foto bukti & POD.
