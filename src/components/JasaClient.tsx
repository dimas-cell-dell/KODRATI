"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Loader2,
  X,
  Info,
  Clock,
  Sparkles,
  FileCheck2,
} from "lucide-react";
import { SERVICE_DISCLAIMER_TEXT, SERVICE_ORDER_STAGES } from "@/lib/domain";
import { formatDateID, formatRupiah } from "@/lib/format";
import { useToast } from "./ToastProvider";
import { PortalOverlay } from "./spatial/PortalOverlay";
import { EvidencePhotoField } from "./EvidencePhotoField";

interface ServiceItem {
  id: string;
  code: string;
  title: string;
  category: string;
  description: string;
  price: number | null;
  priceLabel: string;
  storeTier: string;
  commissionRate: number;
  providerId: string;
  providerName: string;
  providerGroupCode: string;
  regionalUnitName: string;
  licenseType: string;
  licenseNumber: string;
  isPpiuVerified: boolean;
  verificationStatus: string;
  verificationNote: string | null;
}

interface ServiceOrderItem {
  id: string;
  orderCode: string;
  serviceTitle: string;
  serviceCategory: string;
  storeTier: string;
  providerName: string;
  amount: number;
  commissionAmount: number;
  isInquiryOnly: boolean;
  status: string;
  notes: string | null;
  createdAt: string;
}

interface JasaClientProps {
  currentUserId: string;
  services: ServiceItem[];
  myServiceOrders: ServiceOrderItem[];
}

const JASA_PILLS = [
  { key: "ALL", label: "Semua" },
  { key: "TRAVEL", label: "Travel" },
  { key: "EO", label: "EO" },
  { key: "BIMBEL", label: "Bimbel" },
  { key: "LAINNYA", label: "Lainnya" },
];

