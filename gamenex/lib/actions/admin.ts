
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { getAdminLocale } from "@/lib/admin-i18n";
import type { AdminFormState } from "@/lib/admin-types";

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function refresh() {
  revalidatePath("/admin", "layout");
}

export async function approveGameCenterAction(
  formData: FormData
): Promise<void> {
  const viewer = await requireAdmin("gamecenters.review");
  const id = text(formData, "id");

  if (!id) return;

  const result = await prisma.gameCenter.updateMany({
    where: {
      id,
      adminReviewStatus: "PENDING",
      ownerApprovalStatus: {
        in: ["NOT_REQUIRED", "APPROVED"],
      },
    },
    data: {
      adminReviewStatus: "APPROVED",
      operationalStatus: "ACTIVE",
      adminRejectionReason: null,
      adminReviewedAt: new Date(),
    },
  });

  if (result.count === 0) return;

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
  const locale = await getAdminLocale();
  const isEn = locale === "en";

  const id = text(formData, "id");
  const reason = text(formData, "reason");

  if (!id) {
    return {
      error: isEn
        ? "Invalid gaming center ID."
        : "شناسه گیم‌نت معتبر نیست.",
    };
  }

  if (reason.length < 5) {
    return {
      error: isEn
        ? "The rejection reason must be at least 5 characters."
        : "دلیل رد باید حداقل ۵ حرف باشد.",
    };
  }

  if (reason.length > 500) {
    return {
      error: isEn
        ? "The rejection reason cannot exceed 500 characters."
        : "دلیل رد حداکثر می‌تواند ۵۰۰ حرف باشد.",
    };
  }

  const result = await prisma.gameCenter.updateMany({
    where: {
      id,
      adminReviewStatus: "PENDING",
      ownerApprovalStatus: {
        in: ["NOT_REQUIRED", "APPROVED"],
      },
    },
    data: {
      adminReviewStatus: "REJECTED",
      adminRejectionReason: reason,
      adminReviewedAt: new Date(),
    },
  });

  if (result.count === 0) {
    return {
      error: isEn
        ? "This request cannot be reviewed in its current state, or legal owner approval is still pending."
        : "این درخواست در وضعیت قابل بررسی نیست یا تأیید مالک قانونی هنوز انجام نشده است.",
    };
  }

  await writeAudit({
    actorId: viewer.id,
    gameCenterId: id,
    action: "gamecenter.reject",
    entity: "GameCenter",
    entityId: id,
    meta: { reason },
  });

  refresh();

  return {
    ok: isEn
      ? "The gaming center request has been rejected."
      : "درخواست گیم‌نت رد شد.",
  };
}

export async function setGameCenterStatusAction(
  formData: FormData
): Promise<void> {
  const viewer = await requireAdmin("gamecenters.suspend");
  const id = text(formData, "id");
  const target = text(formData, "status");

  if (!id || (target !== "SUSPENDED" && target !== "ACTIVE")) {
    return;
  }

  const center = await prisma.gameCenter.findUnique({
    where: { id },
    select: {
      adminReviewStatus: true,
      operationalStatus: true,
    },
  });

  if (!center || center.adminReviewStatus !== "APPROVED") {
    return;
  }

  if (target === "SUSPENDED") {
    if (center.operationalStatus !== "ACTIVE") return;
  } else {
    if (center.operationalStatus !== "SUSPENDED") return;
  }

  const result = await prisma.gameCenter.updateMany({
    where: {
      id,
      adminReviewStatus: "APPROVED",
      operationalStatus: center.operationalStatus,
    },
    data: {
      operationalStatus: target,
    },
  });

  if (result.count === 0) return;

  await writeAudit({
    actorId: viewer.id,
    gameCenterId: id,
    action:
      target === "SUSPENDED"
        ? "gamecenter.suspend"
        : "gamecenter.unsuspend",
    entity: "GameCenter",
    entityId: id,
  });

  refresh();
}

export async function setUserStatusAction(
  formData: FormData
): Promise<void> {
  const viewer = await requireAdmin("users.block");
  const userId = text(formData, "userId");
  const status = text(formData, "status");

  if (
    !userId ||
    (status !== "ACTIVE" && status !== "BLOCKED") ||
    userId === viewer.id
  ) {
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
