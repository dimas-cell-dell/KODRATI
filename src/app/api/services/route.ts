import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";
import { isValidEvidencePhotoUrl } from "@/lib/domain";

const createServiceSchema = z.object({
  title: z.string().trim().min(5, "Nama jasa minimal 5 karakter").max(120),
  category: z.enum(["TRAVEL", "UMROH", "EO", "BIMBEL", "LAINNYA"]),
  description: z.string().trim().min(12, "Deskripsi jasa minimal 12 karakter").max(500),
  price: z.number().positive().nullable().optional(),
  storeTier: z.enum(["KOTA", "PROVINSI", "NASIONAL"]).default("KOTA"),
  licenseType: z.string().trim().min(3, "Jenis izin usaha wajib diisi").max(120),
  licenseNumber: z.string().trim().min(4, "Nomor izin usaha wajib diisi").max(80),
  licenseDocUrl: z.string().optional().nullable(),
  isPpiuConfirmed: z.boolean().optional(),
});

export async function GET(req: Request) {
  const url = new URL(req.url);
  const category = url.searchParams.get("category");
  const tier = url.searchParams.get("tier");
  const includePending = url.searchParams.get("includePending") === "true";

  const services = await prisma.memberService.findMany({
    where: {
      ...(includePending ? {} : { verificationStatus: "TERVERIFIKASI" }),
      ...(category && category !== "ALL" ? { category } : {}),
      ...(tier && tier !== "ALL" ? { storeTier: tier } : {}),
    },
    include: {
      provider: { select: { fullName: true } },
      regionalUnit: { select: { name: true, city: true, level: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ services });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session || !session.user.memberProfile) {
    return NextResponse.json({ error: "Sesi anggota tidak ditemukan." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pendaftaran jasa tidak lengkap." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.category === "UMROH" && !d.isPpiuConfirmed) {
      return NextResponse.json(
        {
          error:
            "Kepatuhan Ibadah Umroh: Pendaftaran jasa Umroh wajib menyatakan kemitraan dengan PPIU berizin resmi Kementerian Agama RI.",
        },
        { status: 400 }
      );
    }

    if (d.licenseDocUrl && !isValidEvidencePhotoUrl(d.licenseDocUrl)) {
      return NextResponse.json(
        { error: "Lampiran foto bukti izin usaha harus berformat JPG, PNG, atau WEBP." },
        { status: 400 }
      );
    }

    const prefixMap: Record<typeof d.category, string> = {
      TRAVEL: "TRV",
      UMROH: "UMR",
      EO: "EO",
      BIMBEL: "BMB",
      LAINNYA: "LNY",
    };
    const code = `SVC-${prefixMap[d.category]}-${randomUUID().slice(0, 4).toUpperCase()}`;
    const isUmroh = d.category === "UMROH";
    const priceVal = isUmroh ? null : d.price ? Math.round(d.price) : null;
    const priceLabel = isUmroh
      ? "Sesuai paket mitra"
      : priceVal
        ? `Rp ${new Intl.NumberFormat("id-ID").format(priceVal)}`
        : "Sesuai kesepakatan";

    const created = await prisma.memberService.create({
      data: {
        code,
        title: d.title,
        category: d.category,
        description: d.description,
        price: priceVal,
        priceLabel,
        storeTier: isUmroh ? "NASIONAL" : d.storeTier,
        commissionRate: isUmroh ? 0.05 : 0.1,
        providerId: session.user.id,
        regionalUnitId: session.user.memberProfile.regionalUnitId,
        licenseType: d.licenseType,
        licenseNumber: d.licenseNumber,
        licenseDocUrl: d.licenseDocUrl ?? null,
        isPpiuVerified: false, // ALWAYS requires officer verification before true
        verificationStatus: "MENUNGGU_VERIFIKASI",
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: "SUBMIT_MEMBER_SERVICE",
      entityType: "MemberService",
      entityId: created.id,
      after: {
        code: created.code,
        title: created.title,
        category: created.category,
        licenseNumber: created.licenseNumber,
        verificationStatus: created.verificationStatus,
      },
    });

    return NextResponse.json({ ok: true, service: created });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mendaftarkan jasa anggota." },
      { status: 500 }
    );
  }
}
