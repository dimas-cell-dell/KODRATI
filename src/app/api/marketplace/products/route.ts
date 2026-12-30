import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";

const productSchema = z.object({
  resubmitProductId: z.string().optional(),
  name: z.string().trim().min(4, "Nama produk minimal 4 karakter").max(100),
  category: z.enum(["KOPI_NUSANTARA", "HASIL_PERTANIAN", "KERAJINAN", "OLAHAN_UMKM", "BAHAN_BAKU_B2B"]),
  description: z.string().trim().min(10, "Deskripsi produk minimal 10 karakter").max(400),
  unit: z.string().trim().min(2).max(30),
  retailPrice: z.number().positive(),
  wholesalePrice: z.number().positive().optional(),
  hppEstimate: z.number().positive().optional(),
  stock: z.number().int().min(1),
  cooperationScheme: z.enum(["TITIP_JUAL", "BELI_PUTUS"]).default("TITIP_JUAL"),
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

    const retail = Math.round(parsed.data.retailPrice);
    const wholesale = parsed.data.wholesalePrice
      ? Math.round(parsed.data.wholesalePrice)
      : Math.round(retail * 0.85);
    const hpp = parsed.data.hppEstimate
      ? Math.round(parsed.data.hppEstimate)
      : Math.round(retail * 0.78);

    if (wholesale > retail) {
      return NextResponse.json(
        { error: "Harga grosir tidak boleh lebih mahal daripada harga eceran." },
        { status: 400 }
      );
    }
    if (hpp >= retail) {
      return NextResponse.json(
        { error: "Estimasi HPP harus lebih rendah daripada harga jual." },
        { status: 400 }
      );
    }

    const revenueModel =
      parsed.data.cooperationScheme === "BELI_PUTUS" ? "TRADING_MARGIN" : "MARKETING_COMMISSION";

    // Resubmit flow for products returned with PERLU_PERBAIKAN feedback
    if (parsed.data.resubmitProductId) {
      const existing = await prisma.product.findFirst({
        where: { id: parsed.data.resubmitProductId, producerId: session.user.id },
      });
      if (!existing) {
        return NextResponse.json({ error: "Produk yang ingin diajukan ulang tidak ditemukan." }, { status: 404 });
      }
      const updated = await prisma.product.update({
        where: { id: existing.id },
        data: {
          name: parsed.data.name,
          category: parsed.data.category,
          description: parsed.data.description,
          unit: parsed.data.unit,
          retailPrice: retail,
          wholesalePrice: wholesale,
          hppEstimate: hpp,
          stock: parsed.data.stock,
          cooperationScheme: parsed.data.cooperationScheme,
          revenueModel,
          curationStatus: "MENUNGGU_KURASI",
          qcStatus: "MENUNGGU_QC",
          curationFeedback: null,
        },
      });

      await recordAuditLog({
        actorId: session.user.id,
        actorName: session.user.fullName,
        actorRole: session.roleCodes[0] ?? "ANGGOTA",
        action: "RESUBMIT_UMKM_PRODUCT_CURATION",
        entityType: "Product",
        entityId: updated.id,
        after: { sku: updated.sku, curationStatus: "MENUNGGU_KURASI" },
      });

      return NextResponse.json({ ok: true, product: updated });
    }

    const sku = `KDR-UMK-${randomUUID().slice(0, 6).toUpperCase()}`;
    const cityLabel = session.user.memberProfile.regionalUnit?.city || "Jakarta Selatan";

    const product = await prisma.product.create({
      data: {
        sku,
        name: parsed.data.name,
        category: parsed.data.category,
        description: parsed.data.description,
        unit: parsed.data.unit,
        retailPrice: retail,
        wholesalePrice: wholesale,
        hppEstimate: hpp,
        stock: parsed.data.stock,
        qcStatus: "MENUNGGU_QC",
        storeTier: "KOTA",
        curationStatus: "MENUNGGU_KURASI",
        cooperationScheme: parsed.data.cooperationScheme,
        isMemberProduct: true,
        originCityLabel: cityLabel,
        revenueModel,
        commissionRate: 0.1,
        producerId: session.user.id,
        regionalUnitId: session.user.memberProfile.regionalUnitId,
        imageUrl: "/images/showcase-marketplace.jpg",
      },
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: "SUBMIT_UMKM_PRODUCT_CURATION",
      entityType: "Product",
      entityId: product.id,
      after: {
        sku,
        name: product.name,
        storeTier: "KOTA",
        curationStatus: "MENUNGGU_KURASI",
        cooperationScheme: product.cooperationScheme,
      },
    });

    return NextResponse.json({ ok: true, product });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menitipkan produk." },
      { status: 500 }
    );
  }
}
