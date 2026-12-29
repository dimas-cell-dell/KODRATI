"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Store,
  Search,
  ShoppingCart,
  CheckCircle2,
  Package,
  Plus,
  Star,
  Truck,
  Loader2,
  MapPin,
  Tag,
} from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/format";
import { getEffectiveRetailPrice, ORDER_STAGES } from "@/lib/domain";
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
  qcStatus: string;
  revenueModel: string;
  producerId: string;
  producerName: string;
  regionalUnitId: string;
  regionalUnitName: string;
  imageUrl: string;
  discountPercent: number;
  isPromo: boolean;
  rating: number;
  soldCount: number;
}

interface MarketplaceClientProps {
  currentUserId: string;
  initialSearch?: string;
  initialPromoOnly?: boolean;
  units: { id: string; name: string; province: string }[];
  products: ProductCardItem[];
  myOrders: {
    id: string;
    orderNumber: string;
    totalAmount: number;
    currentStage: string;
    shipmentStatus: string;
    waybillNumber: string | null;
    createdAt: string;
    itemSummary: string;
  }[];
}

const CATEGORIES = [
  { key: "ALL", label: "Semua Produk" },
  { key: "KOPI_NUSANTARA", label: "Kopi Nusantara" },
  { key: "HASIL_PERTANIAN", label: "Hasil Pertanian" },
  { key: "OLAHAN_UMKM", label: "Olahan UMKM" },
  { key: "KERAJINAN", label: "Kerajinan" },
  { key: "BAHAN_BAKU_B2B", label: "Bahan Baku B2B" },
];

