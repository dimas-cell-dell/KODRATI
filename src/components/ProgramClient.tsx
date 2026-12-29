"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  CalendarDays,
  MapPin,
  Users,
  Award,
  CheckCircle2,
  Vote,
  Loader2,
  Ticket,
} from "lucide-react";
import { formatDateID } from "@/lib/format";
import { useToast } from "./ToastProvider";

interface ProgramClientProps {
  events: {
    id: string;
    title: string;
    category: string;
    dateLabel: string;
    mode: string;
    location: string;
    directorate: string;
    quota: number;
    registeredCount: number;
    pointsReward: number;
    imageUrl: string;
    description: string;
    ticketCode: string | null;
  }[];
  proposals: {
    id: string;
    title: string;
    level: string;
    summary: string;
    status: string;
    closesAt: string;
    totalVotes: number;
    yesVotes: number;
    myChoice: string | null;
  }[];
}

export function ProgramClient({ events, proposals }: ProgramClientProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [busyPropId, setBusyPropId] = useState<string | null>(null);

  async function handleRegister(eventId: string, title: string) {
    setBusyEventId(eventId);
    try {
      const res = await fetch("/api/programs/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Pendaftaran Gagal", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title: `Terdaftar: ${title}`,
        description: `Kode Tiket QR: ${data.registration.ticketCode} (+${data.pointsAwarded ?? 0} Poin).`,
      });
      router.refresh();
    } finally {
      setBusyEventId(null);
    }
  }

  async function handleVote(proposalId: string, choice: "SETUJU" | "TIDAK_SETUJU" | "ABSTAIN") {
    setBusyPropId(proposalId);
    try {
      const res = await fetch("/api/governance/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proposalId, choice }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: "error", title: "Gagal Mencatat Suara", description: data.error });
        return;
      }
      pushToast({
        type: "success",
        title: "Suara E-Governance Tercatat",
        description: `Pilihan "${choice.replace("_", " ")}" telah dicatat pada log audit RAT Multi Pihak.`,
      });
      router.refresh();
    } finally {
      setBusyPropId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Program, Pelatihan & E-Governance RAT
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Dikelola oleh Direktorat Pendidikan (Achmad Rivai) & Sekretariat Rapat Anggota Multi Pihak.
        </p>
      </div>

      {/* Program & Pelatihan Cards */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {events.map((ev) => (
          <article
            key={ev.id}
            className="kodrati-card kodrati-card-interactive group flex h-full flex-col overflow-hidden"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <img src={ev.imageUrl} alt={ev.title} className="kodrati-photo-vivid h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
              <span className="absolute top-3 left-3 rounded-full bg-kodrati-blue px-2.5 py-1 text-[10px] font-extrabold text-white shadow">
                {ev.category.replace("_", " ")}
              </span>
              <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold text-amber-700 shadow">
                <Award className="h-3 w-3" /> +{ev.pointsReward} Poin
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <h2 className="text-base font-extrabold leading-snug text-slate-900">{ev.title}</h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{ev.description}</p>
                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <CalendarDays className="h-3.5 w-3.5 text-kodrati-blue" /> {ev.dateLabel}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> {ev.location}
                  </p>
                  <p className="tabular-nums flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-slate-400" /> {ev.registeredCount} / {ev.quota} peserta terdaftar
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4">
                {ev.ticketCode ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                    <div>
                      <p className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4" /> Anda Terdaftar
                      </p>
                      <p className="tabular-nums mt-0.5 flex items-center gap-1 text-[11px] font-bold text-slate-700">
                        <Ticket className="h-3.5 w-3.5" /> {ev.ticketCode}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white p-1 shadow-xs">
                      <QRCodeSVG value={`KODRATI-TICKET|${ev.ticketCode}`} size={44} fgColor="var(--color-kodrati-navy)" />
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={busyEventId === ev.id}
                    onClick={() => handleRegister(ev.id, ev.title)}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-kodrati-blue text-xs font-bold text-white transition hover:bg-kodrati-blue-hover active:scale-[0.97] disabled:opacity-60"
                  >
                    {busyEventId === ev.id ? <Loader2 className="h-4 w-4 animate-spin" /> : "Daftar Sekarang (1-Klik)"}
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* E-Governance: Rapat Kelompok Pihak & RAT Paripurna Voting */}
      <section className="kodrati-card p-6">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-kodrati-navy text-white">
            <Vote className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              E-Governance Rapat Anggota Multi Pihak (E-Voting Berjenjang)
            </h2>
            <p className="text-xs text-slate-500">
              Rapat Kelompok Pihak (mandat & utusan) → Rapat Anggota Paripurna (keputusan material AD/ART & SHU).
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {proposals.map((prop) => (
            <div key={prop.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-kodrati-navy px-2.5 py-0.5 text-[10px] font-bold text-white">
                  {prop.level === "RAT_PARIPURNA" ? "RAT Paripurna" : "Rapat Kelompok Pihak"}
                </span>
                <span className="tabular-nums text-[11px] font-semibold text-slate-500">
                  Ditutup: {formatDateID(prop.closesAt)}
                </span>
              </div>
              <h3 className="mt-2.5 text-sm font-extrabold text-slate-900">{prop.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{prop.summary}</p>
              <p className="tabular-nums mt-3 text-[11px] font-bold text-slate-700">
                Suara masuk: {prop.totalVotes} ({prop.yesVotes} Setuju)
              </p>

              {prop.myChoice ? (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  Suara Anda tercatat: {prop.myChoice.replace("_", " ")}
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  {(["SETUJU", "TIDAK_SETUJU", "ABSTAIN"] as const).map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      disabled={busyPropId === prop.id}
                      onClick={() => handleVote(prop.id, choice)}
                      className={`h-9 rounded-xl px-3.5 text-xs font-bold transition ${
                        choice === "SETUJU"
                          ? "bg-emerald-600 text-white hover:bg-emerald-700"
                          : choice === "TIDAK_SETUJU"
                            ? "border border-red-200 bg-white text-red-700 hover:bg-red-50"
                            : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {choice.replace("_", " ")}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
