import React from "react";
import { prisma } from "@/lib/prisma";
import { canAccessPortal, getSessionUser } from "@/lib/auth";
import { SpiPortalClient } from "@/components/SpiPortalClient";
import { PortalAccessGate } from "@/components/PortalAccessGate";

export const dynamic = "force-dynamic";

export default async function SpiPage() {
  const session = await getSessionUser();
  if (!session) return null;

  if (!canAccessPortal(session.roleCodes, "spi")) {
    return (
      <PortalAccessGate
        portalName="Portal Pengawas Independen & SPI"
        requiredRole="Pengawas Independen / Satuan Pengawas Internal (SPI)"
        demoEmail="suparmaji.spi@kodrati.id"
        demoLabel="Masuk Demo sebagai S. Suparmaji (Ketua Pengawas & SPI)"
        targetPortal="spi"
        targetHref="/spi"
      />
    );
  }

  const [risks, findings, coiList, auditLogs] = await Promise.all([
    prisma.riskItem.findMany({ orderBy: { code: "asc" } }),
    prisma.auditFinding.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.conflictOfInterestDeclaration.findMany({
      include: { user: { select: { fullName: true } } },
      orderBy: { declaredAt: "desc" },
    }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  return (
    <SpiPortalClient
      risks={risks.map((r) => ({
        id: r.id,
        code: r.code,
        category: r.category,
        title: r.title,
        severity: r.severity,
        indicator: r.indicator,
        threshold: r.threshold,
        mitigation: r.mitigation,
        ownerDir: r.ownerDir,
        status: r.status,
      }))}
      findings={findings.map((f) => ({
        id: f.id,
        code: f.code,
        title: f.title,
        directorate: f.directorate,
        severity: f.severity,
        description: f.description,
        capaPlan: f.capaPlan,
        status: f.status,
        reportedTo: f.reportedTo,
        dueDate: f.dueDate.toISOString(),
      }))}
      coiList={coiList.map((c) => ({
        id: c.id,
        fullName: c.user.fullName,
        roleTitle: c.roleTitle,
        relatedParty: c.relatedParty,
        description: c.description,
        mitigation: c.mitigation,
        status: c.status,
        declaredAt: c.declaredAt.toISOString(),
      }))}
      auditLogs={auditLogs.map((a) => ({
        id: a.id,
        actorName: a.actorName,
        actorRole: a.actorRole,
        action: a.action,
        entityType: a.entityType,
        entityId: a.entityId,
        beforeJson: a.beforeJson,
        afterJson: a.afterJson,
        createdAt: a.createdAt.toISOString(),
      }))}
    />
  );
}
