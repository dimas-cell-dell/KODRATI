import { prisma } from "./prisma";
import { getSessionUser } from "./auth";
import { STAKEHOLDER_GROUPS, StakeholderGroupKey } from "./domain";
import type {
  ShellCartItem,
  ShellMessage,
  ShellNotification,
  ShellUser,
} from "@/components/AppShell";

export async function getAppShellData() {
  const session = await getSessionUser();
  if (!session) {
    throw new Error("Database belum di-seed. Jalankan npm run db:setup.");
  }

  const [cartRows, notifRows, msgRows] = await Promise.all([
    prisma.cartItem.findMany({
      where: { userId: session.user.id },
      include: { product: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.message.findMany({
      where: { recipientId: session.user.id },
      include: { sender: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const profile = session.user.memberProfile;
  const groupKey = (profile?.stakeholderGroup || "PENGOLAH_UMKM") as StakeholderGroupKey;
  const groupInfo = STAKEHOLDER_GROUPS[groupKey] ?? STAKEHOLDER_GROUPS.PENGOLAH_UMKM;

  const shellUser: ShellUser = {
    id: session.user.id,
    fullName: session.user.fullName,
    email: session.user.email,
    avatarInitials: session.user.avatarInitials,
    memberNumber: profile?.memberNumber ?? "KK-2026-000000",
    stakeholderShort: groupInfo.shortLabel,
    regionalUnitName: profile?.regionalUnit?.name ?? "Kantor Pusat KODRATI",
    tierLevel: profile?.tierLevel ?? "SILVER",
    pointsBalance: profile?.pointsBalance ?? 0,
    roleCodes: session.roleCodes,
    activePortal: session.activePortal,
    allowedPortals: session.allowedPortals,
  };

  const cartItems: ShellCartItem[] = cartRows.map((c) => ({
    id: c.id,
    quantity: c.quantity,
    product: {
      id: c.product.id,
      name: c.product.name,
      retailPrice: c.product.retailPrice,
      wholesalePrice: c.product.wholesalePrice,
      minWholesaleQty: c.product.minWholesaleQty,
      discountPercent: c.product.discountPercent,
      unit: c.product.unit,
      stock: c.product.stock,
      imageUrl: c.product.imageUrl,
    },
  }));

  const notifications: ShellNotification[] = notifRows.map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    category: n.category,
    link: n.link,
    isRead: n.isRead,
    createdAt: n.createdAt.toISOString(),
  }));

  const messages: ShellMessage[] = msgRows.map((m) => ({
    id: m.id,
    senderName: m.sender.fullName,
    subject: m.subject,
    body: m.body,
    isRead: m.isRead,
    createdAt: m.createdAt.toISOString(),
  }));

  return {
    session,
    shellUser,
    cartItems,
    notifications,
    messages,
  };
}
