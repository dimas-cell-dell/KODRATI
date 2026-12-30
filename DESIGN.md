# DESIGN.md — Kontrak Visual & Sistem Desain KODRATI (Konsep Berjenjang 3 Tingkat)

## 1. Otoritas Visual & Disiplin Anti-AI-Slop
Seluruh permukaan Portal Anggota, Pengelola Wilayah 3 Tingkat & 8 Direktorat, Pengawas/SPI, dan Mitra Logistik menggunakan **Operate Mode** berkelas Fintech Super-App:
- **Logo Resmi KODRATI**: Aset raster resolusi tinggi (`public/images/logo-kodrati.png` & `public/images/logo-kodrati-mark.png`).
- **Identitas Warna Terpercaya**: Sidebar **Deep Cooperative Navy** (`#0A2240` → `#0E2F59`), kanvas terang bersih (`#EEF3F9`), kartu putih tajam (`#FFFFFF`), border `1px solid #E2E8F0`, aksen **Emas Koperasi** (`#D4A017`/`#F59E0B`), **Crimson Indonesia** (`#DC2626`), **Emerald** (`#0D6E4E`/`#0F766E`), **Amber** (`#EA580C`), dan **Royal Blue** (`#2563EB`).
- **Disiplin Token CSS**: Nol hardcoded hex di TSX — seluruh warna dan permukaan kartu e-KTA 4 tier didefinisikan di `src/app/globals.css`.

## 2. Navigasi Koperasi & Mobile Bottom Bar
- **Sidebar Desktop (`w-[244px]`)**: 10 menu koperasi non-bank (`Beranda`, `Toko Koperasi`, `Jasa Anggota`, `Iuran & Simpanan`, `Perkiraan SHU`, `Kartu Anggota (KTA)`, `Crowdfunding Proyek`, `Program & RAT`, `Transaksi`, `Profil & Tata Kelola`) dengan active pill (`layoutId="sidebar-active-pill"`), Pusat Bantuan, dan banner komunitas full-bleed.
- **Bottom Navigation Mobile (`≤ 768px`)**: 5 tab cepat ergonomis (`Beranda` | `Toko` | `Jasa` | `SHU` | `Kartu`).
- **Topbar Profile Dropdown**: 6 profil demo siap uji untuk presentasi Rapat Pendiri (`Anggota Jakarta Selatan`, `Pengelola Kota`, `Pengelola Provinsi`, `Pengelola Nasional`, `Pengawas & SPI`, `Mitra Logistik`).

## 3. Desain Kartu Anggota Digital (e-KTA 4 Tier + Non-PII QR)
Seluruh permukaan 4 tier berada di `src/app/globals.css` dengan micro-tilt 3D halus ±5° dan flip 180° (penuh dukungan `prefers-reduced-motion: reduce`):
- **Tier 1 Classic** (`.kta-card-classic`): Putih bersih dengan bingkai merah Crimson (`#DC2626`), teks navy gelap.
- **Tier 2 Silver** (`.kta-card-silver`): Perak metallic, teks navy gelap.
- **Tier 3 Gold** (`.kta-card-gold`): Emas hangat metallic, teks navy gelap.
- **Tier 4 Platinum** (`.kta-card-platinum`): Hitam obsidian dengan aksen & tipografi emas.
- **Sisi Depan**: Wajib menuliskan nama tier secara eksplisit (`Tier 1 Classic` s/d `Tier 4 Platinum`), Logo KODRATI, Nama Anggota, NIA, Cabang Wilayah, Status, dan Masa Berlaku.
- **Sisi Belakang** (`.kta-card-back`): Latar merah KODRATI, QR Code berisi **token acak non-PII (`qrOpaqueToken`)**, teks `"Pindai di toko — Layanan anggota KODRATI"`, dan kotak **`Ruang logo mitra e-money kelak`**.

## 4. Beranda, Toko 3 Tingkat, Jasa, SHU & 3D Interactive Charts
- **Beranda**: Hero Nusantara + e-KTA 3D + 2 metrik utama (`Simpanan Saya` & `Perkiraan SHU`) + 4 Quick Actions Koperasi (`Belanja di toko`, `Pesan jasa`, `Titip produk`, `Iuran saya`) + 4 overlapping KPI cards + 3 Pilar Ekosistem berfoto penuh + 3 panel bawah (`Pesanan Saya`, `Agenda Koperasi`, `Transaksi Terakhir`).
- **3D Interactive Charts (`src/components/charts3d/`)**: `ExtrudedBar3DChart` (6 porsi pembagian SHU & 3 instrumen modal), `Waterfall3DChart` (Jasa Usaha + Jasa Modal = Perkiraan SHU & sensitivitas margin), `ExtrudedDonut3DChart`, `VolumetricArea3DChart`, `RiskRadar3DChart`, dan `VolumetricProgress3D`.
