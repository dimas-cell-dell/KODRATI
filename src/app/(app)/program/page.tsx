import React from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ProgramClient } from "@/components/ProgramClient";

export const dynamic = "force-dynamic";

export default async function ProgramPage() {
  const session = await getSessionUser();
  if (!session) return null;

  const [events, myRegs, proposals] = await Promise.all([
    prisma.programEvent.findMany({ orderBy: { eventDate: "asc" } }),
    prisma.eventRegistration.findMany({ where: { userId: session.user.id } }),
    prisma.governanceProposal.findMany({
      include: { votes: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const regMap = new Map(myRegs.map((r) => [r.eventId, r]));

  return (
    <ProgramClient
      events={events.map((ev) => {
        const reg = regMap.get(ev.id);
        return {
          id: ev.id,
          title: ev.title,
          category: ev.category,
          dateLabel: ev.dateLabel,
          mode: ev.mode,
          location: ev.location,
          directorate: ev.directorate,
          quota: ev.quota,
          registeredCount: ev.registeredCount,
          pointsReward: ev.pointsReward,
          imageUrl: ev.imageUrl,
          description: ev.description,
          ticketCode: reg?.ticketCode ?? null,
        };
      })}
      proposals={proposals.map((p) => {
        const myVote = p.votes.find((v) => v.userId === session.user.id);
        return {
          id: p.id,
          title: p.title,
          level: p.level,
          summary: p.summary,
          status: p.status,
          closesAt: p.closesAt.toISOString(),
          totalVotes: p.votes.length,
          yesVotes: p.votes.filter((v) => v.choice === "SETUJU").length,
          myChoice: myVote?.choice ?? null,
        };
      })}
    />
  );
}
