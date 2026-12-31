import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";
import { appendOverlayOrder, getDemoOverlay } from "@/lib/demo-overlay";
import {
  buildStoreOrderLedgerEntries,
  calculateSHUEstimate,
  getEffectiveRetailPrice,
  SHU_BASELINE_EXAMPLE,
  validateDoubleEntry,
} from "@/lib/domain";

const checkoutSchema = z.object({
  idempotencyKey: z.string().min(6),
  shippingAddress: z.string().trim().min(6, "Alamat pengambilan/pengiriman minimal 6 karakter"),
  paymentMethod: z.enum(["VA_BCA", "VA_MANDIRI", "VA_BRI", "QRIS"]).default("QRIS"),
  channel: z.enum(["B2C_ANGGOTA", "B2B_KONSOLIDASI"]).default("B2C_ANGGOTA"),
  recordedViaKtaQr: z.boolean().default(false),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(500),
      })
    )
    .optional(),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session || !session.user.memberProfile) {
    return NextResponse.json({ error: "Sesi anggota tidak ditemukan." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data checkout tidak lengkap." },
        { status: 400 }
      );
    }

    // True idempotency check BEFORE inspecting cart
    const existingTx = await prisma.savingsTransaction.findUnique({
      where: { idempotencyKey: parsed.data.idempotencyKey },
    });
    if (existingTx) {
      const existingOrder = await prisma.order.findUnique({
        where: { orderNumber: existingTx.referenceCode },
      });
      return NextResponse.json({
        ok: true,
        deduplicated: true,
        order: existingOrder,
        pointsEarned: existingTx.pointsDelta,
      });
    }

    let cartItems = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      include: { product: true },
    });

    // Serverless fallback (Vercel /tmp isolation): if DB cart is empty, hydrate from validated client items!
    if (cartItems.length === 0 && parsed.data.items && parsed.data.items.length > 0) {
      const productIds = parsed.data.items.map((i) => i.productId);
      const dbProducts = await prisma.product.findMany({
        where: { id: { in: productIds } },
      });
      const productMap = new Map(dbProducts.map((p) => [p.id, p]));
      cartItems = parsed.data.items
        .filter((i) => productMap.has(i.productId))
        .map((i) => ({
          id: `req-${i.productId}`,
          userId: session.user.id,
          productId: i.productId,
          quantity: i.quantity,
          createdAt: new Date(),
          product: productMap.get(i.productId)!,
        }));
    }

    if (cartItems.length === 0) {
      return NextResponse.json({ error: "Keranjang belanja Anda masih kosong." }, { status: 400 });
    }

    for (const item of cartItems) {
      if (!["LOLOS_KOTA", "TAMPIL_PROVINSI", "TAMPIL_NASIONAL"].includes(item.product.curationStatus)) {
        return NextResponse.json(
          { error: `Produk ${item.product.name} belum lolos kurasi Toko KODRATI.` },
          { status: 400 }
        );
      }
      if (item.quantity > item.product.stock) {
        return NextResponse.json(
          { error: `Stok ${item.product.name} tidak mencukupi (sisa ${item.product.stock}).` },
          { status: 400 }
        );
      }
    }

    const pricedItems = cartItems.map((item) => {
      const unitPrice =
        item.quantity >= item.product.minWholesaleQty
          ? item.product.wholesalePrice
          : getEffectiveRetailPrice(item.product.retailPrice, item.product.discountPercent);
      return { item, unitPrice };
    });

    const subtotal = pricedItems.reduce((sum, p) => sum + p.unitPrice * p.item.quantity, 0);
    const hppTotal = pricedItems.reduce(
      (sum, p) => sum + p.item.product.hppEstimate * p.item.quantity,
      0
    );

    const primaryProduct = cartItems[0].product;
    const storeTier = (primaryProduct.storeTier || "KOTA") as "KOTA" | "PROVINSI" | "NASIONAL";
    const cooperationScheme = (primaryProduct.cooperationScheme || "TITIP_JUAL") as
      | "TITIP_JUAL"
      | "BELI_PUTUS";
    const revenueModel =
      cooperationScheme === "BELI_PUTUS" ? "TRADING_MARGIN" : "MARKETING_COMMISSION";

    // Toko Kota mendukung ambil di tempat (gratis ongkir); Provinsi/Nasional estimasi kirim Rp 18.000
    const distributionCost = storeTier === "KOTA" ? 0 : 18000;
    const totalAmount = subtotal + distributionCost;
    const commissionAmount = Math.round(subtotal * (primaryProduct.commissionRate ?? 0.1));
    const marginAmount =
      cooperationScheme === "TITIP_JUAL" ? commissionAmount : Math.max(0, subtotal - hppTotal);
    const pointsEarned = Math.max(20, Math.floor(subtotal / 2500));

    const logisticsPartner = await prisma.user.findUnique({
      where: { email: "logistik.nusantara@kodrati.id" },
    });

    // Sequential readable order number PSN-001, PSN-002... (checks both DB and overlay for Vercel!)
    const [psnCount, overlay] = await Promise.all([
      prisma.order.count({ where: { orderNumber: { startsWith: "PSN-" } } }),
      getDemoOverlay(session.user.id),
    ]);
    const overlayPsnCount = overlay.orders.filter((o) => o.code.startsWith("PSN-")).length;
    const orderNumber = `PSN-${String(Math.max(psnCount, overlayPsnCount) + 1).padStart(3, "0")}`;
    const waybillNumber = `SJ-${orderNumber}-${randomUUID().slice(0, 4).toUpperCase()}`;
    const txGroupId = `JRN-ORD-${randomUUID().slice(0, 8).toUpperCase()}`;

    const ledgerEntries = buildStoreOrderLedgerEntries({
      orderNumber,
      cooperationScheme,
      totalAmount,
      commissionAmount,
      hppTotal,
      paymentMethod: parsed.data.paymentMethod,
    });
    const ledgerCheck = validateDoubleEntry(ledgerEntries);
    if (!ledgerCheck.valid) {
      return NextResponse.json({ error: ledgerCheck.error }, { status: 500 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber,
          buyerId: session.user.id,
          buyerLabel: `${session.user.fullName} (${parsed.data.channel === "B2B_KONSOLIDASI" ? "B2B" : "Anggota"})`,
          regionalUnitId: session.user.memberProfile!.regionalUnitId,
          storeTier,
          cooperationScheme,
          recordedViaKtaQr: parsed.data.recordedViaKtaQr,
          channel: parsed.data.channel,
          revenueModel,
          subtotal,
          hppTotal,
          distributionCost,
          marginAmount,
          totalAmount,
          currentStage: "PO",
          paymentStatus: "LUNAS",
          paymentMethod: parsed.data.paymentMethod,
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          logisticsPartnerId: logisticsPartner?.id ?? null,
          waybillNumber,
          shipmentStatus: "MENUNGGU_JEMPUT",
          shippingAddress: parsed.data.shippingAddress,
          items: {
            create: pricedItems.map(({ item, unitPrice }) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice,
              hppUnit: item.product.hppEstimate,
            })),
          },
          stageControls: {
            create: {
              stage: "PO",
              status: "COMPLETED",
              actorId: session.user.id,
              actorRole: session.roleCodes[0] ?? "ANGGOTA",
              notes: `Pesanan Toko ${storeTier} (${orderNumber}) dibuat via ${parsed.data.paymentMethod} (${cooperationScheme === "TITIP_JUAL" ? "Titip Jual" : "Beli Putus"}).`,
            },
          },
        },
      });

      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity }, soldCount: { increment: item.quantity } },
        });
      }

      await tx.savingsTransaction.create({
        data: {
          idempotencyKey: parsed.data.idempotencyKey,
          userId: session.user.id,
          accountId: null,
          txType: "BELANJA_TOKO",
          direction: "DEBIT",
          amount: totalAmount,
          pointsDelta: pointsEarned,
          balanceBefore: 0,
          balanceAfter: 0,
          paymentChannel: parsed.data.paymentMethod,
          referenceCode: orderNumber,
          status: "BERHASIL",
          title: `Belanja Toko ${storeTier} (${cartItems.length} item)`,
          description: `Pesanan ${orderNumber} — ${cartItems.map((i) => i.product.name).join(", ")}. Tercatat pada Jasa Usaha SHU.`,
        },
      });

      await tx.ledgerEntry.createMany({
        data: ledgerEntries.map((e) => ({ ...e, txGroupId })),
      });

      // Increment annualTransactionVolume so Member SHU updates in REAL-TIME!
      const updatedProfile = await tx.memberProfile.update({
        where: { userId: session.user.id },
        data: {
          annualTransactionVolume: { increment: subtotal },
          pointsBalance: { increment: pointsEarned },
        },
      });

      await tx.cartItem.deleteMany({ where: { userId: session.user.id } });

      return { order, nextVolume: updatedProfile.annualTransactionVolume };
    });

    const modalAccounts = await prisma.savingsAccount.findMany({
      where: { userId: session.user.id, capitalBucket: "MODAL_SENDIRI" },
    });
    const memberModalSendiri = modalAccounts.reduce((s, a) => s + a.balance, 0) || 145_000;
    const newShuEstimate = calculateSHUEstimate({
      memberModalSendiri,
      totalKoperasiModalSendiri: SHU_BASELINE_EXAMPLE.totalKoperasiModalSendiri,
      memberTransactionVolume: result.nextVolume,
      totalKoperasiTransactionVolume: SHU_BASELINE_EXAMPLE.totalKoperasiTransactionVolume,
      shuNetPool: SHU_BASELINE_EXAMPLE.shuNetPool,
    });

    const totalQty = cartItems.reduce((sum, i) => sum + i.quantity, 0);
    await appendOverlayOrder(session.user.id, {
      id: result.order.id,
      code: orderNumber,
      kind: "TOKO",
      title: cartItems.map((i) => `${i.product.name} (×${i.quantity})`).join(", "),
      compactMeta: `${totalQty} barang, Toko ${storeTier.charAt(0) + storeTier.slice(1).toLowerCase()}`,
      subtotal,
      amount: totalAmount,
      statusLabel: "Pesanan",
      storeTier,
      createdAt: result.order.createdAt.toISOString(),
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: "STORE_CHECKOUT_PO",
      entityType: "Order",
      entityId: result.order.id,
      after: {
        orderNumber,
        storeTier,
        cooperationScheme,
        subtotal,
        totalAmount,
        newEstimatedSHU: newShuEstimate.totalEstimatedSHU,
      },
    });

    return NextResponse.json({
      ok: true,
      deduplicated: false,
      order: result.order,
      pointsEarned,
      newShuEstimate,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Checkout gagal diproses." },
      { status: 500 }
    );
  }
}
