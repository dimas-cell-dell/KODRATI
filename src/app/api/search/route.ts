import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await getSessionUser();
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim() || "";

  if (q.length < 2) {
    return NextResponse.json({ products: [], projects: [], programs: [], transactions: [] });
  }

  const [products, projects, programs, transactions] = await Promise.all([
    prisma.product.findMany({
      where: {
        OR: [{ name: { contains: q } }, { description: { contains: q } }, { category: { contains: q } }],
      },
      take: 5,
      select: { id: true, name: true, retailPrice: true, category: true, stock: true },
    }),
    prisma.crowdfundingProject.findMany({
      where: {
        OR: [{ title: { contains: q } }, { sector: { contains: q } }],
      },
      take: 4,
      select: { id: true, title: true, sector: true, targetAmount: true, collectedAmount: true },
    }),
    prisma.programEvent.findMany({
      where: {
        OR: [{ title: { contains: q } }, { description: { contains: q } }],
      },
      take: 4,
      select: { id: true, title: true, dateLabel: true, category: true },
    }),
    session
      ? prisma.savingsTransaction.findMany({
          where: {
            userId: session.user.id,
            OR: [{ title: { contains: q } }, { referenceCode: { contains: q } }],
          },
          take: 5,
          orderBy: { createdAt: "desc" },
          select: { id: true, title: true, amount: true, direction: true, referenceCode: true },
        })
      : Promise.resolve([]),
  ]);

  return NextResponse.json({ products, projects, programs, transactions });
}
