import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const cartSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(0).max(500),
  mode: z.enum(["set", "increment"]).default("set"),
});

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ items: [] }, { status: 401 });

  const items = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: { product: { include: { producer: { select: { fullName: true } }, regionalUnit: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = cartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data keranjang tidak valid." }, { status: 400 });
    }

    const { productId, quantity, mode } = parsed.data;
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
    }

    if (product.qcStatus !== "LOLOS_QC" && quantity > 0) {
      return NextResponse.json(
        { error: "Produk ini masih dalam tahap kurasi QC KODRATI dan belum tersedia untuk pembelian." },
        { status: 400 }
      );
    }

    const existing = await prisma.cartItem.findUnique({
      where: { userId_productId: { userId: session.user.id, productId } },
    });

    const nextQuantity =
      mode === "increment" ? (existing?.quantity ?? 0) + quantity : quantity;

    if (nextQuantity <= 0) {
      await prisma.cartItem.deleteMany({
        where: { userId: session.user.id, productId },
      });
    } else {
      if (nextQuantity > product.stock) {
        return NextResponse.json(
          { error: `Stok tersedia hanya ${product.stock} ${product.unit}.` },
          { status: 400 }
        );
      }
      await prisma.cartItem.upsert({
        where: { userId_productId: { userId: session.user.id, productId } },
        update: { quantity: nextQuantity },
        create: { userId: session.user.id, productId, quantity: nextQuantity },
      });
    }

    const items = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      include: { product: true },
    });

    return NextResponse.json({
      ok: true,
      items,
      totalItems: items.reduce((a, b) => a + b.quantity, 0),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui keranjang." },
      { status: 500 }
    );
  }
}
