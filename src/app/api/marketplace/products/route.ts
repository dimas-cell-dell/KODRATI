import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";

const productSchema = z.object({
  name: z.string().min(4, "Nama produk minimal 4 karakter").max(100),
  category: z.enum(["KOPI_NUSANTARA", "HASIL_PERTANIAN", "KERAJINAN", "OLAHAN_UMKM", "BAHAN_BAKU_B2B"]),
  description: z.string().min(10, "Deskripsi produk minimal 10 karakter").max(400),
  unit: z.string().min(2).max(30),
  retailPrice: z.number().positive(),
  wholesalePrice: z.number().positive(),
  hppEstimate: z.number().positive(),
  stock: z.number().int().min(1),
  revenueModel: z.enum(["TRADING_MARGIN", "MARKETING_COMMISSION"]),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session || !session.user.memberProfile) {
    return NextResponse.json({ error: "Sesi anggota tidak ditemukan." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data produk tidak valid." },
        { status: 400 }
      );
    }

    if (parsed.data.wholesalePrice > parsed.data.retailPrice) {
      return NextResponse.json(
        { error: "Harga grosir B2B tidak boleh lebih mahal daripada harga eceran." },
        { status: 400 }
      );
    }
    if (parsed.data.hppEstimate >= parsed.data.retailPrice) {
      return NextResponse.json(
        { error: "Estimasi HPP harus lebih rendah daripada harga jual eceran." },
        { status: 400 }
      );
    }

    const sku = `KDR-NEW-${randomUUID().slice(0, 6).toUpperCase()}`;
    const product = await prisma.product.create({
      data: {
        sku,
        name: parsed.data.name.trim(),
        category: parsed.data.category,
        description: parsed.data.description.trim(),
        unit: parsed.data.unit.trim(),
        retailPrice: Math.round(parsed.data.retailPrice),
        wholesalePrice: Math.round(parsed.data.wholesalePrice),
        hppEstimate: Math.round(parsed.data.hppEstimate),
        stock: parsed.data.stock,
        qcStatus: "MENUNGGU_QC",
        revenueModel: parsed.data.revenueModel,
        producerId: session.user.id,
        regionalUnitId: session.user.memberProfile.regionalUnitId,
        imageUrl: "/images/showcase-marketplace.jpg",
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: "SUBMIT_UMKM_PRODUCT_QC",
      entityType: "Product",
      entityId: product.id,
      after: { sku, name: product.name, qcStatus: "MENUNGGU_QC" },
    });

    return NextResponse.json({ ok: true, product });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengajukan produk." },
      { status: 500 }
    );
  }
}
