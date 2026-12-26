"use server";

import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { normalizeEmail, isStrongPassword } from "@/lib/validation";
import { getPrefs } from "@/lib/prefs-server";
import { passwordResetDict } from "@/lib/i18n-password-reset";
import { getClientInfo } from "@/lib/request";
import { sendPasswordResetEmail } from "@/lib/email";
import type { AuthFormState } from "@/lib/auth-types";

function field(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "");
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function forgotPasswordAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const { locale } = await getPrefs();
  const t = passwordResetDict[locale];

  const email = normalizeEmail(field(formData, "email"));

  if (!email) {
    return {
      fieldErrors: { email: t.errors.emailInvalid },
      values: { email: field(formData, "email") },
    };
  }

  const { ip } = await getClientInfo();
  const now = new Date();
  const since = new Date(now.getTime() - 15 * 60 * 1000);

  const identifier = `password-reset:${sha256(email)}`;

  const [emailAttempts, ipAttempts] = await Promise.all([
    prisma.loginAttempt.count({
      where: {
        identifier,
        success: false,
        createdAt: { gte: since },
      },
    }),
    ip === "unknown"
      ? Promise.resolve(0)
      : prisma.loginAttempt.count({
          where: {
            identifier: { startsWith: "password-reset:" },
            ip,
            success: false,
            createdAt: { gte: since },
          },
        }),
  ]);

  if (emailAttempts >= 3 || ipAttempts >= 10) {
    return { success: t.forgot.success };
  }

  await prisma.loginAttempt.create({
    data: {
      identifier,
      ip: ip === "unknown" ? null : ip,
      success: false,
    },
  });

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) {
    return { success: t.forgot.success };
  }

  const appUrl = process.env.APP_URL;

  if (!appUrl) {
    console.error("Password recovery configuration is incomplete.");
    return { success: t.forgot.success };
  }

  let baseUrl: URL;

  try {
    baseUrl = new URL(appUrl);

    if (
      baseUrl.protocol !== "https:" &&
      baseUrl.hostname !== "localhost"
    ) {
      throw new Error("APP_URL must use HTTPS.");
    }
  } catch {
    console.error("Password recovery APP_URL is invalid.");
    return { success: t.forgot.success };
  }

  const token = randomBytes(32).toString("base64url");
  const tokenHash = sha256(token);
  const expiresAt = new Date(now.getTime() + 30 * 60 * 1000);

  const resetToken = await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
    select: { id: true },
  });

  const resetUrl = new URL("/reset-password", baseUrl);
  resetUrl.searchParams.set("token", token);

  try {
    await sendPasswordResetEmail(
      email,
      resetUrl.toString(),
      locale
    );

    await prisma.passwordResetToken.updateMany({
      where: {
        userId: user.id,
        id: { not: resetToken.id },
        usedAt: null,
      },
      data: { usedAt: now },
    });
  } catch {
    await prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: now },
    });

    console.error("Password recovery email delivery failed.");
  }

  return { success: t.forgot.success };
}

export async function resetPasswordAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const { locale } = await getPrefs();
  const t = passwordResetDict[locale];

  const token = field(formData, "token");
  const password = field(formData, "password");
  const confirm = field(formData, "confirm");

  if (!token || token.length > 200) {
    return { error: t.reset.invalidToken };
  }

  const fieldErrors: Record<string, string> = {};

  if (!isStrongPassword(password)) {
    fieldErrors.password = t.errors.passwordWeak;
  } else if (password !== confirm) {
    fieldErrors.confirm = t.errors.passwordMismatch;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const tokenHash = sha256(token);

  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      userId: true,
      expiresAt: true,
      usedAt: true,
    },
  });

  if (
    !resetToken ||
    resetToken.usedAt ||
    resetToken.expiresAt <= new Date()
  ) {
    return { error: t.reset.invalidToken };
  }

  const passwordHash = await hashPassword(password);
  const now = new Date();

  try {
    await prisma.$transaction(async (tx) => {
      const consumed = await tx.passwordResetToken.updateMany({
        where: {
          id: resetToken.id,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });

      if (consumed.count !== 1) {
        throw new Error("INVALID_RESET_TOKEN");
      }

      await tx.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash },
      });

      await tx.session.updateMany({
        where: {
          userId: resetToken.userId,
          revokedAt: null,
        },
        data: { revokedAt: now },
      });

      await tx.passwordResetToken.updateMany({
        where: {
          userId: resetToken.userId,
          usedAt: null,
        },
        data: { usedAt: now },
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "INVALID_RESET_TOKEN"
    ) {
      return { error: t.reset.invalidToken };
    }

    console.error("Password reset operation failed.");
    return { error: t.errors.generic };
  }

  return { success: t.reset.success };
}