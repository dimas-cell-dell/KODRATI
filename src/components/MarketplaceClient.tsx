"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Store,
  Search,
  CheckCircle2,
  Package,
  Plus,
  Truck,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/format";
import { getEffectiveRetailPrice, ORDER_STAGES } from "@/lib/domain";
import { useToast } from "./ToastProvider";
import { useCart } from "./CartContext";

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
    description: "Produk UMKM anggota di kota Anda.",
  },
  {
    key: "PROVINSI" as const,
    label: "Toko Provinsi",
    short: "Provinsi",
    description: "Pilihan terbaik dari tiap kota.",
  },
  {
    key: "NASIONAL" as const,
    label: "Toko Nasional",
    short: "Nasional",
    description: "Produk unggulan dari seluruh provinsi.",
  },
];

const CATEGORIES = [
  { key: "ALL", label: "Semua" },
  { key: "OLAHAN_UMKM", label: "Olahan UMKM" },
  { key: "KOPI_NUSANTARA", label: "Kopi" },
  { key: "HASIL_PERTANIAN", label: "Pertanian" },
  { key: "KERAJINAN", label: "Kerajinan" },
  { key: "BAHAN_BAKU_B2B", label: "B2B" },
];

export function MarketplaceClient({
  currentUserId,
  initialSearch = "",
  initialTab = "belanja",
  initialTier = "KOTA",
  products,
  myOrders,
}: MarketplaceClientProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const {
    items: cartItems,
    totalCount: cartCount,
    subtotal: cartSubtotal,
    addItem,
    clearCart,
  } = useCart();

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
  const [newUnit, setNewUnit] = useState("Pouch 250g");
  const [newRetail, setNewRetail] = useState("35000");
  const [newStock, setNewStock] = useState("40");
  const [newScheme, setNewScheme] = useState<"TITIP_JUAL" | "BELI_PUTUS">("TITIP_JUAL");
  const [newDesc, setNewDesc] = useState("Produk UMKM anggota terverifikasi P-IRT & kemasan higienis.");
  const [submittingProduct, setSubmittingProduct] = useState(false);

  const activeTierMeta = STORE_TIERS.find((t) => t.key === storeTier) ?? STORE_TIERS[0];

  // Cumulative downward tier visibility (Matches PDF Slide 43 & 45: Kota 5 -> Provinsi 3 -> Nasional 2!)
  const filtered = useMemo(() => {
    const allowedStatuses =
      storeTier === "NASIONAL"
        ? ["TAMPIL_NASIONAL"]
        : storeTier === "PROVINSI"
          ? ["TAMPIL_PROVINSI", "TAMPIL_NASIONAL"]
          : ["LOLOS_KOTA", "TAMPIL_PROVINSI", "TAMPIL_NASIONAL"];

    return products
      .filter((p) => {
        if (!allowedStatuses.includes(p.curationStatus)) return false;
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
      })
      .sort((a, b) => {
        // Put Kota-native items first in Toko Kota so Madu (135k) & Sambal Roa (52k) lead just like Slide 43
        if (storeTier === "KOTA") {
          const aNative = a.curationStatus === "LOLOS_KOTA" ? 0 : 1;
          const bNative = b.curationStatus === "LOLOS_KOTA" ? 0 : 1;
          if (aNative !== bNative) return aNative - bNative;
        }
        return b.soldCount - a.soldCount;
      });
  }, [products, storeTier, category, search]);

  const myProducts = products.filter((p) => p.producerId === currentUserId);

  async function handleAddToCart(product: ProductCardItem) {
    setAddingId(product.id);
    try {
      const result = await addItem({
        id: product.id,
        name: product.name,
        retailPrice: product.retailPrice,
        wholesalePrice: product.wholesalePrice,
        minWholesaleQty: product.minWholesaleQty,
        discountPercent: product.discountPercent,
        unit: product.unit,
        stock: product.stock,
        imageUrl: product.imageUrl,
        storeTier: product.storeTier,
        cooperationScheme: product.cooperationScheme,
      });
      if (!result.ok) {
        pushToast({ type: "error", title: "Gagal menambah keranjang", description: result.error });
        return;
      }
      pushToast({
        type: "success",
        title: `${product.name} ditambahkan`,
        description: "Ringkasan keranjang aktif di bawah.",
      });
    } finally {
      setAddingId(null);
    }
  }

  async function handleQuickCheckout() {
    if (quickOrdering || cartItems.length === 0) return;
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
          items: cartItems.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Pesanan Gagal", description: data.error });
        return;
      }
      clearCart();
      const nextShu = data.newShuEstimate?.totalEstimatedSHU;
      pushToast({
        type: "success",
        title: `Pesanan ${data.order.orderNumber} Tercatat!`,
        description: nextShu
          ? `Perkiraan SHU Anda naik menjadi ${formatRupiah(nextShu)}.`
          : "Pesanan berhasil tercatat.",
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
    setNewScheme(p.cooperationScheme === "BELI_PUTUS" ? "BELI_PUTUS" : "TITIP_JUAL");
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
        title: resubmitId ? "Produk Diajukan Ulang" : "Produk Dikirim untuk Kurasi",
        description: `${data.product.name} menunggu pemeriksaan Pengelola Kota.`,
      });
      setResubmitId(null);
      setNewName("");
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
        return { label: "Menunggu Kurasi", cls: "bg-amber-100 text-amber-900" };
    }
  };

  const pageHeading =
    tab === "titip" ? "Titip produk UMKM" : tab === "pesanan" ? "Pesanan saya" : activeTierMeta.label;

  return (
    <div className={`space-y-4 ${cartCount > 0 ? "pb-24" : "pb-6"}`}>
      {/* Crisp Title + Clean 3-Tab Switcher (No verbose grey subtitle paragraph!) */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-xl font-extrabold tracking-tight text-kodrati-navy sm:text-2xl">
          {pageHeading}
        </h1>

        <div className="grid w-full grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-white p-1 sm:inline-flex sm:w-auto">
          {[
            { id: "belanja" as const, label: "Belanja", icon: Store },
            { id: "titip" as const, label: "Titip Produk", icon: Package },
            { id: "pesanan" as const, label: `Pesanan (${myOrders.length})`, icon: Truck },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg px-2 text-[11px] font-bold transition sm:px-3.5 sm:text-xs ${
                  tab === t.id
                    ? "bg-kodrati-navy text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon className="hidden h-3.5 w-3.5 shrink-0 sm:block" aria-hidden="true" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {tab === "belanja" && (
        <>
          {/* Exact Slide 43-44 3-Tier Pill Switcher (Kota | Provinsi | Nasional) */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-3 gap-2">
              {STORE_TIERS.map((tier) => {
                const active = storeTier === tier.key;
                return (
                  <button
                    key={tier.key}
                    type="button"
                    onClick={() => setStoreTier(tier.key)}
                    className={`flex h-10 items-center justify-center rounded-xl text-xs font-extrabold transition ${
                      active
                        ? "bg-kodrati-navy text-white shadow-xs"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {tier.short}
                  </button>
                );
              })}
            </div>

            <p className="text-xs font-medium text-slate-600">{activeTierMeta.description}</p>

            {/* Desktop Search + Compact Horizontal Category Pills */}
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
              <div className="relative hidden flex-1 lg:block">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Cari produk di ${activeTierMeta.label}...`}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-10 text-sm focus:border-kodrati-blue focus:outline-none"
                />
              </div>
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setCategory(c.key)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                      category === c.key
                        ? "bg-kodrati-crimson text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2-Column Mobile Grid (Exact Slide 43-44) / 3-Column Desktop Grid */}
          {filtered.length === 0 ? (
            <div className="kodrati-card p-8 text-center">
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
                Tampilkan Semua
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
              {filtered.map((p) => {
                const displayPrice = getEffectiveRetailPrice(p.retailPrice, p.discountPercent);
                return (
                  <article
                    key={p.id}
                    className="kodrati-card group flex h-full flex-col overflow-hidden"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="kodrati-photo-vivid h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                      <span
                        className={`absolute top-2 left-2 hidden rounded-full px-2 py-0.5 text-[10px] font-bold shadow-xs sm:inline-block ${
                          p.cooperationScheme === "TITIP_JUAL"
                            ? "bg-emerald-700/95 text-white"
                            : "bg-amber-600/95 text-white"
                        }`}
                      >
                        {p.cooperationScheme === "TITIP_JUAL" ? "Titip Jual" : "Beli Putus"}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                      <div>
                        <h2 className="line-clamp-2 text-xs font-extrabold leading-snug text-kodrati-navy sm:text-sm">
                          {p.name}
                        </h2>
                        <p className="mt-1 truncate text-[11px] text-slate-500">
                          Anggota {p.producerGroupCode}, {p.originCityLabel}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="tabular-nums truncate text-xs font-extrabold text-kodrati-crimson sm:text-sm">
                          {formatRupiah(displayPrice)}
                        </span>
                        <button
                          type="button"
                          disabled={addingId === p.id || p.stock <= 0}
                          onClick={() => handleAddToCart(p)}
                          aria-label={`Tambah ${p.name} ke keranjang`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-kodrati-navy text-white shadow-xs transition hover:bg-kodrati-navy-hover active:scale-[0.94] disabled:opacity-50 sm:h-9 sm:w-9"
                        >
                          {addingId === p.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === "titip" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Concise Titip Produk Card (Matches Slide 44!) */}
          <div className="space-y-4 lg:col-span-5">
            <div className="kodrati-card p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-slate-600">
                  Produk diperiksa pengelola Kota sebelum tampil di toko.
                </p>
                {resubmitId && (
                  <button
                    type="button"
                    onClick={() => {
                      setResubmitId(null);
                      setNewName("");
                    }}
                    className="text-xs font-bold text-slate-500 hover:underline"
                  >
                    Batal
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmitProduct} className="mt-3.5 space-y-3">
                <div>
                  <label htmlFor="prod-name" className="block text-xs font-bold text-kodrati-navy">
                    Nama produk
                  </label>
                  <input
                    id="prod-name"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Kue Kering 250g"
                    className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="prod-ret" className="block text-xs font-bold text-kodrati-navy">
                      Harga jual (Rp)
                    </label>
                    <input
                      id="prod-ret"
                      type="number"
                      required
                      min={1000}
                      value={newRetail}
                      onChange={(e) => setNewRetail(e.target.value)}
                      className="tabular-nums mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-stock" className="block text-xs font-bold text-kodrati-navy">
                      Stok awal
                    </label>
                    <input
                      id="prod-stock"
                      type="number"
                      required
                      min={1}
                      value={newStock}
                      onChange={(e) => setNewStock(e.target.value)}
                      className="tabular-nums mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="prod-cat" className="block text-xs font-bold text-kodrati-navy">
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
                    <label htmlFor="prod-unit" className="block text-xs font-bold text-kodrati-navy">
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

                <div>
                  <label htmlFor="prod-scheme" className="block text-xs font-bold text-kodrati-navy">
                    Skema kerja sama
                  </label>
                  <select
                    id="prod-scheme"
                    value={newScheme}
                    onChange={(e) => setNewScheme(e.target.value as typeof newScheme)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                  >
                    <option value="TITIP_JUAL">Titip jual (direkomendasikan tahap awal)</option>
                    <option value="BELI_PUTUS">Beli putus</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="prod-desc" className="block text-xs font-bold text-kodrati-navy">
                    Keterangan mutu &amp; kemasan
                  </label>
                  <textarea
                    id="prod-desc"
                    rows={2}
                    required
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingProduct}
                  className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-kodrati-crimson text-xs font-extrabold text-white shadow-xs hover:bg-kodrati-crimson-hover disabled:opacity-60"
                >
                  {submittingProduct ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {resubmitId ? "Kirim ulang untuk kurasi" : "Kirim untuk kurasi"}
                </button>
              </form>
            </div>

            {/* Produk Naik Bertahap Card (Exact Slide 44!) */}
            <div className="kodrati-card p-4">
              <h2 className="text-sm font-extrabold text-kodrati-navy">Produk naik bertahap</h2>
              <ol className="mt-2 space-y-1.5 text-xs text-slate-600">
                <li>1. Lolos kurasi, tampil di Toko Kota</li>
                <li>2. Laris dan stok siap, naik ke Provinsi</li>
                <li>3. Kapasitas terbukti, tampil Nasional</li>
              </ol>
            </div>
          </div>

          {/* Submitted Products Status */}
          <div className="kodrati-card p-4 sm:p-5 lg:col-span-7">
            <h2 className="text-sm font-extrabold text-kodrati-navy">
              Produk titipan Anda ({myProducts.length})
            </h2>
            <div className="mt-3 space-y-2.5">
              {myProducts.map((p) => {
                const badge = getCurationBadge(p.curationStatus);
                return (
                  <div key={p.id} className="rounded-xl border border-slate-200 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-slate-900">{p.name}</p>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="tabular-nums mt-1 text-xs text-slate-600">
                      {formatRupiah(p.retailPrice)} • Stok {p.stock} • Toko {p.storeTier}
                    </p>
                    {p.curationStatus === "PERLU_PERBAIKAN" && p.curationFeedback && (
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-900">
                        <div className="flex items-start gap-1.5">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-kodrati-crimson" />
                          <span>{p.curationFeedback}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => startResubmit(p)}
                          className="inline-flex items-center gap-1 rounded-lg bg-kodrati-crimson px-3 py-1 text-[11px] font-bold text-white"
                        >
                          <RefreshCw className="h-3 w-3" />
                          Ajukan ulang
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === "pesanan" && (
        <div className="space-y-3">
          {myOrders.length === 0 ? (
            <div className="kodrati-card p-8 text-center text-xs text-slate-500">
              Belum ada pesanan. Mulai dari toko atau jasa anggota.
            </div>
          ) : (
            myOrders.map((ord) => {
              const activeStep = ORDER_STAGES.find((s) => s.key === ord.currentStage)?.step ?? 1;
              return (
                <div key={ord.id} className="kodrati-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="tabular-nums text-xs font-extrabold text-kodrati-navy">
                          {ord.orderNumber}
                        </span>
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-kodrati-blue">
                          Toko {ord.storeTier}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {ord.itemSummary} • {formatDateID(ord.createdAt)}
                      </p>
                    </div>
                    <p className="tabular-nums text-sm font-extrabold text-kodrati-crimson">
                      {formatRupiah(ord.totalAmount)}
                    </p>
                  </div>
                  <div className="mt-3 grid grid-cols-5 gap-1">
                    {ORDER_STAGES.map((st) => {
                      const done = st.step <= activeStep;
                      return (
                        <div key={st.key} className="text-center">
                          <div
                            className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${
                              done ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400"
                            }`}
                          >
                            {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : st.step}
                          </div>
                          <p className="mt-1 truncate text-[9.5px] font-semibold text-slate-600">
                            {st.label.split(" ")[0]}
                          </p>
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

      {/* Sticky Red Cart Bar (Exact Slide 43-44, docked cleanly above bottom nav!) */}
      {cartCount > 0 && (
        <div className="fixed inset-x-3 bottom-[68px] z-40 mx-auto max-w-2xl rounded-2xl bg-kodrati-crimson px-4 py-2.5 text-white shadow-xl lg:bottom-5 lg:left-[264px]">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("kodrati:open-cart"))}
              className="tabular-nums truncate text-left text-xs font-extrabold text-white underline-offset-2 hover:underline sm:text-sm"
            >
              {cartCount} barang, {formatRupiah(cartSubtotal)}
            </button>
            <button
              type="button"
              disabled={quickOrdering}
              onClick={handleQuickCheckout}
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl bg-white px-4 text-xs font-extrabold text-kodrati-crimson shadow-xs transition hover:bg-red-50 disabled:opacity-60"
            >
              {quickOrdering ? <Loader2 className="h-4 w-4 animate-spin" /> : "Pesan"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
