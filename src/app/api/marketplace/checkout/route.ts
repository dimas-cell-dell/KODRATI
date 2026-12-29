import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, recordAuditLog } from "@/lib/auth";
import { computeTierProgress, getEffectiveRetailPrice } from "@/lib/domain";

const checkoutSchema = z.object({
  idempotencyKey: z.string().min(6),
  shippingAddress: z.string().min(10, "Alamat pengiriman minimal 10 karakter"),
  paymentMethod: z.enum(["VA_BCA", "VA_MANDIRI", "QRIS", "TABUNGAN_ANGGOTA"]),
  channel: z.enum(["B2C_ANGGOTA", "B2B_KONSOLIDASI"]).default("B2C_ANGGOTA"),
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

    // True idempotency check BEFORE inspecting cart (so retries after cart clear return cleanly)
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

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return NextResponse.json({ error: "Keranjang belanja Anda masih kosong." }, { status: 400 });
    }

    for (const item of cartItems) {
      if (item.product.qcStatus !== "LOLOS_QC") {
        return NextResponse.json(
          { error: `Produk ${item.product.name} belum lolos kurasi QC KODRATI.` },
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
    const distributionCost = 18000;
    const totalAmount = subtotal + distributionCost;
    const revenueModel = cartItems[0]?.product.revenueModel || "TRADING_MARGIN";
    const marginAmount =
      revenueModel === "MARKETING_COMMISSION"
        ? Math.round(subtotal * (cartItems[0]?.product.commissionRate ?? 0.1))
        : Math.max(0, subtotal - hppTotal);
    const pointsEarned = Math.max(25, Math.floor(subtotal / 2000));

    // Check voluntary savings balance if paying from Tabungan Anggota
    let voluntaryAccount = null;
    if (parsed.data.paymentMethod === "TABUNGAN_ANGGOTA") {
      voluntaryAccount = await prisma.savingsAccount.findFirst({
        where: { userId: session.user.id, accountType: "TABUNGAN_ANGGOTA" },
      });
      if (!voluntaryAccount || voluntaryAccount.balance < totalAmount) {
        return NextResponse.json(
          {
            error:
              "Saldo Tabungan Anggota tidak mencukupi untuk pembayaran ini. Silakan pilih VA Bank atau QRIS.",
          },
          { status: 400 }
        );
      }
    }

    const logisticsPartner = await prisma.user.findUnique({
      where: { email: "logistik.nusantara@kodrati.id" },
    });

    const uniqueSuffix = randomUUID().slice(0, 6).toUpperCase();
    const orderNumber = `PO-KDR-2026-${uniqueSuffix}`;
    const waybillNumber = `SJ-KDR-2026-${uniqueSuffix}`;
    const txGroupId = `JRN-ORD-${randomUUID().slice(0, 8).toUpperCase()}`;

    const createdOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber,
          buyerId: session.user.id,
          buyerLabel: `${session.user.fullName} (${parsed.data.channel === "B2B_KONSOLIDASI" ? "B2B" : "Anggota"})`,
          regionalUnitId: session.user.memberProfile!.regionalUnitId,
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
              notes: `Pesanan Marketplace ${orderNumber} dibuat melalui ${parsed.data.paymentMethod}. Menunggu Tahap 2 Penerimaan & QC.`,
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

      if (voluntaryAccount) {
        await tx.savingsAccount.update({
          where: { id: voluntaryAccount.id },
          data: { balance: voluntaryAccount.balance - totalAmount },
        });
      }

      await tx.savingsTransaction.create({
        data: {
          idempotencyKey: parsed.data.idempotencyKey,
          userId: session.user.id,
          accountId: voluntaryAccount?.id ?? null,
          txType: "MARKETPLACE",
          direction: "DEBIT",
          amount: totalAmount,
          pointsDelta: pointsEarned,
          balanceBefore: voluntaryAccount?.balance ?? 0,
          balanceAfter: voluntaryAccount ? voluntaryAccount.balance - totalAmount : 0,
          paymentChannel:
            parsed.data.paymentMethod === "TABUNGAN_ANGGOTA"
              ? "INTERNAL_POS"
              : parsed.data.paymentMethod,
          referenceCode: orderNumber,
          status: "BERHASIL",
          title: `Pembelian Produk UMKM (${cartItems.length} item)`,
          description: `Pesanan ${orderNumber} — ${cartItems.map((i) => i.product.name).join(", ")}`,
        },
      });

      // Double-entry ledger: debit 2102 (Member Voluntary Liability) for internal savings settlement, 1101 (Cash/PG) for external PG
      const isInternalSavings = parsed.data.paymentMethod === "TABUNGAN_ANGGOTA";
      await tx.ledgerEntry.createMany({
        data: [
          {
            txGroupId,
            accountCode: isInternalSavings ? "2102" : "1101",
            accountName: isInternalSavings
              ? "Kewajiban Pos Tabungan Anggota (Pembayaran Internal)"
              : `Kas Penerimaan Marketplace (${parsed.data.paymentMethod})`,
            capitalInstrument: "OPERASIONAL",
            debit: totalAmount,
            credit: 0,
            memo: `Order ${orderNumber}`,
          },
          {
            txGroupId,
            accountCode: revenueModel === "TRADING_MARGIN" ? "4101" : "4102",
            accountName:
              revenueModel === "TRADING_MARGIN"
                ? "Pendapatan Perdagangan Komoditas & UMKM"
                : "Pendapatan Komisi Pemasaran Digital",
            capitalInstrument: "OPERASIONAL",
            debit: 0,
            credit: totalAmount,
            memo: `Order ${orderNumber}`,
          },
        ],
      });

      // Award Poin Investasi
      const freshProfile = await tx.memberProfile.findUnique({
        where: { userId: session.user.id },
      });
      if (freshProfile) {
        const nextPoints = freshProfile.pointsBalance + pointsEarned;
        const tier = computeTierProgress(nextPoints);
        await tx.memberProfile.update({
          where: { userId: session.user.id },
          data: { pointsBalance: nextPoints, tierLevel: tier.currentTier },
        });
      }

      await tx.cartItem.deleteMany({ where: { userId: session.user.id } });

      return order;
    });

    await recordAuditLog({
      actorId: session.user.id,
      actorName: session.user.fullName,
      actorRole: session.roleCodes[0] ?? "ANGGOTA",
      action: "MARKETPLACE_CHECKOUT_PO",
      entityType: "Order",
      entityId: createdOrder.id,
      after: { orderNumber, totalAmount, revenueModel, pointsEarned },
    });

    return NextResponse.json({ ok: true, deduplicated: false, order: createdOrder, pointsEarned });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Checkout gagal diproses." },
      { status: 500 }
    );
  }
}