export function JasaClient({
  currentUserId,
  services,
  myServiceOrders,
}: JasaClientProps) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [category, setCategory] = useState("TRAVEL");
  const [showRegister, setShowRegister] = useState(false);

  // Order / Inquiry Modal
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const [orderNotes, setOrderNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"QRIS" | "VA_MANDIRI" | "VA_BCA">("QRIS");
  const [ordering, setOrdering] = useState(false);

  // Register Member Service Form
  const [regTitle, setRegTitle] = useState("");
  const [regCategory, setRegCategory] = useState<"TRAVEL" | "UMROH" | "EO" | "BIMBEL" | "LAINNYA">("TRAVEL");
  const [regTier, setRegTier] = useState<"KOTA" | "PROVINSI" | "NASIONAL">("KOTA");
  const [regPrice, setRegPrice] = useState("450000");
  const [regLicenseType, setRegLicenseType] = useState("NIB & Izin Usaha Jasa");
  const [regLicenseNumber, setRegLicenseNumber] = useState("");
  const [regLicensePhoto, setRegLicensePhoto] = useState("");
  const [regLicensePhotoName, setRegLicensePhotoName] = useState("");
  const [regDesc, setRegDesc] = useState("");
  const [regPpiuConfirmed, setRegPpiuConfirmed] = useState(false);
  const [submittingReg, setSubmittingReg] = useState(false);

  // Match Slide 44: "Travel" tab displays both Travel and Umroh (PPIU) together!
  const publishedServices = useMemo(
    () =>
      services.filter((s) => {
        if (s.verificationStatus !== "TERVERIFIKASI") return false;
        if (category === "ALL") return true;
        if (category === "TRAVEL") return s.category === "TRAVEL" || s.category === "UMROH";
        return s.category === category;
      }),
    [services, category]
  );

  const mySubmittedServices = services.filter((s) => s.providerId === currentUserId);

  async function handleOrderSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeService || ordering) return;
    setOrdering(true);
    try {
      const res = await fetch("/api/services/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: `svc-${activeService.id}-${Date.now()}`,
          serviceId: activeService.id,
          notes: orderNotes,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Gagal Memproses Jasa", description: data.error });
        return;
      }
      if (data.isInquiryOnly) {
        pushToast({
          type: "success",
          title: `Permintaan Info ${data.serviceOrder.orderCode} Tercatat`,
          description: "Mitra PPIU berizin akan menghubungi Anda langsung.",
        });
      } else {
        const nextShu = data.newShuEstimate?.totalEstimatedSHU;
        pushToast({
          type: "success",
          title: `Pesanan Jasa ${data.serviceOrder.orderCode} Tercatat!`,
          description: nextShu
            ? `Perkiraan SHU Anda kini ${formatRupiah(nextShu)}.`
            : "Pesanan diteruskan ke penyedia jasa.",
        });
      }
      setActiveService(null);
      setOrderNotes("");
      router.refresh();
    } finally {
      setOrdering(false);
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingReg(true);
    try {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: regTitle,
          category: regCategory,
          storeTier: regCategory === "UMROH" ? "NASIONAL" : regTier,
          price: regCategory === "UMROH" ? null : Number(regPrice),
          licenseType: regLicenseType,
          licenseNumber: regLicenseNumber,
          licenseDocUrl: regLicensePhoto || null,
          description: regDesc,
          isPpiuConfirmed: regCategory === "UMROH" ? regPpiuConfirmed : false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Pendaftaran Jasa Gagal", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title: `Profil Jasa ${data.service.code} Dikirim`,
        description: "Menunggu verifikasi izin oleh Pengelola Kota.",
      });
      setRegTitle("");
      setRegLicenseNumber("");
      setRegDesc("");
      setRegLicensePhoto("");
      setRegLicensePhotoName("");
      setShowRegister(false);
      router.refresh();
    } finally {
      setSubmittingReg(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Crisp Heading (Exact Slide 44 — No verbose subtitle!) */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold tracking-tight text-kodrati-navy sm:text-2xl">
          Jasa milik anggota
        </h1>
        <button
          type="button"
          onClick={() => setShowRegister((v) => !v)}
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl bg-kodrati-navy px-3 text-xs font-bold text-white hover:bg-kodrati-navy-hover"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Daftar jasa
        </button>
      </div>

      {/* Category Pill Tabs (Exact Slide 44 — Scroll-safe on 390px!) */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
        {JASA_PILLS.map((c) => {
          const active = category === c.key;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategory(c.key)}
              className={`h-9 shrink-0 rounded-xl px-4 text-xs font-extrabold transition ${
                active
                  ? "bg-kodrati-navy text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Register Service Form (Expandable) */}
      {showRegister && (
        <section className="kodrati-card space-y-4 border-kodrati-blue/30 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-kodrati-navy">Daftarkan Profil Jasa Anggota</h2>
            <button
              type="button"
              onClick={() => setShowRegister(false)}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleRegisterSubmit} className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <div className="space-y-3">
              <div>
                <label htmlFor="svc-title" className="block text-xs font-bold text-slate-700">
                  Nama layanan jasa *
                </label>
                <input
                  id="svc-title"
                  required
                  value={regTitle}
                  onChange={(e) => setRegTitle(e.target.value)}
                  placeholder="Misal: Wisata Edukasi Agro Bandung"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="svc-cat" className="block text-xs font-bold text-slate-700">
                    Kategori *
                  </label>
                  <select
                    id="svc-cat"
                    value={regCategory}
                    onChange={(e) => setRegCategory(e.target.value as typeof regCategory)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                  >
                    <option value="TRAVEL">Travel</option>
                    <option value="UMROH">Umroh (Mitra PPIU)</option>
                    <option value="EO">Event Organizer (EO)</option>
                    <option value="BIMBEL">Bimbel</option>
                    <option value="LAINNYA">Lainnya</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="svc-tier" className="block text-xs font-bold text-slate-700">
                    Cakupan
                  </label>
                  <select
                    id="svc-tier"
                    disabled={regCategory === "UMROH"}
                    value={regCategory === "UMROH" ? "NASIONAL" : regTier}
                    onChange={(e) => setRegTier(e.target.value as typeof regTier)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs disabled:bg-slate-100"
                  >
                    <option value="KOTA">Kota</option>
                    <option value="PROVINSI">Provinsi</option>
                    <option value="NASIONAL">Nasional</option>
                  </select>
                </div>
              </div>

              {regCategory !== "UMROH" && (
                <div>
                  <label htmlFor="svc-price" className="block text-xs font-bold text-slate-700">
                    Tarif (Rp)
                  </label>
                  <input
                    id="svc-price"
                    type="number"
                    min={10000}
                    value={regPrice}
                    onChange={(e) => setRegPrice(e.target.value)}
                    className="tabular-nums mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="svc-lic-type" className="block text-xs font-bold text-slate-700">
                    Jenis izin *
                  </label>
                  <input
                    id="svc-lic-type"
                    required
                    value={regLicenseType}
                    onChange={(e) => setRegLicenseType(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="svc-lic-no" className="block text-xs font-bold text-slate-700">
                    Nomor izin *
                  </label>
                  <input
                    id="svc-lic-no"
                    required
                    value={regLicenseNumber}
                    onChange={(e) => setRegLicenseNumber(e.target.value)}
                    placeholder="NIB / BPW / PPIU"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                  />
                </div>
              </div>

              {regCategory === "UMROH" && (
                <label className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                  <input
                    type="checkbox"
                    checked={regPpiuConfirmed}
                    onChange={(e) => setRegPpiuConfirmed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-kodrati-navy"
                  />
                  <span>Bekerja sama resmi dengan mitra PPIU berizin Kemenag RI.</span>
                </label>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="svc-desc" className="block text-xs font-bold text-slate-700">
                  Deskripsi layanan *
                </label>
                <textarea
                  id="svc-desc"
                  rows={3}
                  required
                  value={regDesc}
                  onChange={(e) => setRegDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                />
              </div>

              <EvidencePhotoField
                label="Unggah Foto Dokumen Izin Usaha (Opsional)"
                hint="Format JPG/PNG/WEBP — diperiksa Pengelola Kota."
                photoUrl={regLicensePhoto}
                photoName={regLicensePhotoName}
                onChange={({ photoUrl, photoName }) => {
                  setRegLicensePhoto(photoUrl);
                  setRegLicensePhotoName(photoName);
                }}
              />

              <button
                type="submit"
                disabled={submittingReg}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-kodrati-crimson text-xs font-extrabold text-white hover:bg-kodrati-crimson-hover disabled:opacity-60"
              >
                {submittingReg ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileCheck2 className="h-4 w-4" />}
                Kirim untuk Verifikasi Izin
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Service Cards (Exact Slide 44 Clean Structure) */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {publishedServices.map((svc) => {
          const isUmroh = svc.category === "UMROH";
          return (
            <article
              key={svc.id}
              className="kodrati-card flex h-full flex-col justify-between p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-extrabold leading-snug text-kodrati-navy sm:text-base">
                    {svc.title}
                  </h2>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700">
                    {isUmroh ? "Khusus mitra PPIU" : "Izin diperiksa"}
                  </span>
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  {isUmroh
                    ? "Lewat mitra PPIU berizin"
                    : `Anggota ${svc.providerGroupCode}, ${svc.providerName}`}
                </p>
                <p className="mt-2 hidden text-xs leading-relaxed text-slate-600 lg:block">
                  {svc.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="tabular-nums text-sm font-extrabold text-kodrati-crimson">
                  {svc.priceLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveService(svc)}
                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl bg-kodrati-navy px-4 text-xs font-extrabold text-white transition hover:bg-kodrati-navy-hover active:scale-[0.97]"
                >
                  {isUmroh ? "Minta info" : "Pesan"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Punya Usaha Jasa? Card (Exact Slide 44!) */}
      <div className="kodrati-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="max-w-xl">
          <p className="text-sm font-extrabold text-kodrati-navy">Punya usaha jasa?</p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
            Daftarkan lewat Cabang Kota. Koperasi memeriksa izin, lalu menampilkan jasa Anda dan memperoleh komisi.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowRegister(true)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-extrabold text-kodrati-navy hover:bg-slate-100"
        >
          Daftarkan jasa
        </button>
      </div>

      {/* Pesanan Jasa Saya */}
      {myServiceOrders.length > 0 && (
        <section className="kodrati-card p-4 sm:p-5">
          <h2 className="text-sm font-extrabold text-kodrati-navy">
            Pesanan jasa saya ({myServiceOrders.length})
          </h2>
          <div className="mt-3 space-y-2.5">
            {myServiceOrders.map((ord) => {
              const activeStep =
                SERVICE_ORDER_STAGES.find((s) => s.key === ord.status)?.step ?? 1;
              return (
                <div key={ord.id} className="rounded-xl border border-slate-200 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="tabular-nums text-xs font-extrabold text-kodrati-navy">
                        {ord.orderCode}
                      </span>
                      <p className="text-xs font-bold text-slate-800">{ord.serviceTitle}</p>
                      <p className="text-[11px] text-slate-500">
                        {ord.providerName} • {formatDateID(ord.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="tabular-nums text-xs font-extrabold text-kodrati-crimson">
                        {ord.isInquiryOnly ? "Sesuai paket mitra" : formatRupiah(ord.amount)}
                      </p>
                      <span className="inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-kodrati-blue">
                        {ord.isInquiryOnly ? "Minta info" : ord.status.replaceAll("_", " ")}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-5 gap-1">
                    {SERVICE_ORDER_STAGES.map((st) => {
                      const done = st.step <= activeStep;
                      return (
                        <div key={st.key} className="text-center">
                          <div
                            className={`mx-auto flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                              done ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400"
                            }`}
                          >
                            {st.step}
                          </div>
                          <p className="mt-1 truncate text-[9.5px] font-semibold text-slate-600">
                            {st.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* My Submitted Services Status */}
      {mySubmittedServices.length > 0 && (
        <section className="kodrati-card p-4">
          <h2 className="text-sm font-extrabold text-kodrati-navy">
            Status pendaftaran jasa Anda ({mySubmittedServices.length})
          </h2>
          <div className="mt-2.5 space-y-2">
            {mySubmittedServices.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs"
              >
                <p className="font-bold text-slate-900">
                  {s.code} — {s.title}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-800">
                  <Clock className="h-3 w-3" />
                  {s.verificationStatus.replaceAll("_", " ")}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mandatory Compliance Note */}
      <p className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-500">
        {SERVICE_DISCLAIMER_TEXT}
      </p>

      {/* Order / Umroh Inquiry Modal */}
      {activeService && (
        <PortalOverlay>
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={() => setActiveService(null)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    {activeService.category === "UMROH"
                      ? "Minta Info Paket Umroh (Mitra PPIU)"
                      : "Pesan Jasa Milik Anggota"}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">{activeService.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveService(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleOrderSubmit} className="mt-4 space-y-3.5">
                <div className="rounded-xl bg-slate-50 p-3 text-xs">
                  <p className="font-bold text-slate-900">{activeService.providerName}</p>
                  <p className="mt-0.5 font-extrabold text-kodrati-crimson">{activeService.priceLabel}</p>
                  {activeService.category === "UMROH" ? (
                    <p className="mt-1.5 flex items-start gap-1.5 text-[11px] font-semibold text-amber-800">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      Diteruskan ke mitra PPIU berizin ({activeService.licenseNumber}).
                    </p>
                  ) : (
                    <p className="mt-1.5 flex items-start gap-1.5 text-[11px] font-semibold text-emerald-700">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      Transaksi otomatis menambah Jasa Usaha SHU Anda.
                    </p>
                  )}
                </div>

                {activeService.category !== "UMROH" && (
                  <div>
                    <label htmlFor="jasa-pay" className="block text-xs font-bold text-slate-700">
                      Kanal Pembayaran
                    </label>
                    <select
                      id="jasa-pay"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                    >
                      <option value="QRIS">QRIS Terverifikasi</option>
                      <option value="VA_MANDIRI">Virtual Account Bank Mandiri</option>
                      <option value="VA_BCA">Virtual Account Bank BCA</option>
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="jasa-note" className="block text-xs font-bold text-slate-700">
                    Catatan / Jadwal
                  </label>
                  <textarea
                    id="jasa-note"
                    rows={3}
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Tulis rencana tanggal atau jumlah peserta..."
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={ordering}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-kodrati-crimson text-xs font-extrabold text-white hover:bg-kodrati-crimson-hover disabled:opacity-60"
                >
                  {ordering ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : activeService.category === "UMROH" ? (
                    "Kirim Permintaan Info"
                  ) : (
                    `Konfirmasi Pesanan (${activeService.priceLabel})`
                  )}
                </button>
              </form>
            </div>
          </div>
        </PortalOverlay>
      )}
    </div>
  );
}
