import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";

const privacySchema = z.object({
  action: z.enum(["TOGGLE_MARKETING", "SUBMIT_REQUEST"]),
  marketingOptIn: z.boolean().optional(),
  requestType: z.enum(["UNDUH_DATA", "KOREKSI_DATA", "CABUT_MARKETING", "PENGADUAN_PDP"]).optional(),
  details: z.string().max(400).optional(),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session || !session.user.memberProfile) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = privacySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Permintaan privasi PDP tidak valid." }, { status: 400 });
    }

    if (parsed.data.action === "TOGGLE_MARKETING") {
      const nextVal = Boolean(parsed.data.marketingOptIn);
      await prisma.memberProfile.update({
        where: { userId: session.user.id },
        data: { pdpMarketingOptIn: nextVal },
      });

      await recordAuditLog({
        actorId: session.user.id,
        actorName: session.user.fullName,
        actorRole: session.roleCodes[0] ?? "ANGGOTA",
        action: "UPDATE_PDP_CONSENT",
        entityType: "MemberProfile",
        entityId: session.user.memberProfile.id,
        after: { pdpMarketingOptIn: nextVal },
      });

      return NextResponse.json({ ok: true, pdpMarketingOptIn: nextVal });
    }

    const request = await prisma.privacyRequest.create({
      data: {
        userId: session.user.id,
        requestType: parsed.data.requestType || "UNDUH_DATA",
        details:
          parsed.data.details?.trim() ||
          "Permintaan hak subjek data sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.",
        status: "DIPROSES",
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: "SUBMIT_PDP_REQUEST",
      entityType: "PrivacyRequest",
      entityId: request.id,
      after: { requestType: request.requestType },
    });

    return NextResponse.json({ ok: true, request });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memproses permintaan PDP." },
      { status: 500 }
    );
  }
}
