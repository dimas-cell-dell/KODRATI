"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Store,
  Search,
  CheckCircle2,
  Package,
  Plus,
  Star,
  Truck,
  Loader2,
  MapPin,
  ArrowRight,
  ShoppingCart,
  AlertCircle,
  RefreshCw,
  Info,
} from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/format";
import { getEffectiveRetailPrice, ORDER_STAGES, STORE_EVALUATION_NOTE } from "@/lib/domain";
import { useToast } from "./ToastProvider";

interface ProductCardItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  description: string;
  unit: string;
  retailPrice: number;
  wholesalePrice: number;
  minWholesaleQty: number;
  stock: number;
  storeTier: string;
  curationStatus: string;
  curationFeedback: string | null;
  cooperationScheme: string;
  isMemberProduct: boolean;
  originCityLabel: string;
  producerId: string;
  producerName: string;
  producerGroupCode: string;
  regionalUnitName: string;
  imageUrl: string;
  discountPercent: number;
  rating: number;
  soldCount: number;
}

interface MarketplaceClientProps {
  currentUserId: string;
  initialSearch?: string;
  initialTab?: "belanja" | "titip" | "pesanan";
  initialTier?: "KOTA" | "PROVINSI" | "NASIONAL";
  cartSummary: { count: number; subtotal: number };
  products: ProductCardItem[];
  myOrders: {
    id: string;
    orderNumber: string;
    storeTier: string;
    cooperationScheme: string;
    totalAmount: number;
    currentStage: string;
    shipmentStatus: string;
    waybillNumber: string | null;
    createdAt: string;
    itemSummary: string;
  }[];
}

const STORE_TIERS = [
  {
    key: "KOTA" as const,
    label: "Toko Kota",
    short: "Kota",
    description: "Produk UMKM anggota di kota Anda — kurasi awal & ambil di tempat",
  },
  {
    key: "PROVINSI" as const,
    label: "Toko Provinsi",
    short: "Provinsi",
    description: "Pilihan terbaik dari tiap kota — gudang & distribusi antar-kota",
  },
  {
    key: "NASIONAL" as const,
    label: "Toko Nasional",
    short: "Nasional",
    description: "Produk unggulan dari seluruh provinsi — katalog digital & pembeli besar",
  },
];

const CATEGORIES = [
  { key: "ALL", label: "Semua" },
  { key: "OLAHAN_UMKM", label: "Olahan UMKM" },
  { key: "KOPI_NUSANTARA", label: "Kopi Nusantara" },
  { key: "HASIL_PERTANIAN", label: "Hasil Pertanian" },
  { key: "KERAJINAN", label: "Kerajinan" },
  { key: "BAHAN_BAKU_B2B", label: "Bahan Baku B2B" },
];

