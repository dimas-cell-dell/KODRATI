import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";

const founderDecisionSchema = z.object({
  financingOption: z.enum(["BELUM_DIPUTUSKAN", "A_KSP_MITRA", "B_KREDIT_DAGANG", "C_UBAH_KSP"]),
  duesAgreed: z.boolean(),
  adminFeePurpose: z.enum(["BELUM_DIPUTUSKAN", "ADMIN_KARTU", "DANA_SOSIAL"]),
  regionalModel: z.enum(["BELUM_DIPUTUSKAN", "MODEL_1_PRIMER_NASIONAL", "MODEL_2_BERJENJANG"]),
  pilotCity: z.string().trim().max(80).optional().nullable(),
  arrearsRuleOption: z.enum(["BELUM_DIPUTUSKAN", "HAK_GUGUR_SIMPANAN_KEMBALI", "RUMUSAN_LAIN"]),
  arrearsCustomNote: z.string().trim().max(300).optional().nullable(),
  meetingDate: z.string().trim().max(60).optional().nullable(),
  meetingPlace: z.string().trim().max(160).optional().nullable(),
  chairperson: z.string().trim().max(100).optional().nullable(),
});

export async function GET() {
  let state = await prisma.founderDecisionState.findUnique({
    where: { id: "singleton-founder-decisions" },
  });

  if (!state) {
    state = await prisma.founderDecisionState.create({
      data: { id: "singleton-founder-decisions", pilotCity: "Jakarta Selatan" },
    });
  }

  return NextResponse.json({ state });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  const canModify = session.roleCodes.some((r) =>
    ["PENGURUS_PUSAT", "PENGELOLA_NASIONAL"].includes(r)
  );
  if (!canModify) {
    return NextResponse.json(
      {
        error:
          "Akses ditolak: Lembar 4 Keputusan Rapat Pendiri hanya boleh diubah oleh Pengurus Pusat / Pengelola Nasional.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = founderDecisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data keputusan rapat pendiri tidak valid." },
        { status: 400 }
      );
    }

    const before = await prisma.founderDecisionState.findUnique({
      where: { id: "singleton-founder-decisions" },
    });

    const updated = await prisma.founderDecisionState.upsert({
      where: { id: "singleton-founder-decisions" },
      create: {
        id: "singleton-founder-decisions",
        ...parsed.data,
      },
      update: {
        ...parsed.data,
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "PENGELOLA_NASIONAL",
      action: "UPDATE_FOUNDER_DECISIONS",
      entityType: "FounderDecisionState",
      entityId: updated.id,
      before,
      after: updated,
    });

    return NextResponse.json({ ok: true, state: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan keputusan rapat pendiri." },
      { status: 500 }
    );
  }
}
