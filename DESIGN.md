# DESIGN.md — Kontrak Visual & Sistem Desain KODRATI (Anti-AI-Slop & Photo-Rich)

## 1. Otoritas Visual (Single Authoritative Mockup Contract)
Seluruh permukaan Portal Anggota, Admin/8 Direktorat, Pengawas/SPI, dan Mitra Logistik mengikat **satu tata letak terbaik yang paripurna** (tanpa layout switcher gimmick) dalam **Operate Mode** berkelas Fintech Super-App:
- **Logo Resmi KODRATI**: Menggunakan aset raster resmi resolusi tinggi (`public/images/logo-kodrati.png` & `public/images/logo-kodrati-mark.png`) — huruf **R** merah-putih berikon **Kepala Harimau Putih** + piksel digital merah + tipografi **KODRATI / KOPERASI DIGITAL / RAKYAT INDONESIA** (nol SVG buatan AI).
- **Identitas Warna Terpercaya**: Sidebar **Deep Cooperative Navy** (`#0A2240` → `#0E2F59`), kanvas terang bersih (`#EEF3F9`), kartu putih tajam (`#FFFFFF`), border tipis presisi `1px solid #E2E8F0`, aksen **Emas Koperasi** (`#D4A017`/`#F59E0B`), **Crimson Indonesia** (`#DC2626`), **Emerald** (`#0D6E4E`/`#0F766E`), **Amber** (`#EA580C`), dan **Royal Blue** (`#2563EB`).
- **Disiplin Anti-AI-Slop**: Nol layout switcher bar, nol neon glow/ambient orbs, nol tirai putih tebal yang mematikan foto, nol card-in-card nesting berlebihan, nol emoji sebagai ikon UI, nol hardcoded hex di TSX (seluruh warna merujuk token CSS di `src/app/globals.css`).

## 2. Tata Letak Beranda & Seamless Photo-Blend
- **Sidebar Kiri (`w-[244px]`)**: Blok header putih bersih (`rounded-br-[24px]`) menampilkan Logo Resmi KODRATI, 9 menu navigasi dengan active pill biru (`layoutId="sidebar-active-pill"`), kartu Pusat Bantuan, dan banner fotografi komunitas full-bleed di dasar sidebar. Portal Switcher 4 peran ditempatkan rapi di dropdown Profil kanan atas Topbar.
- **Hero Nusantara + 4 Overlapping KPI Cards**: Foto `/images/hero-nusantara.jpg` cerah dan hidup dengan targeted directional scrim, Kartu e-KTA 3D (micro-tilt halus ±6° + 180° flip) di kiri, sapaan `Halo, Oza!` + 4 Quick Action tiles di kanan, serta 4 kartu KPI (`Simpanan Pokok`, `Simpanan Wajib`, `Total Tabungan`, `Poin Investasi`) yang menumpang elegan (`-mt-10`) di tepi bawah Hero.
- **3 Pilar Ekosistem Berfoto Penuh**: `Marketplace UMKM` (`.scrim-marketplace` hijau emerald ke transparan), `Crowdfunding Investasi` (`.scrim-crowdfunding` krem hangat ke transparan), `Program & Kegiatan` (`.scrim-program` biru muda ke transparan).
- **3 Panel Operasional**: `Tabungan Saya`, `Poin Investasi` (3D Gold Sprout Coin + Mini 3D Bars + 3D Silver Shield Tier Widget), dan `Transaksi Terakhir`.
- **Strip Program & Promo Terbaru**: 3 kartu berfoto penuh dengan seamless light-blend scrim (`.scrim-promo-light`).

## 3. 3D Interactive Charts (`src/components/charts3d/`)
Seluruh grafik analitik (`ExtrudedBar3DChart`, `ExtrudedDonut3DChart`, `VolumetricArea3DChart`, `Waterfall3DChart`, `RiskRadar3DChart`, `VolumetricProgress3D`, `RadialGauge3D`) tampil bersih, ber-kontras tinggi WCAG 2.2 AA, tanpa glow berlebihan, dengan tooltip frosted glass berformat `tabular-nums` dan dukungan penuh `prefers-reduced-motion: reduce`.