export function MarketplaceClient({
  currentUserId,
  initialSearch = "",
  initialPromoOnly = false,
  units,
  products,
  myOrders,
}: MarketplaceClientProps) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [tab, setTab] = useState<"katalog" | "pasokan" | "pesanan">("katalog");
  const [category, setCategory] = useState("ALL");
  const [unitFilter, setUnitFilter] = useState("ALL");
  const [promoOnly, setPromoOnly] = useState(initialPromoOnly);
  const [search, setSearch] = useState(initialSearch);
  const [addingId, setAddingId] = useState<string | null>(null);

  // Producer "Ajukan Produk QC" form state
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("OLAHAN_UMKM");
  const [newUnit, setNewUnit] = useState("Pouch 250g");
  const [newRetail, setNewRetail] = useState("65000");
  const [newWholesale, setNewWholesale] = useState("52000");
  const [newHpp, setNewHpp] = useState("42000");
  const [newStock, setNewStock] = useState("50");
  const [newRevenueModel, setNewRevenueModel] = useState<"TRADING_MARGIN" | "MARKETING_COMMISSION">("MARKETING_COMMISSION");
  const [newDesc, setNewDesc] = useState("");
  const [submittingProduct, setSubmittingProduct] = useState(false);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (p.qcStatus !== "LOLOS_QC") return false;
      if (category !== "ALL" && p.category !== category) return false;
      if (unitFilter !== "ALL" && p.regionalUnitId !== unitFilter) return false;
      if (promoOnly && !p.isPromo && p.discountPercent <= 0) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.description.toLowerCase().includes(q) &&
          !p.producerName.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [products, category, unitFilter, promoOnly, search]);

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
        title: "Ditambahkan ke Keranjang",
        description: `${product.name} siap di-checkout melalui ikon Keranjang di atas.`,
      });
      router.refresh();
    } finally {
      setAddingId(null);
    }
  }

  async function handleSubmitProduct(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingProduct(true);
    try {
      const res = await fetch("/api/marketplace/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          category: newCategory,
          unit: newUnit,
          retailPrice: Number(newRetail),
          wholesalePrice: Number(newWholesale),
          hppEstimate: Number(newHpp),
          stock: Number(newStock),
          revenueModel: newRevenueModel,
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
        title: "Produk Diajukan ke Kurasi QC",
        description: `SKU ${data.product.sku} menunggu verifikasi mutu Direktorat Usaha.`,
      });
      setNewName("");
      setNewDesc("");
      router.refresh();
    } finally {
      setSubmittingProduct(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header + Mode Tabs */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Marketplace UMKM & Pemasaran Digital
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Katalog B2C & Grosir B2B terkurasi QC dari anggota Kelompok A (Produsen) & Kelompok D (Pengolah UMKM).
          </p>
        </div>

        <div className="grid w-full grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-white p-1 sm:inline-flex sm:w-auto">
          {[
            { id: "katalog" as const, label: "Katalog", icon: Store },
            { id: "pasokan" as const, label: "Pasokan", icon: Package },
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

      {tab === "katalog" && (
        <>
          {/* Filter Bar */}
          <div className="kodrati-card space-y-3 p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari kopi Gayo, beras Cianjur, madu, atau nama produsen..."
                  className="h-11 w-full rounded-xl border border-slate-200 pr-3 pl-10 text-sm focus:border-kodrati-blue focus:outline-none"
                />
              </div>
              <div className="md:col-span-4">
                <select
                  aria-label="Filter Unit Koperasi Daerah"
                  value={unitFilter}
                  onChange={(e) => setUnitFilter(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-800 focus:border-kodrati-blue focus:outline-none"
                >
                  <option value="ALL">Semua Unit Koperasi Daerah</option>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center md:col-span-3">
                <button
                  type="button"
                  onClick={() => setPromoOnly((v) => !v)}
                  className={`flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition ${
                    promoOnly
                      ? "border-kodrati-crimson bg-red-50 text-kodrati-crimson"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Tag className="h-4 w-4" />
                  {promoOnly ? "Hanya Promo Aktif ✓" : "Filter Promo Diskon"}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCategory(c.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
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

          {/* Product Grid */}
          {filtered.length === 0 ? (
            <div className="kodrati-card p-10 text-center">
              <p className="text-sm font-bold text-slate-900">Tidak ada produk sesuai filter Anda.</p>
              <button
                type="button"
                onClick={() => {
                  setCategory("ALL");
                  setUnitFilter("ALL");
                  setPromoOnly(false);
                  setSearch("");
                }}
                className="mt-3 rounded-xl bg-kodrati-navy px-4 py-2 text-xs font-bold text-white"
              >
                Reset Filter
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
                      {p.qcStatus === "LOLOS_QC" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700/95 px-2.5 py-1 text-[10px] font-bold text-white shadow-md backdrop-blur-xs">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Lolos QC KODRATI
                        </span>
                      )}
                      {p.discountPercent > 0 && (
                        <span className="tabular-nums rounded-full bg-kodrati-crimson px-2.5 py-1 text-[10px] font-extrabold text-white shadow-md">
                          Diskon {p.discountPercent}%
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                          {p.regionalUnitName}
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
                          <span className="text-slate-500">Eceran ({p.unit})</span>
                          <div className="flex items-baseline gap-1.5">
                            {p.discountPercent > 0 && (
                              <span className="tabular-nums text-[11px] font-medium text-slate-400 line-through">
                                {formatRupiah(p.retailPrice)}
                              </span>
                            )}
                            <span className="tabular-nums text-base font-extrabold text-kodrati-crimson">
                              {formatRupiah(getEffectiveRetailPrice(p.retailPrice, p.discountPercent))}
                            </span>
                          </div>
                        </div>
                        <div className="mt-1 flex items-baseline justify-between border-t border-slate-200/70 pt-1 text-[11px]">
                          <span className="text-slate-600">Grosir B2B (≥{p.minWholesaleQty})</span>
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
                        className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-kodrati-crimson px-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-kodrati-crimson-hover active:scale-[0.95] disabled:opacity-50"
                      >
                        {addingId === p.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                            Keranjang
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "pasokan" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="kodrati-card p-5 lg:col-span-5">
            <h2 className="text-base font-extrabold text-slate-900">
              Ajukan Produk UMKM ke Kurasi QC KODRATI
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Produk anggota akan diverifikasi mutu & standar kemasannya oleh Direktorat Usaha sebelum tayang di katalog nasional.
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
                  placeholder="Misal: Keripik Tempe Organik Bandung 200g"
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
                    Satuan Kemasan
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
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor="prod-ret" className="block text-xs font-bold text-slate-700">
                    Harga Eceran
                  </label>
                  <input
                    id="prod-ret"
                    type="number"
                    required
                    value={newRetail}
                    onChange={(e) => setNewRetail(e.target.value)}
                    className="tabular-nums mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="prod-wh" className="block text-xs font-bold text-slate-700">
                    Harga B2B
                  </label>
                  <input
                    id="prod-wh"
                    type="number"
                    required
                    value={newWholesale}
                    onChange={(e) => setNewWholesale(e.target.value)}
                    className="tabular-nums mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="prod-hpp" className="block text-xs font-bold text-slate-700">
                    HPP Estimasi
                  </label>
                  <input
                    id="prod-hpp"
                    type="number"
                    required
                    value={newHpp}
                    onChange={(e) => setNewHpp(e.target.value)}
                    className="tabular-nums mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="prod-stock" className="block text-xs font-bold text-slate-700">
                    Stok Awal
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    required
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="tabular-nums mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="prod-rev" className="block text-xs font-bold text-slate-700">
                    Skema Pemasaran
                  </label>
                  <select
                    id="prod-rev"
                    value={newRevenueModel}
                    onChange={(e) => setNewRevenueModel(e.target.value as typeof newRevenueModel)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                  >
                    <option value="MARKETING_COMMISSION">Komisi Pemasaran (10%)</option>
                    <option value="TRADING_MARGIN">Beli Putus / Perdagangan</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="prod-desc" className="block text-xs font-bold text-slate-700">
                  Spesifikasi Mutu & Deskripsi *
                </label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Cantumkan izin P-IRT/Halal, masa simpan, dan keunggulan bahan lokal..."
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={submittingProduct}
                className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-kodrati-navy text-xs font-bold text-white hover:bg-kodrati-navy-hover disabled:opacity-60"
              >
                {submittingProduct ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Ajukan Produk untuk Kurasi QC
              </button>
            </form>
          </div>

          <div className="kodrati-card p-5 lg:col-span-7">
            <h2 className="text-base font-extrabold text-slate-900">
              Etalase & Pasokan Terdaftar Anda ({myProducts.length})
            </h2>
            <div className="mt-4 space-y-3">
              {myProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums text-[11px] font-bold text-slate-500">{p.sku}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          p.qcStatus === "LOLOS_QC"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {p.qcStatus.replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-900">{p.name}</p>
                    <p className="tabular-nums text-xs text-slate-600">
                      Eceran {formatRupiah(p.retailPrice)} • B2B {formatRupiah(p.wholesalePrice)} • Stok {p.stock}
                    </p>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                    {p.revenueModel === "TRADING_MARGIN" ? "Margin Perdagangan" : "Komisi Pemasaran"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "pesanan" && (
        <div className="space-y-4">
          {myOrders.map((ord) => {
            const activeStep = ORDER_STAGES.find((s) => s.key === ord.currentStage)?.step ?? 1;
            return (
              <div key={ord.id} className="kodrati-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <p className="tabular-nums text-sm font-extrabold text-slate-900">
                      {ord.orderNumber}
                    </p>
                    <p className="text-xs text-slate-500">
                      {ord.itemSummary} • {formatDateID(ord.createdAt, true)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="tabular-nums text-sm font-extrabold text-kodrati-navy">
                      {formatRupiah(ord.totalAmount)}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-700">
                      Resi: {ord.waybillNumber || "Menunggu Surat Jalan"} ({ord.shipmentStatus.replaceAll("_", " ")})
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
                          {st.step}
                        </div>
                        <p className="mt-1 text-[10px] font-semibold text-slate-700">{st.label}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
