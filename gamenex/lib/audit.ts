import { prisma } from "@/lib/prisma";
import { getClientInfo } from "@/lib/request";

type AuditInput = {
  actorId?: string | null;
  gameCenterId?: string | null;
  action: string;
  entity?: string;
  entityId?: string;
  meta?: Record<string, string | number | boolean | null>;
};

export async function writeAudit(input: AuditInput) {
  try {
    const { ip } = await getClientInfo();
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        gameCenterId: input.gameCenterId ?? null,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId,
        meta: input.meta,
        ip,
      },
    });
  } catch (error) {
    console.error("audit log failed", error);
  }
}