export function MarketplaceClient({
  currentUserId,
  initialSearch = "",
  initialTab = "belanja",
  initialTier = "KOTA",
  cartSummary,
  products,
  myOrders,
}: MarketplaceClientProps) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [tab, setTab] = useState<"belanja" | "titip" | "pesanan">(initialTab);
  const [storeTier, setStoreTier] = useState<"KOTA" | "PROVINSI" | "NASIONAL">(initialTier);
  const [category, setCategory] = useState("ALL");
  const [search, setSearch] = useState(initialSearch);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [quickOrdering, setQuickOrdering] = useState(false);

  // Titip Produk UMKM form
  const [resubmitId, setResubmitId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("OLAHAN_UMKM");
  const [newUnit, setNewUnit] = useState("Pouch 200g");
  const [newRetail, setNewRetail] = useState("25000");
  const [newStock, setNewStock] = useState("40");
  const [newScheme, setNewScheme] = useState<"TITIP_JUAL" | "BELI_PUTUS">("TITIP_JUAL");
  const [newDesc, setNewDesc] = useState("");
  const [submittingProduct, setSubmittingProduct] = useState(false);

  const activeTierMeta = STORE_TIERS.find((t) => t.key === storeTier) ?? STORE_TIERS[0];

  const tierCounts = useMemo(() => {
    const published = products.filter((p) =>
      ["LOLOS_KOTA", "TAMPIL_PROVINSI", "TAMPIL_NASIONAL"].includes(p.curationStatus)
    );
    return {
      KOTA: published.filter((p) => p.storeTier === "KOTA").length,
      PROVINSI: published.filter((p) => p.storeTier === "PROVINSI").length,
      NASIONAL: published.filter((p) => p.storeTier === "NASIONAL").length,
    };
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (!["LOLOS_KOTA", "TAMPIL_PROVINSI", "TAMPIL_NASIONAL"].includes(p.curationStatus)) {
        return false;
      }
      if (p.storeTier !== storeTier) return false;
      if (category !== "ALL" && p.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.description.toLowerCase().includes(q) &&
          !p.originCityLabel.toLowerCase().includes(q) &&
          !p.producerName.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [products, storeTier, category, search]);

  const myProducts = products.filter((p) => p.producerId === currentUserId);

  async function handleAddToCart(product: ProductCardItem) {
    setAddingId(product.id);
    try {
      const res = await fetch("/api/marketplace/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1, mode: "increment" }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Gagal menambah keranjang", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title: `${product.name} ditambahkan`,
        description: "Klik Pesan pada ringkasan keranjang di bawah untuk menyelesaikan pesanan.",
      });
      router.refresh();
    } finally {
      setAddingId(null);
    }
  }

  async function handleQuickCheckout() {
    if (quickOrdering || cartSummary.count === 0) return;
    setQuickOrdering(true);
    try {
      const res = await fetch("/api/marketplace/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: `quick-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          shippingAddress:
            storeTier === "KOTA"
              ? "Ambil di Toko Kota Jakarta Selatan — Jl. Tebet Raya No. 44"
              : "Jl. Tebet Raya No. 44, Jakarta Selatan, DKI Jakarta",
          paymentMethod: "QRIS",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Pesanan Gagal", description: data.error });
        return;
      }
      const nextShu = data.newShuEstimate?.totalEstimatedSHU;
      pushToast({
        type: "success",
        title: `Pesanan ${data.order.orderNumber} Berhasil!`,
        description: nextShu
          ? `Transaksi tercatat pada Jasa Usaha. Perkiraan SHU Anda kini naik menjadi ${formatRupiah(nextShu)}.`
          : "Pesanan tercatat dan siap diproses Pengelola Wilayah.",
      });
      setTab("pesanan");
      router.refresh();
    } finally {
      setQuickOrdering(false);
    }
  }

  function startResubmit(p: ProductCardItem) {
    setResubmitId(p.id);
    setNewName(p.name);
    setNewCategory(p.category);
    setNewUnit(p.unit);
    setNewRetail(String(p.retailPrice));
    setNewStock(String(p.stock));
    setNewScheme((p.cooperationScheme === "BELI_PUTUS" ? "BELI_PUTUS" : "TITIP_JUAL"));
    setNewDesc(p.description);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmitProduct(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingProduct(true);
    try {
      const res = await fetch("/api/marketplace/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(resubmitId ? { resubmitProductId: resubmitId } : {}),
          name: newName,
          category: newCategory,
          unit: newUnit,
          retailPrice: Number(newRetail),
          stock: Number(newStock),
          cooperationScheme: newScheme,
          description: newDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Pengajuan Produk Gagal", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title: resubmitId ? "Produk Diajukan Ulang untuk Kurasi" : "Produk Dikirim untuk Kurasi Toko Kota",
        description: `SKU ${data.product.sku} menunggu pemeriksaan Pengelola Kota. Jika belum lolos, akan dikembalikan dengan catatan perbaikan.`,
      });
      setResubmitId(null);
      setNewName("");
      setNewDesc("");
      router.refresh();
    } finally {
      setSubmittingProduct(false);
    }
  }

  const getCurationBadge = (status: string) => {
    switch (status) {
      case "TAMPIL_NASIONAL":
        return { label: "Tampil Nasional", cls: "bg-kodrati-navy text-white" };
      case "TAMPIL_PROVINSI":
        return { label: "Tampil Provinsi", cls: "bg-blue-100 text-kodrati-navy" };
      case "LOLOS_KOTA":
        return { label: "Lolos Toko Kota", cls: "bg-emerald-100 text-emerald-800" };
      case "PERLU_PERBAIKAN":
        return { label: "Perlu Perbaikan", cls: "bg-rose-100 text-kodrati-crimson" };
      default:
        return { label: "Menunggu Kurasi Kota", cls: "bg-amber-100 text-amber-900" };
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header + 3 Main Tabs */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Toko Koperasi Berjenjang (3 Tingkat)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Mendahulukan produk UMKM milik anggota dari Toko Kota menuju Toko Provinsi hingga Toko Nasional.
          </p>
        </div>

        <div className="grid w-full grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-white p-1 sm:inline-flex sm:w-auto">
          {[
            { id: "belanja" as const, label: "Belanja Toko", icon: Store },
            { id: "titip" as const, label: "Titip Produk UMKM", icon: Package },
            { id: "pesanan" as const, label: `Pesanan (${myOrders.length})`, icon: Truck },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-[11px] font-bold transition sm:px-3.5 sm:text-xs ${
                  tab === t.id
                    ? "bg-kodrati-navy text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === "belanja" && (
        <>
          {/* Prominent 3-Level Store Tier Segmented Switcher */}
          <div className="kodrati-card space-y-4 p-4 sm:p-5">
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-1.5">
              {STORE_TIERS.map((tier) => {
                const active = storeTier === tier.key;
                const count = tierCounts[tier.key];
                return (
                  <button
                    key={tier.key}
                    type="button"
                    onClick={() => setStoreTier(tier.key)}
                    className={`flex flex-col items-center justify-center rounded-xl px-2 py-2.5 text-center transition sm:flex-row sm:gap-2 ${
                      active
                        ? "bg-kodrati-navy text-white shadow-sm"
                        : "text-slate-700 hover:bg-white/70"
                    }`}
                  >
                    <span className="text-xs font-extrabold sm:text-sm">{tier.short}</span>
                    <span
                      className={`tabular-nums rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        active ? "bg-white/20 text-white" : "bg-white text-slate-600"
                      }`}
                    >
                      {count} produk
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-2.5 text-xs">
              <p className="font-semibold text-kodrati-navy">
                <strong>{activeTierMeta.label}:</strong> {activeTierMeta.description}
              </p>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                Prioritas Produk Anggota
              </span>
            </div>

            {/* Search + Category Pills */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Cari produk di ${activeTierMeta.label}...`}
                  className="h-10 w-full rounded-xl border border-slate-200 pr-3 pl-10 text-sm focus:border-kodrati-blue focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setCategory(c.key)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      category === c.key
                        ? "bg-kodrati-crimson text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {filtered.length === 0 ? (
            <div className="kodrati-card p-10 text-center">
              <p className="text-sm font-bold text-slate-900">
                Belum ada produk pada filter {activeTierMeta.label}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory("ALL");
                  setSearch("");
                }}
                className="mt-3 rounded-xl bg-kodrati-navy px-4 py-2 text-xs font-bold text-white"
              >
                Tampilkan Semua di {activeTierMeta.short}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <article
                  key={p.id}
                  className="kodrati-card kodrati-card-interactive group flex h-full flex-col overflow-hidden"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="kodrati-photo-vivid h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-kodrati-navy/92 px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
                        Toko {p.storeTier}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold shadow-sm ${
                          p.cooperationScheme === "TITIP_JUAL"
                            ? "bg-emerald-700/95 text-white"
                            : "bg-amber-600/95 text-white"
                        }`}
                      >
                        {p.cooperationScheme === "TITIP_JUAL" ? "Titip Jual" : "Beli Putus"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                          Anggota {p.producerGroupCode}, {p.originCityLabel}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-amber-600">
                          <Star className="h-3 w-3 fill-amber-500" aria-hidden="true" />
                          {p.rating} ({p.soldCount})
                        </span>
                      </div>

                      <h2 className="mt-1.5 text-sm font-extrabold leading-snug text-slate-900">
                        {p.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {p.description}
                      </p>

                      <div className="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-slate-500">Harga ({p.unit})</span>
                          <span className="tabular-nums text-base font-extrabold text-kodrati-crimson">
                            {formatRupiah(getEffectiveRetailPrice(p.retailPrice, p.discountPercent))}
                          </span>
                        </div>
                        <div className="mt-1 flex items-baseline justify-between border-t border-slate-200/70 pt-1 text-[11px]">
                          <span className="text-slate-600">Grosir (≥{p.minWholesaleQty})</span>
                          <span className="tabular-nums font-bold text-kodrati-navy">
                            {formatRupiah(p.wholesalePrice)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div className="min-w-0 text-[11px]">
                        <p className="truncate font-bold text-slate-700">{p.producerName}</p>
                        <p className="tabular-nums text-slate-500">Stok: {p.stock} tersedia</p>
                      </div>
                      <button
                        type="button"
                        disabled={addingId === p.id || p.stock <= 0}
                        onClick={() => handleAddToCart(p)}
                        aria-label={`Tambah ${p.name} ke keranjang`}
                        className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-kodrati-crimson px-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-kodrati-crimson-hover active:scale-[0.95] disabled:opacity-50"
                      >
                        {addingId === p.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            Tambah
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Evaluation Note (Slide 6) */}
          <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-kodrati-blue" aria-hidden="true" />
            <p>
              <strong className="text-kodrati-navy">Catatan Evaluasi Koperasi Pemasaran:</strong>{" "}
              {STORE_EVALUATION_NOTE}
            </p>
          </div>
        </>
      )}

      {tab === "titip" && (
        <div className="space-y-5">
          {/* Produk Naik Bertahap Guide */}
          <div className="kodrati-card border-blue-200/80 bg-blue-50/50 p-5">
            <h2 className="text-sm font-extrabold text-kodrati-navy">
              Alur Produk Naik Bertahap (Kurasi UMKM 3 Tingkat)
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
              {[
                {
                  step: "1",
                  title: "Lolos kurasi, tampil di Toko Kota",
                  desc: "Pengelola Kota memeriksa mutu & kemasan. Produk yang belum lolos dikembalikan dengan catatan perbaikan, bukan ditolak begitu saja.",
                },
                {
                  step: "2",
                  title: "Laris dan stok siap, naik ke Provinsi",
                  desc: "Pengelola Provinsi memilih produk unggulan dari tiap kota untuk distribusi antar-kota dan gudang wilayah.",
                },
                {
                  step: "3",
                  title: "Kapasitas terbukti, tampil Nasional",
                  desc: "Pengelola Nasional menayangkan produk berkapasitas besar di katalog digital nasional & kemitraan pembeli B2B.",
                },
              ].map((s) => (
                <div key={s.step} className="rounded-xl border border-blue-100 bg-white p-3.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-kodrati-navy text-xs font-extrabold text-white">
                      {s.step}
                    </span>
                    <p className="text-xs font-extrabold text-slate-900">{s.title}</p>
                  </div>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-600">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="kodrati-card p-5 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-slate-900">
                  {resubmitId ? "Perbaiki & Ajukan Ulang Produk" : "Titip Produk UMKM ke Toko Kota"}
                </h2>
                {resubmitId && (
                  <button
                    type="button"
                    onClick={() => {
                      setResubmitId(null);
                      setNewName("");
                      setNewDesc("");
                    }}
                    className="text-xs font-bold text-slate-500 hover:underline"
                  >
                    Batal
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Tahap awal direkomendasikan memakai skema <strong>Titip jual</strong> (komisi) agar kas koperasi tidak tertahan di persediaan stok.
              </p>

              <form onSubmit={handleSubmitProduct} className="mt-4 space-y-3">
                <div>
                  <label htmlFor="prod-name" className="block text-xs font-bold text-slate-700">
                    Nama Produk *
                  </label>
                  <input
                    id="prod-name"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Misal: Keripik Tempe Organik 200g"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="prod-cat" className="block text-xs font-bold text-slate-700">
                      Kategori
                    </label>
                    <select
                      id="prod-cat"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                    >
                      {CATEGORIES.filter((c) => c.key !== "ALL").map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="prod-unit" className="block text-xs font-bold text-slate-700">
                      Satuan
                    </label>
                    <input
                      id="prod-unit"
                      required
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="prod-ret" className="block text-xs font-bold text-slate-700">
                      Harga Jual (Rp) *
                    </label>
                    <input
                      id="prod-ret"
                      type="number"
                      required
                      min={1000}
                      value={newRetail}
                      onChange={(e) => setNewRetail(e.target.value)}
                      className="tabular-nums mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-stock" className="block text-xs font-bold text-slate-700">
                      Stok Tersedia *
                    </label>
                    <input
                      id="prod-stock"
                      type="number"
                      required
                      min={1}
                      value={newStock}
                      onChange={(e) => setNewStock(e.target.value)}
                      className="tabular-nums mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="prod-scheme" className="block text-xs font-bold text-slate-700">
                    Skema Kerja Sama
                  </label>
                  <select
                    id="prod-scheme"
                    value={newScheme}
                    onChange={(e) => setNewScheme(e.target.value as typeof newScheme)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                  >
                    <option value="TITIP_JUAL">Titip jual — direkomendasikan tahap awal (komisi)</option>
                    <option value="BELI_PUTUS">Beli putus (untuk produk laris berputaran cepat)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="prod-desc" className="block text-xs font-bold text-slate-700">
                    Deskripsi & Info Kemasan/Izin *
                  </label>
                  <textarea
                    id="prod-desc"
                    rows={3}
                    required
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Cantumkan izin P-IRT/Halal, tanggal kedaluwarsa, dan keunggulan produk lokal..."
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingProduct}
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-kodrati-navy text-xs font-bold text-white hover:bg-kodrati-navy-hover disabled:opacity-60"
                >
                  {submittingProduct ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  {resubmitId ? "Kirim Ulang untuk Kurasi" : "Kirim untuk kurasi"}
                </button>
              </form>
            </div>

            <div className="kodrati-card p-5 lg:col-span-7">
              <h2 className="text-base font-extrabold text-slate-900">
                Produk yang Anda Titipkan ({myProducts.length})
              </h2>
              <div className="mt-4 space-y-3">
                {myProducts.map((p) => {
                  const badge = getCurationBadge(p.curationStatus);
                  return (
                    <div
                      key={p.id}
                      className="rounded-xl border border-slate-200 p-3.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="tabular-nums text-[11px] font-bold text-slate-500">
                              {p.sku}
                            </span>
                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${badge.cls}`}>
                              {badge.label}
                            </span>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                              {p.cooperationScheme === "TITIP_JUAL" ? "Titip Jual" : "Beli Putus"}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-extrabold text-slate-900">{p.name}</p>
                          <p className="tabular-nums text-xs text-slate-600">
                            {formatRupiah(p.retailPrice)} / {p.unit} • Stok {p.stock} • Tingkat: Toko {p.storeTier}
                          </p>
                        </div>
                      </div>

                      {p.curationStatus === "PERLU_PERBAIKAN" && p.curationFeedback && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                          <div className="flex items-start gap-2">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-kodrati-crimson" />
                            <div>
                              <p className="font-bold">Catatan Perbaikan dari Pengelola Kota:</p>
                              <p className="mt-0.5">{p.curationFeedback}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => startResubmit(p)}
                            className="inline-flex items-center gap-1 rounded-lg bg-kodrati-crimson px-3 py-1.5 text-[11px] font-bold text-white hover:bg-kodrati-crimson-hover"
                          >
                            <RefreshCw className="h-3 w-3" />
                            Ajukan Ulang
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "pesanan" && (
        <div className="space-y-4">
          {myOrders.length === 0 ? (
            <div className="kodrati-card p-10 text-center">
              <p className="text-sm font-bold text-slate-900">
                Belum ada pesanan toko. Mulai belanja di Toko Kota, Provinsi, atau Nasional.
              </p>
            </div>
          ) : (
            myOrders.map((ord) => {
              const activeStep = ORDER_STAGES.find((s) => s.key === ord.currentStage)?.step ?? 1;
              return (
                <div key={ord.id} className="kodrati-card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="tabular-nums text-sm font-extrabold text-slate-900">
                          {ord.orderNumber}
                        </p>
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-kodrati-navy">
                          Toko {ord.storeTier}
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          {ord.cooperationScheme === "TITIP_JUAL" ? "Titip Jual" : "Beli Putus"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {ord.itemSummary} • {formatDateID(ord.createdAt, true)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="tabular-nums text-sm font-extrabold text-kodrati-navy">
                        {formatRupiah(ord.totalAmount)}
                      </p>
                      <p className="text-[11px] font-semibold text-emerald-700">
                        {ord.waybillNumber || "Ambil di Toko"} ({ord.shipmentStatus.replaceAll("_", " ")})
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-5 gap-2">
                    {ORDER_STAGES.map((st) => {
                      const done = st.step <= activeStep;
                      return (
                        <div key={st.key} className="text-center">
                          <div
                            className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                              done ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400"
                            }`}
                          >
                            {done ? <CheckCircle2 className="h-4 w-4" /> : st.step}
                          </div>
                          <p className="mt-1 text-[10px] font-semibold text-slate-700">{st.label}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Sticky Floating Cart Summary Bar (Demo 1: "2 barang, Rp 187.000 — [Pesan]") */}
      {cartSummary.count > 0 && (
        <div className="fixed inset-x-3 bottom-20 z-30 mx-auto max-w-2xl rounded-2xl border border-kodrati-navy/15 bg-kodrati-navy px-4 py-3 text-white shadow-2xl lg:bottom-5 lg:left-[264px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                <ShoppingCart className="h-5 w-5 text-kodrati-gold-light" aria-hidden="true" />
              </span>
              <div>
                <p className="tabular-nums text-sm font-extrabold text-white">
                  {cartSummary.count} barang, {formatRupiah(cartSummary.subtotal)}
                </p>
                <p className="text-[11px] text-slate-300">
                  Otomatis menambah Jasa Usaha SHU Anda saat dipesan
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("kodrati:open-cart"))}
                className="rounded-xl border border-white/25 px-3 py-2 text-xs font-bold text-white hover:bg-white/10"
              >
                Detail
              </button>
              <button
                type="button"
                disabled={quickOrdering}
                onClick={handleQuickCheckout}
                className="inline-flex items-center gap-1.5 rounded-xl bg-kodrati-crimson px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-kodrati-crimson-hover disabled:opacity-60"
              >
                {quickOrdering ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Pesan
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
