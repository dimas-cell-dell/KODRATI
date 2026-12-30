"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Plus,
  Loader2,
  X,
  Info,
  Clock,
  Sparkles,
  FileCheck2,
} from "lucide-react";
import {
  SERVICE_CATEGORIES,
  SERVICE_DISCLAIMER_TEXT,
  SERVICE_ORDER_STAGES,
} from "@/lib/domain";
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

export function JasaClient({
  currentUserId,
  services,
  myServiceOrders,
}: JasaClientProps) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [category, setCategory] = useState("ALL");
  const [tierFilter, setTierFilter] = useState("ALL");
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

  const publishedServices = useMemo(
    () =>
      services.filter((s) => {
        if (s.verificationStatus !== "TERVERIFIKASI") return false;
        if (category !== "ALL" && s.category !== category) return false;
        if (tierFilter !== "ALL" && s.storeTier !== tierFilter) return false;
        return true;
      }),
    [services, category, tierFilter]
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
          description:
            "Mitra PPIU berizin akan menghubungi Anda langsung untuk rincian paket & akad resmi.",
        });
      } else {
        const nextShu = data.newShuEstimate?.totalEstimatedSHU;
        pushToast({
          type: "success",
          title: `Pesanan Jasa ${data.serviceOrder.orderCode} Tercatat!`,
          description: nextShu
            ? `Komisi jasa masuk pendapatan koperasi. Perkiraan SHU Anda kini ${formatRupiah(nextShu)}.`
            : "Pesanan diteruskan ke anggota penyedia jasa.",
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
        description: "Menunggu verifikasi izin usaha oleh Pengelola Kota sebelum tayang di katalog.",
      });
      setRegTitle("");
      setRegLicenseNumber("");
      setRegDesc("");
      setRegLicensePhoto("");
      setShowRegister(false);
      router.refresh();
    } finally {
      setSubmittingReg(false);
    }
  }

  const tierLabel = (tier: string) =>
    tier === "KOTA"
      ? "Lokal Kota"
      : tier === "PROVINSI"
        ? "Lintas Kota (Provinsi)"
        : "Skala Nasional";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Jasa Milik Anggota KODRATI
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Katalog jasa terverifikasi izin milik anggota (Travel, Umroh khusus mitra PPIU berizin, EO, Bimbel, dan Jasa Lainnya).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowRegister((v) => !v)}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-kodrati-navy px-4 text-xs font-bold text-white shadow-sm hover:bg-kodrati-navy-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {showRegister ? "Tutup Form Pendaftaran" : "Punya Usaha Jasa? Daftarkan"}
        </button>
      </div>

      {/* Mandatory Compliance Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs leading-relaxed text-kodrati-navy">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-kodrati-blue" aria-hidden="true" />
        <div>
          <p className="font-extrabold">Prinsip Kepatuhan Layanan Jasa Anggota & Umroh PPIU</p>
          <p className="mt-0.5 text-slate-700">{SERVICE_DISCLAIMER_TEXT}</p>
        </div>
      </div>

      {/* Register Service Panel ("Punya Usaha Jasa?") */}
      {showRegister && (
        <section className="kodrati-card space-y-4 border-kodrati-blue/30 p-5">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Daftarkan Profil Jasa Milik Anggota
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Alur 5 tahap: 1. Daftar → 2. Verifikasi izin Kota → 3. Tampil di katalog → 4. Dikerjakan anggota → 5. Bagi hasil & catat komisi.
            </p>
          </div>

          <div className="grid grid-cols-5 gap-2 rounded-xl bg-slate-50 p-3 text-center">
            {["1. Daftar", "2. Verifikasi Izin", "3. Tampil Katalog", "4. Dikerjakan", "5. Bagi Hasil SHU"].map(
              (st) => (
                <div key={st} className="rounded-lg bg-white px-2 py-1.5 text-[10.5px] font-bold text-kodrati-navy shadow-xs">
                  {st}
                </div>
              )
            )}
          </div>

          <form onSubmit={handleRegisterSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <div>
                <label htmlFor="svc-title" className="block text-xs font-bold text-slate-700">
                  Nama Layanan Jasa *
                </label>
                <input
                  id="svc-title"
                  required
                  value={regTitle}
                  onChange={(e) => setRegTitle(e.target.value)}
                  placeholder="Misal: Paket Wisata Edukasi Agro Bandung"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="svc-cat" className="block text-xs font-bold text-slate-700">
                    Kategori Jasa *
                  </label>
                  <select
                    id="svc-cat"
                    value={regCategory}
                    onChange={(e) => setRegCategory(e.target.value as typeof regCategory)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs"
                  >
                    <option value="TRAVEL">Travel</option>
                    <option value="UMROH">Umroh (Khusus Mitra PPIU Berizin)</option>
                    <option value="EO">Event Organizer (EO)</option>
                    <option value="BIMBEL">Bimbingan Belajar (Bimbel)</option>
                    <option value="LAINNYA">Jasa Lainnya</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="svc-tier" className="block text-xs font-bold text-slate-700">
                    Cakupan Wilayah
                  </label>
                  <select
                    id="svc-tier"
                    disabled={regCategory === "UMROH"}
                    value={regCategory === "UMROH" ? "NASIONAL" : regTier}
                    onChange={(e) => setRegTier(e.target.value as typeof regTier)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-xs disabled:bg-slate-100"
                  >
                    <option value="KOTA">Lokal Kota</option>
                    <option value="PROVINSI">Lintas Kota (Provinsi)</option>
                    <option value="NASIONAL">Skala Nasional</option>
                  </select>
                </div>
              </div>

              {regCategory !== "UMROH" && (
                <div>
                  <label htmlFor="svc-price" className="block text-xs font-bold text-slate-700">
                    Tarif Layanan (Rp)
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
                    Jenis Izin Usaha *
                  </label>
                  <input
                    id="svc-lic-type"
                    required
                    value={regLicenseType}
                    onChange={(e) => setRegLicenseType(e.target.value)}
                    placeholder="NIB / BPW / PPIU / LKP"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="svc-lic-no" className="block text-xs font-bold text-slate-700">
                    Nomor Izin Resmi *
                  </label>
                  <input
                    id="svc-lic-no"
                    required
                    value={regLicenseNumber}
                    onChange={(e) => setRegLicenseNumber(e.target.value)}
                    placeholder="Misal: NIB-022026..."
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
                  <span>
                    Saya menyatakan layanan Umroh ini bekerja sama resmi dengan{" "}
                    <strong>mitra PPIU berizin Kementerian Agama RI</strong> dan siap diverifikasi Pengelola.
                  </span>
                </label>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="svc-desc" className="block text-xs font-bold text-slate-700">
                  Deskripsi Layanan & Tanggung Jawab Penyelenggara *
                </label>
                <textarea
                  id="svc-desc"
                  rows={3}
                  required
                  value={regDesc}
                  onChange={(e) => setRegDesc(e.target.value)}
                  placeholder="Jelaskan cakupan layanan, jadwal, dan jaminan kualitas..."
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                />
              </div>

              <EvidencePhotoField
                label="Unggah Foto Dokumen Izin Usaha (Opsional / Direkomendasikan)"
                hint="Format JPG/PNG/WEBP — diperiksa oleh Pengelola Kota sebelum tayang."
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
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-kodrati-crimson text-xs font-bold text-white hover:bg-kodrati-crimson-hover disabled:opacity-60"
              >
                {submittingReg ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileCheck2 className="h-4 w-4" />}
                Kirim untuk Verifikasi Izin Pengelola Kota
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Filter Bar */}
      <div className="kodrati-card space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {SERVICE_CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setCategory(c.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  category === c.key
                    ? "bg-kodrati-navy text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter Tingkat Wilayah Jasa"
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700"
          >
            <option value="ALL">Semua Tingkat Wilayah</option>
            <option value="KOTA">Lokal Kota</option>
            <option value="PROVINSI">Lintas Kota (Provinsi)</option>
            <option value="NASIONAL">Skala Nasional</option>
          </select>
        </div>
      </div>

      {/* Published Services Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {publishedServices.map((svc) => {
          const isUmroh = svc.category === "UMROH";
          return (
            <article
              key={svc.id}
              className="kodrati-card kodrati-card-interactive flex h-full flex-col justify-between p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-extrabold text-kodrati-navy">
                    {svc.category} • {tierLabel(svc.storeTier)}
                  </span>
                  {isUmroh ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[10.5px] font-extrabold text-amber-900">
                      <ShieldCheck className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      Khusus mitra PPIU
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-extrabold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Izin diperiksa
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-base font-extrabold leading-snug text-slate-900">
                  {svc.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{svc.description}</p>

                <div className="mt-3 space-y-1 rounded-xl bg-slate-50 p-3 text-[11.5px]">
                  <p className="flex items-center gap-1.5 font-bold text-slate-800">
                    <BriefcaseBusiness className="h-3.5 w-3.5 text-kodrati-blue" aria-hidden="true" />
                    Anggota {svc.providerGroupCode} — {svc.providerName}
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-600">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {svc.regionalUnitName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isUmroh
                      ? `Lewat mitra PPIU berizin (${svc.licenseNumber})`
                      : `${svc.licenseType} (${svc.licenseNumber})`}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                <div>
                  <p className="text-[10.5px] font-semibold text-slate-500">Tarif Layanan</p>
                  <p className="tabular-nums text-sm font-extrabold text-kodrati-crimson">
                    {svc.priceLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveService(svc)}
                  className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-extrabold text-white shadow-sm transition active:scale-[0.97] ${
                    isUmroh
                      ? "bg-kodrati-navy hover:bg-kodrati-navy-hover"
                      : "bg-kodrati-crimson hover:bg-kodrati-crimson-hover"
                  }`}
                >
                  {isUmroh ? "Minta info" : "Pesan"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Pesanan Jasa Saya (5-Stage Progress) */}
      <section className="kodrati-card p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Pesanan Jasa Saya ({myServiceOrders.length})
            </h2>
            <p className="text-xs text-slate-500">
              Progres transparan 5 tahap: Pesanan → Konfirmasi → Dikerjakan → Selesai → Bagi hasil komisi ke SHU.
            </p>
          </div>
        </div>

        {myServiceOrders.length === 0 ? (
          <p className="mt-4 rounded-xl bg-slate-50 py-8 text-center text-xs text-slate-500">
            Belum ada pesanan jasa. Pilih layanan anggota di atas untuk memesan atau meminta info paket Umroh PPIU.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {myServiceOrders.map((ord) => {
              const activeStep =
                SERVICE_ORDER_STAGES.find((s) => s.key === ord.status)?.step ?? 1;
              return (
                <div key={ord.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="tabular-nums text-xs font-extrabold text-kodrati-navy">
                          {ord.orderCode}
                        </span>
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-kodrati-blue">
                          {ord.serviceCategory}
                        </span>
                        {ord.isInquiryOnly && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                            Permintaan Info Mitra PPIU
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-extrabold text-slate-900">{ord.serviceTitle}</p>
                      <p className="text-[11px] text-slate-500">
                        Penyelenggara: {ord.providerName} • {formatDateID(ord.createdAt, true)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="tabular-nums text-sm font-extrabold text-kodrati-navy">
                        {ord.isInquiryOnly ? "Sesuai paket mitra" : formatRupiah(ord.amount)}
                      </p>
                      {!ord.isInquiryOnly && (
                        <p className="tabular-nums text-[11px] font-semibold text-emerald-700">
                          Komisi SHU: {formatRupiah(ord.commissionAmount)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-5 gap-1.5">
                    {SERVICE_ORDER_STAGES.map((st) => {
                      const done = st.step <= activeStep;
                      return (
                        <div key={st.key} className="text-center">
                          <div
                            className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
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
      </section>

      {/* My Submitted Services Status */}
      {mySubmittedServices.length > 0 && (
        <section className="kodrati-card p-5">
          <h2 className="text-base font-extrabold text-slate-900">
            Status Pendaftaran Jasa Anda ({mySubmittedServices.length})
          </h2>
          <div className="mt-3 space-y-2.5">
            {mySubmittedServices.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs"
              >
                <div>
                  <p className="font-extrabold text-slate-900">
                    {s.code} — {s.title}
                  </p>
                  <p className="text-slate-600">
                    {s.licenseType}: {s.licenseNumber}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-extrabold ${
                    s.verificationStatus === "TERVERIFIKASI"
                      ? "bg-emerald-50 text-emerald-700"
                      : s.verificationStatus === "PERLU_PERBAIKAN"
                        ? "bg-rose-50 text-kodrati-crimson"
                        : "bg-amber-50 text-amber-800"
                  }`}
                >
                  <Clock className="h-3 w-3" />
                  {s.verificationStatus.replaceAll("_", " ")}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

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
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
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
                  <p className="mt-0.5 text-slate-600">{activeService.priceLabel}</p>
                  {activeService.category === "UMROH" ? (
                    <p className="mt-1.5 flex items-start gap-1.5 text-[11px] font-semibold text-amber-800">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      Permintaan info ini diteruskan ke mitra PPIU berizin ({activeService.licenseNumber}). Tidak ada pembayaran langsung di tahap ini.
                    </p>
                  ) : (
                    <p className="mt-1.5 flex items-start gap-1.5 text-[11px] font-semibold text-emerald-700">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      Transaksi jasa dicatat untuk perhitungan Jasa Usaha SHU Anda.
                    </p>
                  )}
                </div>

                {activeService.category !== "UMROH" && (
                  <div>
                    <label htmlFor="jasa-pay" className="block text-xs font-bold text-slate-700">
                      Kanal Pembayaran (Penyedia Berizin)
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
                    Catatan / Tanggal yang Diinginkan
                  </label>
                  <textarea
                    id="jasa-note"
                    rows={3}
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder={
                      activeService.category === "UMROH"
                        ? "Contoh: Mohon jadwal keberangkatan bulan Syawal untuk 2 jamaah."
                        : "Contoh: Untuk hari Sabtu pekan depan, mohon konfirmasi jadwal."
                    }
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
                    "Kirim Permintaan Info ke Mitra PPIU"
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
