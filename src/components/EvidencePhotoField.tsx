"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Camera, ImagePlus, Trash2, Upload, X, CheckCircle2, AlertCircle } from "lucide-react";
import { PortalOverlay } from "./spatial/PortalOverlay";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_RAW_BYTES = 8 * 1024 * 1024; // 8 MB before resize
const MAX_WIDTH = 1024;
const JPEG_QUALITY = 0.82;

async function compressImageToDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Gagal membaca berkas foto."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Berkas foto tidak dapat diproses. Gunakan JPG, PNG, atau WEBP."));
    image.src = rawDataUrl;
  });

  const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return rawDataUrl;

  ctx.drawImage(img, 0, 0, targetW, targetH);
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}

interface EvidencePhotoFieldProps {
  label: string;
  hint: string;
  photoUrl: string;
  photoName: string;
  onChange: (next: { photoUrl: string; photoName: string }) => void;
  disabled?: boolean;
}

export function EvidencePhotoField({
  label,
  hint,
  photoUrl,
  photoName,
  onChange,
  disabled = false,
}: EvidencePhotoFieldProps) {
  const inputId = useId();
  const hintId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(file: File | null | undefined) {
    if (!file) return;
    setError(null);

    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Format foto tidak didukung. Wajib gunakan JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > MAX_RAW_BYTES) {
      setError("Ukuran file foto melebihi batas 8 MB. Pilih foto yang lebih kecil.");
      return;
    }

    setProcessing(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      onChange({ photoUrl: compressed, photoName: file.name });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memproses foto bukti.");
    } finally {
      setProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  return (
    <div>
      <label htmlFor={inputId} className="block text-xs font-bold text-slate-700">
        {label}
      </label>
      <p id={hintId} className="mt-0.5 text-[11px] text-slate-500">
        {hint}
      </p>

      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        aria-describedby={hintId}
        disabled={disabled || processing}
        onChange={(e) => handleFileSelect(e.target.files?.[0])}
        className="sr-only"
      />

      {photoUrl ? (
        <div className="mt-2 overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/40 p-2.5">
          <div className="flex items-start gap-3">
            <img
              src={photoUrl}
              alt={`Pratinjau foto bukti: ${photoName || label}`}
              className="h-20 w-24 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
            />
            <div className="min-w-0 flex-1 text-xs">
              <div className="flex items-center gap-1 font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Foto bukti terlampir</span>
              </div>
              <p className="mt-0.5 truncate text-[11px] font-medium text-slate-600">
                {photoName || "bukti-foto.jpg"}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={disabled || processing}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <Upload className="h-3 w-3" aria-hidden="true" />
                  Ganti Foto
                </button>
                <button
                  type="button"
                  disabled={disabled || processing}
                  onClick={() => {
                    setError(null);
                    onChange({ photoUrl: "", photoName: "" });
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 text-[11px] font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || processing}
          onClick={() => fileInputRef.current?.click()}
          className="mt-2 flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-center transition hover:border-kodrati-blue hover:bg-blue-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kodrati-blue disabled:opacity-60"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-kodrati-blue shadow-xs">
            {processing ? (
              <ImagePlus className="h-5 w-5 animate-pulse" aria-hidden="true" />
            ) : (
              <Camera className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <span className="text-xs font-bold text-slate-800">
            {processing ? "Memproses & mengompresi foto..." : "Klik untuk Unggah / Ambil Foto Bukti"}
          </span>
          <span className="text-[11px] text-slate-500">
            Wajib JPG, PNG, atau WEBP (maks. 8 MB)
          </span>
        </button>
      )}

      {error && (
        <p role="alert" className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-700">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface EvidencePreviewItem {
  title: string;
  evidenceRef?: string | null;
  photoUrl: string;
  photoName?: string | null;
  actorName?: string;
  actorRole?: string;
  notes?: string;
  completedAt?: string;
}

export function EvidencePhotoPreviewModal({
  item,
  onClose,
}: {
  item: EvidencePreviewItem | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <PortalOverlay>
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label={`Pratinjau Foto Bukti ${item.title}`}
        onClick={onClose}
      >
        <div
          className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div className="min-w-0">
              <h2 className="truncate text-sm font-extrabold text-slate-900">{item.title}</h2>
              {item.evidenceRef && (
                <p className="tabular-nums text-xs font-bold text-kodrati-blue">
                  Ref: {item.evidenceRef}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau foto bukti"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-slate-100 p-4">
            <img
              src={item.photoUrl}
              alt={item.photoName || item.title}
              className="mx-auto max-h-[55vh] w-auto rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
            />
          </div>

          <div className="space-y-1.5 px-5 py-4 text-xs text-slate-700">
            {item.notes && (
              <p>
                <strong>Catatan Verifikasi:</strong> {item.notes}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
              <span>
                {item.actorName ? `Diverifikasi oleh ${item.actorName}` : ""}
                {item.actorRole ? ` (${item.actorRole.replaceAll("_", " ")})` : ""}
              </span>
              {item.completedAt && <span className="tabular-nums">{item.completedAt}</span>}
            </div>
          </div>
        </div>
      </div>
    </PortalOverlay>
  );
}
