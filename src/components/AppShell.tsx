"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import { useSpatialCapabilities } from "./spatial/useSpatialCapabilities";
import { useDrawerDepth } from "./spatial/useDrawerDepth";
import { PortalOverlay } from "./spatial/PortalOverlay";
import {
  Home,
  Wallet,
  PiggyBank,
  Award,
  Store,
  Sprout,
  CalendarDays,
  ReceiptText,
  UserCog,
  Headphones,
  ChevronRight,
  Search,
  Bell,
  ShoppingCart,
  MessageSquare,
  ChevronDown,
  Menu,
  X,
  Building2,
  ShieldCheck,
  Truck,
  Users,
  Trash2,
  Check,
  Loader2,
  ArrowRight,
  Lock,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useToast } from "./ToastProvider";
import { formatRupiah } from "@/lib/format";
import { getEffectiveRetailPrice } from "@/lib/domain";
import { PortalId } from "@/lib/auth";

export interface ShellUser {
  id: string;
  fullName: string;
  email: string;
  avatarInitials: string;
  memberNumber: string;
  stakeholderShort: string;
  regionalUnitName: string;
  tierLevel: string;
  pointsBalance: number;
  roleCodes: string[];
  activePortal: PortalId;
  allowedPortals: PortalId[];
}

export interface ShellCartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    retailPrice: number;
    wholesalePrice: number;
    minWholesaleQty: number;
    discountPercent: number;
    unit: string;
    stock: number;
    imageUrl: string;
  };
}

export interface ShellNotification {
  id: string;
  title: string;
  body: string;
  category: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface ShellMessage {
  id: string;
  senderName: string;
  subject: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

interface AppShellProps {
  user: ShellUser;
  cartItems: ShellCartItem[];
  notifications: ShellNotification[];
  messages: ShellMessage[];
  children: React.ReactNode;
}

const MEMBER_NAV = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/simpanan", label: "Simpanan", icon: Wallet },
  { href: "/tabungan", label: "Tabungan", icon: PiggyBank },
  { href: "/poin", label: "Poin Investasi", icon: Award },
  { href: "/marketplace", label: "Marketplace UMKM", icon: Store },
  { href: "/crowdfunding", label: "Crowdfunding", icon: Sprout },
  { href: "/program", label: "Program & Kegiatan", icon: CalendarDays },
  { href: "/transaksi", label: "Transaksi", icon: ReceiptText },
  { href: "/profil", label: "Profil & Pengaturan", icon: UserCog },
];

const DEMO_PROFILES = [
  {
    email: "oza.hotama@kodrati.id",
    name: "Oza Hotama",
    role: "Anggota • Kelompok UMKM",
    portal: "anggota" as PortalId,
    href: "/",
  },
  {
    email: "engeline.kawilarang@kodrati.id",
    name: "Engeline Kawilarang",
    role: "Ketua Pengurus Pusat (8 Direktorat)",
    portal: "admin" as PortalId,
    href: "/admin",
  },
  {
    email: "suparmaji.spi@kodrati.id",
    name: "S. Suparmaji",
    role: "Pengawas & SPI Independen",
    portal: "spi" as PortalId,
    href: "/spi",
  },
  {
    email: "logistik.nusantara@kodrati.id",
    name: "Budi Santoso",
    role: "Mitra Logistik (Kelompok C)",
    portal: "logistik" as PortalId,
    href: "/logistik",
  },
];

const PORTAL_LINKS: { id: PortalId; label: string; href: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "anggota", label: "Portal Anggota", href: "/", icon: Users },
  { id: "admin", label: "Admin & 8 Direktorat", href: "/admin", icon: Building2 },
  { id: "spi", label: "Pengawas & SPI", href: "/spi", icon: ShieldCheck },
  { id: "logistik", label: "Mitra Logistik", href: "/logistik", icon: Truck },
];

