
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { writeAudit } from "@/lib/audit";
import { getAdminLocale } from "@/lib/admin-i18n";
import {
  cleanName,
  isStrongPassword,
  isValidName,
  normalizeEmail,
  normalizePhone,
} from "@/lib/validation";
import type { AdminFormState } from "@/lib/admin-types";

function getText(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

function refresh() {
  revalidatePath("/admin/admins");
  revalidatePath("/admin", "layout");
}

export async function createAdminAccountAction(
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  const viewer = await requireAdmin("admins.manage");
  const locale = await getAdminLocale();
  const isEn = locale === "en";

  const firstName = cleanName(getText(formData, "firstName"));
  const lastName = cleanName(getText(formData, "lastName"));
  const phoneRaw = getText(formData, "phone");
  const emailRaw = getText(formData, "email");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const roleId = getText(formData, "roleId");

  const values = {
    firstName,
    lastName,
    phone: phoneRaw,
    email: emailRaw,
    roleId,
  };

  const fieldErrors: Record<string, string> = {};

  if (!isValidName(firstName)) {
    fieldErrors.firstName = isEn
      ? "First name must be between 2 and 50 characters."
      : "نام باید بین ۲ تا ۵۰ حرف باشد.";
  }

  if (!isValidName(lastName)) {
    fieldErrors.lastName = isEn
      ? "Last name must be between 2 and 50 characters."
      : "نام خانوادگی باید بین ۲ تا ۵۰ حرف باشد.";
  }

  const phone = normalizePhone(phoneRaw);
  if (!phone) {
    fieldErrors.phone = isEn
      ? "Enter a valid mobile number."
      : "شماره موبایل معتبر نیست.";
  }

  const email = normalizeEmail(emailRaw);
  if (!email) {
    fieldErrors.email = isEn
      ? "Enter a valid email address."
      : "ایمیل معتبر نیست.";
  }

  if (!isStrongPassword(password)) {
    fieldErrors.password = isEn
      ? "Password must contain at least 8 characters, including letters and numbers."
      : "رمز عبور باید حداقل ۸ کاراکتر و شامل حروف و عدد باشد.";
  } else if (password !== confirm) {
    fieldErrors.confirm = isEn
      ? "Password confirmation does not match."
      : "تکرار رمز عبور مطابقت ندارد.";
  }

  if (!roleId) {
    fieldErrors.roleId = isEn
      ? "Please select a role."
      : "یک نقش انتخاب کنید.";
  }

  if (Object.keys(fieldErrors).length > 0 || !phone || !email) {
    return { fieldErrors, values };
  }

  const role = await prisma.adminRole.findUnique({
    where: { id: roleId },
    select: { id: true },
  });

  if (!role) {
    return {
      error: isEn
        ? "The selected role is invalid."
        : "نقش انتخاب‌شده معتبر نیست.",
      values,
    };
  }

  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ phone }, { email }],
    },
    select: {
      phone: true,
      email: true,
    },
  });

  if (existing) {
    if (existing.phone === phone) {
      fieldErrors.phone = isEn
        ? "This mobile number is already registered."
        : "این شماره موبایل قبلاً ثبت شده است.";
    }

    if (existing.email === email) {
      fieldErrors.email = isEn
        ? "This email address is already registered."
        : "این ایمیل قبلاً ثبت شده است.";
    }

    return { fieldErrors, values };
  }

  try {
    const passwordHash = await hashPassword(password);

    const user = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          firstName,
          lastName,
          phone,
          email,
          passwordHash,
          accountType: "ADMIN",
        },
        select: { id: true },
      });

      await tx.adminProfile.create({
        data: {
          userId: createdUser.id,
          roleId,
          isOwner: false,
        },
      });

      return createdUser;
    });

    await writeAudit({
      actorId: viewer.id,
      action: "admin.create",
      entity: "User",
      entityId: user.id,
      meta: {
        email,
        roleId,
      },
    });

    refresh();

    return {
      ok: isEn
        ? "Administrator account created successfully."
        : "حساب ادمین با موفقیت ساخته شد.",
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        error: isEn
          ? "This mobile number or email address is already registered."
          : "شماره موبایل یا ایمیل قبلاً ثبت شده است.",
        values,
      };
    }

    console.error("admin account creation failed", error);

    return {
      error: isEn
        ? "Administrator account creation failed. Please try again."
        : "ساخت حساب ادمین انجام نشد. دوباره تلاش کنید.",
      values,
    };
  }
}

export async function updateAdminRoleAssignmentAction(
  formData: FormData
): Promise<void> {
  const viewer = await requireAdmin("admins.manage");

  const userId = getText(formData, "userId");
  const roleId = getText(formData, "roleId");

  if (!userId || !roleId) return;

  const [target, role] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        accountType: true,
        adminProfile: {
          select: {
            isOwner: true,
            roleId: true,
          },
        },
      },
    }),
    prisma.adminRole.findUnique({
      where: { id: roleId },
      select: { id: true },
    }),
  ]);

  if (
    !target ||
    target.accountType !== "ADMIN" ||
    !target.adminProfile ||
    target.adminProfile.isOwner ||
    !role
  ) {
    return;
  }

  if (target.adminProfile.roleId === roleId) return;

  await prisma.adminProfile.update({
    where: { userId },
    data: { roleId },
  });

  await writeAudit({
    actorId: viewer.id,
    action: "admin.role.update",
    entity: "User",
    entityId: userId,
    meta: { roleId },
  });

  refresh();
}

export async function setAdminStatusAction(
  formData: FormData
): Promise<void> {
  const viewer = await requireAdmin("admins.manage");

  const userId = getText(formData, "userId");
  const status = getText(formData, "status");

  if (
    !userId ||
    (status !== "ACTIVE" && status !== "BLOCKED") ||
    userId === viewer.id
  ) {
    return;
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      accountType: true,
      adminProfile: {
        select: { isOwner: true },
      },
    },
  });

  if (
    !target ||
    target.accountType !== "ADMIN" ||
    !target.adminProfile ||
    target.adminProfile.isOwner
  ) {
    return;
  }

  await prisma.user.update({
    where: { id: userId },
    data: { status },
  });

  if (status === "BLOCKED") {
    await prisma.session.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  await writeAudit({
    actorId: viewer.id,
    action: status === "BLOCKED" ? "admin.block" : "admin.unblock",
    entity: "User",
    entityId: userId,
  });

  refresh();
}
