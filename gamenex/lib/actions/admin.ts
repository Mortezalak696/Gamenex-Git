
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import type { AdminFormState } from "@/lib/admin-types";

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function refresh() {
  revalidatePath("/admin", "layout");
}

export async function approveGameCenterAction(formData: FormData): Promise<void> {
  const viewer = await requireAdmin("gamecenters.review");
  const id = text(formData, "id");

  const center = await prisma.gameCenter.findUnique({
    where: { id },
    select: { status: true },
  });

  if (!center || (center.status !== "PENDING" && center.status !== "REJECTED")) {
    return;
  }

  await prisma.gameCenter.update({
    where: { id },
    data: {
      status: "APPROVED",
      rejectionReason: null,
      reviewedAt: new Date(),
    },
  });

  await writeAudit({
    actorId: viewer.id,
    gameCenterId: id,
    action: "gamecenter.approve",
    entity: "GameCenter",
    entityId: id,
  });

  refresh();
}

export async function rejectGameCenterAction(
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  const viewer = await requireAdmin("gamecenters.review");
  const id = text(formData, "id");
  const reason = text(formData, "reason");

  if (reason.length < 5) {
    return { error: "دلیل رد را حداقل ۵ حرف بنویسید." };
  }

  if (reason.length > 500) {
    return { error: "دلیل رد حداکثر ۵۰۰ حرف می‌تواند باشد." };
  }

  const center = await prisma.gameCenter.findUnique({
    where: { id },
    select: { status: true },
  });

  if (!center || center.status !== "PENDING") {
    return { error: "فقط درخواست‌های در انتظار بررسی را می‌توان رد کرد." };
  }

  await prisma.gameCenter.update({
    where: { id },
    data: {
      status: "REJECTED",
      rejectionReason: reason,
      reviewedAt: new Date(),
    },
  });

  await writeAudit({
    actorId: viewer.id,
    gameCenterId: id,
    action: "gamecenter.reject",
    entity: "GameCenter",
    entityId: id,
    meta: { reason },
  });

  refresh();

  return { ok: "درخواست رد شد." };
}

export async function setGameCenterStatusAction(formData: FormData): Promise<void> {
  const viewer = await requireAdmin("gamecenters.suspend");
  const id = text(formData, "id");
  const target = text(formData, "status");

  if (target !== "SUSPENDED" && target !== "APPROVED") {
    return;
  }

  const center = await prisma.gameCenter.findUnique({
    where: { id },
    select: { status: true },
  });

  if (!center) {
    return;
  }

  if (target === "SUSPENDED") {
    if (!["APPROVED", "ACTIVE", "INACTIVE"].includes(center.status)) {
      return;
    }
  } else if (center.status !== "SUSPENDED") {
    return;
  }

  await prisma.gameCenter.update({
    where: { id },
    data: { status: target },
  });

  await writeAudit({
    actorId: viewer.id,
    gameCenterId: id,
    action: target === "SUSPENDED" ? "gamecenter.suspend" : "gamecenter.unsuspend",
    entity: "GameCenter",
    entityId: id,
  });

  refresh();
}

export async function setUserStatusAction(formData: FormData): Promise<void> {
  const viewer = await requireAdmin("users.block");
  const userId = text(formData, "userId");
  const status = text(formData, "status");

  if (status !== "ACTIVE" && status !== "BLOCKED") {
    return;
  }

  if (userId === viewer.id) {
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { accountType: true },
  });

  if (!user || user.accountType === "ADMIN") {
    return;
  }

  await prisma.user.update({
    where: { id: userId },
    data: { status },
  });

  if (status === "BLOCKED") {
    await prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  await writeAudit({
    actorId: viewer.id,
    action: status === "BLOCKED" ? "user.block" : "user.unblock",
    entity: "User",
    entityId: userId,
  });

  refresh();
}