export function AppShell({ user, cartItems, notifications, messages, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { pushToast } = useToast();
  const { reducedMotion } = useSpatialCapabilities();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [msgOpen, setMsgOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  useDrawerDepth(cartOpen || helpOpen || mobileMenuOpen);

  // Global search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<{
    products: { id: string; name: string; retailPrice: number; category: string }[];
    projects: { id: string; title: string; sector: string; targetAmount: number; collectedAmount: number }[];
    programs: { id: string; title: string; dateLabel: string }[];
    transactions: { id: string; title: string; amount: number; referenceCode: string }[];
  } | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Checkout inside cart drawer
  const [checkoutAddress, setCheckoutAddress] = useState("Jl. Tebet Raya No. 44, Jakarta Selatan, DKI Jakarta");
  const [checkoutMethod, setCheckoutMethod] = useState<"VA_MANDIRI" | "VA_BCA" | "QRIS" | "TABUNGAN_ANGGOTA">("VA_MANDIRI");
  const [checkoutIdempotencyKey, setCheckoutIdempotencyKey] = useState("");
  const lastCartFingerprintRef = useRef("");
  const [checkingOut, setCheckingOut] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);

  const unreadNotifs = notifications.filter((n) => !n.isRead).length;
  const unreadMsgs = messages.filter((m) => !m.isRead).length;
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartFingerprint = cartItems
    .map((item) => `${item.product.id}:${item.quantity}`)
    .sort()
    .join("|");
  const cartSubtotal = cartItems.reduce((sum, item) => {
    const unit =
      item.quantity >= item.product.minWholesaleQty
        ? item.product.wholesalePrice
        : getEffectiveRetailPrice(item.product.retailPrice, item.product.discountPercent);
    return sum + unit * item.quantity;
  }, 0);

  // Stabilize checkout idempotency key per cart session; regenerate only after cart change or completed order
  useEffect(() => {
    if (cartItems.length === 0) {
      if (checkoutIdempotencyKey) {
        setCheckoutIdempotencyKey("");
      }
      lastCartFingerprintRef.current = "";
      return;
    }
    if (!checkoutIdempotencyKey || lastCartFingerprintRef.current !== cartFingerprint) {
      lastCartFingerprintRef.current = cartFingerprint;
      setCheckoutIdempotencyKey(`chk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
    }
  }, [cartFingerprint, cartItems.length, checkoutIdempotencyKey]);

  // Keyboard shortcut Ctrl+K / Cmd+K for Global Search & Escape to close overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
        setMsgOpen(false);
        setProfileOpen(false);
        setCartOpen(false);
        setMobileMenuOpen(false);
        setHelpOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Debounced search (260ms)
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
        }
      } finally {
        setSearchLoading(false);
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  async function handleSwitchAccount(email: string, portal: PortalId, targetHref: string) {
    setSwitchingRole(true);
    try {
      const res = await fetch("/api/auth/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, portal }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Gagal berpindah portal", description: data.error });
        return;
      }
      setProfileOpen(false);
      setMobileMenuOpen(false);
      pushToast({
        type: "success",
        title: `Aktif sebagai ${data.user.fullName}`,
        description: `Membuka Portal ${portal.toUpperCase()}`,
      });
      router.push(targetHref);
      router.refresh();
    } finally {
      setSwitchingRole(false);
    }
  }

  async function handleMarkRead(target: "notifications" | "messages") {
    await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target }),
    });
    router.refresh();
  }

  async function handleUpdateCartQty(productId: string, quantity: number) {
    const res = await fetch("/api/marketplace/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity }),
    });
    if (res.ok) {
      router.refresh();
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (checkingOut) return;
    const activeKey =
      checkoutIdempotencyKey || `chk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    if (!checkoutIdempotencyKey) {
      setCheckoutIdempotencyKey(activeKey);
    }
    setCheckingOut(true);
    try {
      const res = await fetch("/api/marketplace/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: activeKey,
          shippingAddress: checkoutAddress,
          paymentMethod: checkoutMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Checkout Gagal", description: data.error });
        return;
      }
      setCheckoutIdempotencyKey("");
      lastCartFingerprintRef.current = "";
      setCartOpen(false);
      pushToast({
        type: "success",
        title: `Pesanan ${data.order.orderNumber} Berhasil Dibuat`,
        description: `Masuk Tahap 1 Kontrol Transaksi (PO). Anda memperoleh +${data.pointsEarned} Poin Investasi.`,
      });
      router.refresh();
    } finally {
      setCheckingOut(false);
    }
  }

  const isPortalRoute =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/spi") ||
    pathname.startsWith("/logistik");

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between overflow-y-auto">
      <div>
        {/* White Brand Header Block with Official KODRATI Logo — Exact Gambar 1 & Gambar 2 Contract */}
        <div className="flex items-center justify-between rounded-br-[24px] bg-white px-4 py-3 shadow-sm">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex flex-1 items-center justify-center"
          >
            <BrandLogo variant="sidebar" />
          </Link>
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Tutup menu navigasi"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Primary 9 Navigation Items — Clean & Tight Rhythm (Zero Extra Sidebar Clutter) */}
        <LayoutGroup id={isMobile ? "mobile-sidebar-nav" : "desktop-sidebar-nav"}>
          <nav aria-label="Navigasi Utama Portal Anggota" className="mt-3.5 space-y-0.5 px-3">
            {MEMBER_NAV.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex min-h-[40px] items-center gap-3 rounded-xl px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-150 ${
                    active ? "font-semibold text-white" : "text-slate-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={isMobile ? "sidebar-active-pill-mobile" : "sidebar-active-pill"}
                      transition={
                        reducedMotion
                          ? { duration: 0.01 }
                          : { type: "spring", stiffness: 360, damping: 32 }
                      }
                      className="kodrati-nav-active absolute inset-0 rounded-xl"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={`relative z-10 h-[18px] w-[18px] shrink-0 transition-transform group-hover:scale-105 ${
                      active ? "text-white" : "text-slate-300 group-hover:text-white"
                    }`}
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                  <span className="relative z-10 truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </LayoutGroup>
      </div>

      {/* Bottom Help Card + Full-Bleed Indonesian Community Cultural Banner (Exact Gambar 2) */}
      <div className="mt-4 space-y-3">
        <div className="px-3">
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="flex w-full items-center gap-3 rounded-xl border border-white/12 bg-white/10 p-3 text-left transition hover:bg-white/15"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white">
              <Headphones className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white">Pusat Bantuan</p>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                Hubungi kami untuk informasi atau bantuan.
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
          </button>
        </div>

        <div className="relative aspect-[4/3.5] w-full overflow-hidden">
          <img
            src="/images/sidebar-community.jpg"
            alt="Komunitas Anggota Koperasi KODRATI bersama Bendera Merah Putih"
            className="kodrati-photo-vivid h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0 flex flex-col justify-end p-3.5"
            style={{
              background:
                "linear-gradient(180deg, rgba(10,34,64,0) 0%, rgba(10,34,64,0) 52%, rgba(10,34,64,0.88) 100%)",
            }}
          >
            <p className="text-[11px] font-extrabold tracking-wide text-white">
              KOPERASI KODRATI
            </p>
            <p className="mt-0.5 text-[11px] font-medium leading-snug text-slate-100">
              Kekuatan Anggota untuk Kesejahteraan Bersama
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-kodrati-canvas">
      {/* Desktop Fixed Navy Sidebar (244px exact contract) */}
      <aside className="kodrati-sidebar fixed inset-y-0 left-0 z-30 hidden w-[244px] shrink-0 border-r border-kodrati-navy-hover lg:block">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileMenuOpen && (
        <PortalOverlay>
          <div className="fixed inset-0 z-[100] flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu Navigasi">
            <div
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="kodrati-sidebar relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
              {renderSidebarContent(true)}
            </aside>
          </div>
        </PortalOverlay>
      )}

      {/* Main Content Area */}
      <div className="kodrati-drawer-depth-target flex min-w-0 flex-1 flex-col lg:pl-[244px]">
        {/* Top Sticky Header Bar with Frosted Glass Blur (z-40 above Sidebar z-30 & KPI z-20) */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-1.5 border-b border-slate-200/85 bg-white/90 px-2.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] backdrop-blur-xl sm:gap-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Global Search Pill */}
            <div className="relative min-w-0 flex-1 sm:max-w-md">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 sm:left-3.5"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Cari produk, program, investasi..."
                aria-label="Pencarian global KODRATI"
                className="h-10 w-full min-w-0 rounded-full border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-kodrati-blue focus:bg-white focus:outline-none sm:pr-14 sm:pl-10"
              />
              <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 sm:inline-block">
                Ctrl K
              </kbd>

              {/* Global Search Popover — Full-width inset on mobile so it never clips! */}
              {searchOpen && searchQuery.trim().length >= 2 && (
                <div className="fixed inset-x-3 top-[68px] z-50 max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl sm:absolute sm:inset-x-auto sm:top-12 sm:right-0 sm:left-0">
                  {searchLoading ? (
                    <div className="flex items-center gap-2 p-3 text-xs text-slate-500">
                      <Loader2 className="h-4 w-4 animate-spin text-kodrati-blue" />
                      Mencari di seluruh ekosistem KODRATI...
                    </div>
                  ) : searchResults &&
                    searchResults.products.length === 0 &&
                    searchResults.projects.length === 0 &&
                    searchResults.programs.length === 0 &&
                    searchResults.transactions.length === 0 ? (
                    <p className="p-3 text-xs text-slate-500">
                      Tidak ditemukan hasil untuk &ldquo;{searchQuery}&rdquo;. Coba kata kunci seperti Kopi, Panel Surya, atau Pelatihan.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {searchResults?.products && searchResults.products.length > 0 && (
                        <div>
                          <p className="px-2 pb-1 text-[11px] font-bold text-slate-500">
                            Marketplace UMKM
                          </p>
                          {searchResults.products.map((p) => (
                            <Link
                              key={p.id}
                              href={`/marketplace?q=${encodeURIComponent(p.name)}`}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-slate-50"
                            >
                              <span className="font-semibold text-slate-900">{p.name}</span>
                              <span className="tabular-nums font-bold text-kodrati-crimson">
                                {formatRupiah(p.retailPrice)}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                      {searchResults?.projects && searchResults.projects.length > 0 && (
                        <div>
                          <p className="px-2 pb-1 text-[11px] font-bold text-slate-500">
                            Crowdfunding Proyek Produktif
                          </p>
                          {searchResults.projects.map((pr) => (
                            <Link
                              key={pr.id}
                              href="/crowdfunding"
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-slate-50"
                            >
                              <span className="font-semibold text-slate-900">{pr.title}</span>
                              <span className="tabular-nums font-semibold text-kodrati-amber">
                                {Math.round((pr.collectedAmount / Math.max(pr.targetAmount, 1)) * 100)}%
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                      {searchResults?.programs && searchResults.programs.length > 0 && (
                        <div>
                          <p className="px-2 pb-1 text-[11px] font-bold text-slate-500">
                            Program & Kegiatan
                          </p>
                          {searchResults.programs.map((ev) => (
                            <Link
                              key={ev.id}
                              href="/program"
                              onClick={() => setSearchOpen(false)}
                              className="block rounded-xl px-2.5 py-2 text-xs hover:bg-slate-50"
                            >
                              <p className="font-semibold text-slate-900">{ev.title}</p>
                              <p className="text-[11px] text-slate-500">{ev.dateLabel}</p>
                            </Link>
                          ))}
                        </div>
                      )}
                      {searchResults?.transactions && searchResults.transactions.length > 0 && (
                        <div>
                          <p className="px-2 pb-1 text-[11px] font-bold text-slate-500">
                            Riwayat Transaksi
                          </p>
                          {searchResults.transactions.map((t) => (
                            <Link
                              key={t.id}
                              href="/transaksi"
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-slate-50"
                            >
                              <span className="font-semibold text-slate-900">{t.title}</span>
                              <span className="tabular-nums text-slate-600">{t.referenceCode}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Click-outside backdrop when any topbar popover is open */}
          {(notifOpen || msgOpen || profileOpen || (searchOpen && searchQuery.trim().length >= 2)) && (
            <div
              aria-hidden="true"
              className="fixed inset-0 z-30 bg-slate-950/15 sm:bg-transparent"
              onClick={() => {
                setNotifOpen(false);
                setMsgOpen(false);
                setProfileOpen(false);
                setSearchOpen(false);
              }}
            />
          )}

          {/* Right Header Controls */}
          <div className="relative z-40 flex shrink-0 items-center gap-0.5 sm:gap-2">
            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label={`Notifikasi (${unreadNotifs} belum dibaca)`}
                aria-expanded={notifOpen}
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setMsgOpen(false);
                  setProfileOpen(false);
                  setSearchOpen(false);
                }}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:h-11 sm:w-11"
              >
                <Bell className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
                {unreadNotifs > 0 && (
                  <span className="tabular-nums absolute top-1 right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-kodrati-crimson px-1 text-[10px] font-bold text-white ring-2 ring-white sm:top-1.5 sm:right-1.5">
                    {unreadNotifs}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="fixed inset-x-3 top-[68px] z-50 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-80">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h2 className="text-sm font-bold text-slate-900">Notifikasi</h2>
                    {unreadNotifs > 0 && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead("notifications")}
                        className="text-xs font-semibold text-kodrati-blue hover:underline"
                      >
                        Tandai semua dibaca
                      </button>
                    )}
                  </div>
                  <div className="mt-2 max-h-72 space-y-1.5 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">Belum ada notifikasi.</p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.link || "/"}
                          onClick={() => setNotifOpen(false)}
                          className={`block rounded-xl p-2.5 text-xs transition hover:bg-slate-50 ${
                            !n.isRead ? "bg-blue-50/60" : ""
                          }`}
                        >
                          <p className="font-bold text-slate-900">{n.title}</p>
                          <p className="mt-0.5 leading-relaxed text-slate-600">{n.body}</p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Cart Button */}
            <button
              type="button"
              aria-label={`Keranjang Marketplace (${cartCount} item)`}
              onClick={() => {
                setCartOpen(true);
                setNotifOpen(false);
                setMsgOpen(false);
                setProfileOpen(false);
                setSearchOpen(false);
              }}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:h-11 sm:w-11"
            >
              <ShoppingCart className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
              {cartCount > 0 && (
                <span className="tabular-nums absolute top-1 right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-kodrati-crimson px-1 text-[10px] font-bold text-white ring-2 ring-white sm:top-1.5 sm:right-1.5">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Messages */}
            <div className="relative">
              <button
                type="button"
                aria-label={`Pesan (${unreadMsgs} belum dibaca)`}
                aria-expanded={msgOpen}
                onClick={() => {
                  setMsgOpen((v) => !v);
                  setNotifOpen(false);
                  setProfileOpen(false);
                  setSearchOpen(false);
                }}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:h-11 sm:w-11"
              >
                <MessageSquare className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
                {unreadMsgs > 0 && (
                  <span className="tabular-nums absolute top-1 right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-kodrati-crimson px-1 text-[10px] font-bold text-white ring-2 ring-white sm:top-1.5 sm:right-1.5">
                    {unreadMsgs}
                  </span>
                )}
              </button>

              {msgOpen && (
                <div className="fixed inset-x-3 top-[68px] z-50 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-80">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h2 className="text-sm font-bold text-slate-900">Pesan & Komunikasi</h2>
                    {unreadMsgs > 0 && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead("messages")}
                        className="text-xs font-semibold text-kodrati-blue hover:underline"
                      >
                        Tandai dibaca
                      </button>
                    )}
                  </div>
                  <div className="mt-2 max-h-72 space-y-2 overflow-y-auto">
                    {messages.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">Belum ada pesan masuk.</p>
                    ) : (
                      messages.map((m) => (
                        <div
                          key={m.id}
                          className={`rounded-xl border p-2.5 text-xs ${
                            !m.isRead ? "border-blue-100 bg-blue-50/50" : "border-slate-100"
                          }`}
                        >
                          <p className="font-bold text-slate-900">{m.senderName}</p>
                          <p className="mt-0.5 font-semibold text-kodrati-navy">{m.subject}</p>
                          <p className="mt-1 leading-relaxed text-slate-600">{m.body}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="mx-1 hidden h-7 w-px bg-slate-200 sm:block" aria-hidden="true" />

            {/* Profile & Demo Switcher Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={profileOpen}
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                  setMsgOpen(false);
                  setSearchOpen(false);
                }}
                className="flex min-h-[40px] items-center gap-2 rounded-xl px-1 py-1 text-left transition hover:bg-slate-100 sm:min-h-[44px] sm:gap-2.5 sm:px-2"
              >
                <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border-2 border-slate-200 bg-slate-100 shadow-xs">
                  <img
                    src="/images/avatar-oza.jpg"
                    alt={`Foto profil ${user.fullName}`}
                    className="kodrati-photo-vivid h-full w-full object-cover object-top"
                  />
                </div>
                <div className="hidden min-w-0 sm:block">
                  <p className="truncate text-sm font-bold leading-tight text-slate-900">
                    {user.fullName}
                  </p>
                  <p className="truncate text-[11px] font-medium text-slate-500">
                    Anggota Aktif
                  </p>
                </div>
                <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" aria-hidden="true" />
              </button>

              {profileOpen && (
                <div className="fixed inset-x-3 top-[68px] z-50 max-h-[78dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-80">
                  <div className="border-b border-slate-100 pb-2.5">
                    <p className="text-sm font-bold text-slate-900">{user.fullName}</p>
                    <p className="tabular-nums text-xs text-slate-500">
                      {user.memberNumber} • {user.regionalUnitName}
                    </p>
                  </div>

                  <div className="mt-2 space-y-1">
                    <Link
                      href="/profil"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <span>Profil, e-KTA & Privasi UU PDP</span>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                    </Link>
                  </div>

                  {/* Quick 4-Portal Switcher inside Profile Dropdown (keeps Sidebar clean!) */}
                  <div className="mt-2.5 border-t border-slate-100 pt-2.5">
                    <p className="px-2 pb-1.5 text-[11px] font-bold text-slate-500">
                      Akses 4 Portal KODRATI
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {PORTAL_LINKS.map((p) => {
                        const Icon = p.icon;
                        const allowed = user.allowedPortals.includes(p.id);
                        const isCurrent =
                          (p.id === "anggota" && !isPortalRoute) ||
                          (p.id !== "anggota" && pathname.startsWith(p.href));
                        return (
                          <button
                            key={p.id}
                            type="button"
                            disabled={switchingRole}
                            onClick={() => {
                              if (allowed) {
                                setProfileOpen(false);
                                router.push(p.href);
                              } else {
                                const targetDemo = DEMO_PROFILES.find((d) => d.portal === p.id);
                                if (targetDemo) {
                                  handleSwitchAccount(targetDemo.email, p.id, p.href);
                                }
                              }
                            }}
                            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-[11px] font-bold transition ${
                              isCurrent
                                ? "border-kodrati-blue bg-blue-50 text-kodrati-navy"
                                : "border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0 text-kodrati-blue" aria-hidden="true" />
                            <span className="truncate">{p.label.replace("Portal ", "")}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Demo Role Switcher (4 Portals) */}
                  <div className="mt-3 border-t border-slate-100 pt-2.5">
                    <p className="px-2 pb-1.5 text-[11px] font-bold text-slate-500">
                      Beralih Akun Demo & Portal (RBAC)
                    </p>
                    <div className="space-y-1">
                      {DEMO_PROFILES.map((demo) => {
                        const isMe = user.email === demo.email;
                        return (
                          <button
                            key={demo.email}
                            type="button"
                            disabled={switchingRole}
                            onClick={() => handleSwitchAccount(demo.email, demo.portal, demo.href)}
                            className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition ${
                              isMe
                                ? "bg-blue-50 font-bold text-kodrati-navy"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="truncate font-semibold">{demo.name}</p>
                              <p className="truncate text-[11px] text-slate-500">{demo.role}</p>
                            </div>
                            {isMe && <Check className="h-4 w-4 shrink-0 text-kodrati-blue" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:pb-10"
        >
          {children}
        </main>
      </div>

      {/* Mobile Flush Bottom Navigation Bar (Zero Content Peeking Underneath) */}
      <nav
        aria-label="Navigasi Cepat Mobile"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200/90 bg-white/96 px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgba(10,34,64,0.08)] backdrop-blur-xl lg:hidden"
      >
        {[
          { href: "/", label: "Beranda", icon: Home },
          { href: "/simpanan", label: "Simpanan", icon: Wallet },
          { href: "/marketplace", label: "Marketplace", icon: Store },
          { href: "/crowdfunding", label: "Proyek", icon: Sprout },
        ].map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold transition active:scale-[0.95] ${
                active ? "bg-blue-50/90 text-kodrati-blue" : "text-slate-600"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold text-slate-600 active:scale-[0.95]"
        >
          <Menu className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          <span>Menu</span>
        </button>
      </nav>

      {/* Slide-Over Shopping Cart & Checkout Drawer */}
      {cartOpen && (
        <PortalOverlay>
          <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-label="Keranjang Belanja Marketplace">
          <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]" onClick={() => setCartOpen(false)} />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Keranjang Marketplace UMKM</h2>
                <p className="text-xs text-slate-500">Produk terkurasi QC Koperasi KODRATI</p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Tutup keranjang"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <ShoppingCart className="h-7 w-7" />
                  </div>
                  <p className="mt-4 text-sm font-bold text-slate-900">Keranjang Anda masih kosong</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Dukung produk unggulan anggota UMKM dan kumpulkan Poin Investasi.
                  </p>
                  <Link
                    href="/marketplace"
                    onClick={() => setCartOpen(false)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-kodrati-crimson px-4 py-2.5 text-xs font-bold text-white hover:bg-kodrati-crimson-hover"
                  >
                    Jelajahi Produk UMKM
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item) => {
                    const isWholesale = item.quantity >= item.product.minWholesaleQty;
                    const price = isWholesale
                      ? item.product.wholesalePrice
                      : getEffectiveRetailPrice(item.product.retailPrice, item.product.discountPercent);
                    return (
                      <div
                        key={item.id}
                        className="flex gap-3 rounded-xl border border-slate-200 p-3"
                      >
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="h-16 w-16 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-slate-900">{item.product.name}</p>
                          <p className="tabular-nums text-xs font-bold text-kodrati-crimson">
                            {formatRupiah(price)} / {item.product.unit}
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-lg border border-slate-200">
                              <button
                                type="button"
                                aria-label="Kurangi jumlah"
                                onClick={() => handleUpdateCartQty(item.product.id, item.quantity - 1)}
                                className="h-8 w-8 text-sm font-bold text-slate-700 hover:bg-slate-50"
                              >
                                −
                              </button>
                              <span className="tabular-nums w-8 text-center text-xs font-bold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Tambah jumlah"
                                onClick={() => handleUpdateCartQty(item.product.id, item.quantity + 1)}
                                className="h-8 w-8 text-sm font-bold text-slate-700 hover:bg-slate-50"
                              >
                                +
                              </button>
                            </div>
                            <button
                              type="button"
                              aria-label="Hapus produk dari keranjang"
                              onClick={() => handleUpdateCartQty(item.product.id, 0)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <form id="cart-checkout-form" onSubmit={handleCheckout} className="mt-5 space-y-3 border-t border-slate-200 pt-4">
                    <div>
                      <label htmlFor="cart-address" className="block text-xs font-bold text-slate-700">
                        Alamat Pengiriman (Mitra Logistik KODRATI)
                      </label>
                      <textarea
                        id="cart-address"
                        rows={2}
                        required
                        value={checkoutAddress}
                        onChange={(e) => setCheckoutAddress(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm text-slate-900 focus:border-kodrati-blue focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="cart-pay-method" className="block text-xs font-bold text-slate-700">
                        Kanal Pembayaran (Payment Gateway Berizin)
                      </label>
                      <select
                        id="cart-pay-method"
                        value={checkoutMethod}
                        onChange={(e) => setCheckoutMethod(e.target.value as typeof checkoutMethod)}
                        className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-900 focus:border-kodrati-blue focus:outline-none"
                      >
                        <option value="VA_MANDIRI">Virtual Account Bank Mandiri</option>
                        <option value="VA_BCA">Virtual Account Bank BCA</option>
                        <option value="QRIS">QRIS Terverifikasi</option>
                        <option value="TABUNGAN_ANGGOTA">Pos Tabungan Anggota (Internal)</option>
                      </select>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="border-t border-slate-200 bg-slate-50 p-5">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal Produk</span>
                    <span className="tabular-nums font-semibold">{formatRupiah(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Pengiriman Mitra Logistik KODRATI</span>
                    <span className="tabular-nums font-semibold">{formatRupiah(18000)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
                    <span>Total Pembayaran</span>
                    <span className="tabular-nums text-kodrati-crimson">{formatRupiah(cartSubtotal + 18000)}</span>
                  </div>
                </div>
                <button
                  type="submit"
                  form="cart-checkout-form"
                  disabled={checkingOut}
                  className="mt-3.5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-kodrati-crimson text-sm font-bold text-white transition hover:bg-kodrati-crimson-hover disabled:opacity-60"
                >
                  {checkingOut ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Memproses Pesanan...
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      Bayar & Buat Pesanan (PO)
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
        </PortalOverlay>
      )}

      {/* Pusat Bantuan Slide-Over Drawer */}
      {helpOpen && (
        <PortalOverlay>
          <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-label="Pusat Bantuan KODRATI">
          <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]" onClick={() => setHelpOpen(false)} />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-kodrati-navy text-white">
                  <Headphones className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Pusat Bantuan KODRATI</h2>
                  <p className="text-xs text-slate-500">Direktorat Keanggotaan, SDM & Layanan</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Tutup pusat bantuan"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 space-y-4 overflow-y-auto text-sm text-slate-700">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-bold text-slate-900">Kantor Pusat KODRATI (Nasional)</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Jl. Sultan Agung No. 9, RT.1/RW.1, Guntur, Kecamatan Setiabudi, Kota Jakarta Selatan, DKI Jakarta 12980
                </p>
                <p className="mt-2 text-xs font-semibold text-kodrati-navy">
                  Layanan Anggota: (021) 8370-2026 • layanan@kodrati.id
                </p>
              </div>
              <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                <p className="text-xs font-bold text-kodrati-navy">Kepatuhan Regulasi & Perlindungan Anggota</p>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
                  <li>KODRATI beroperasi sebagai Koperasi Pemasaran Multi Pihak sesuai Permenkop UKM No. 8/2021 & No. 8/2023 (tanpa USP).</li>
                  <li>Seluruh setoran & penarikan diproses melalui Virtual Account Bank / Payment Gateway berizin (bukan PJP).</li>
                  <li>Pengaduan Pelindungan Data Pribadi (UU PDP No. 27/2022) tersedia di menu Profil & Pengaturan.</li>
                </ul>
              </div>
              <Link
                href="/profil"
                onClick={() => setHelpOpen(false)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-kodrati-navy text-xs font-bold text-white hover:bg-kodrati-navy-hover"
              >
                Buka Layanan Privasi & Struktur Lembaga
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
        </PortalOverlay>
      )}
    </div>
  );
}
