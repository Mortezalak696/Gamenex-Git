"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  clearFailedAttempts,
  createSession,
  destroySession,
  getDummyHash,
  isLoginBlocked,
  recordLoginAttempt,
} from "@/lib/auth";
import { getPrefs } from "@/lib/prefs-server";
import { authDict } from "@/lib/i18n-auth";
import {
  cleanName,
  isStrongPassword,
  isValidName,
  normalizeEmail,
  normalizePhone,
  parseIdentifier,
} from "@/lib/validation";
import { writeAudit } from "@/lib/audit";
import { getClientInfo } from "@/lib/request";
import type { AuthFormState } from "@/lib/auth-types";

function field(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "");
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

export async function registerAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const { locale } = await getPrefs();
  const t = authDict[locale];

  const typeRaw = field(formData, "accountType");
  if (typeRaw !== "GAMENET_OWNER" && typeRaw !== "PLAYER") {
    return { error: t.errors.generic };
  }
  const accountType = typeRaw;

  const firstName = cleanName(field(formData, "firstName"));
  const lastName = cleanName(field(formData, "lastName"));
  const phoneRaw = field(formData, "phone");
  const emailRaw = field(formData, "email");
  const password = field(formData, "password");
  const confirm = field(formData, "confirm");

  const values = { firstName, lastName, phone: phoneRaw, email: emailRaw };
  const fieldErrors: Record<string, string> = {};

  if (!isValidName(firstName)) fieldErrors.firstName = t.errors.nameLength;
  if (!isValidName(lastName)) fieldErrors.lastName = t.errors.nameLength;

  const phone = normalizePhone(phoneRaw);
  if (!phone) fieldErrors.phone = t.errors.phoneInvalid;

  const email = normalizeEmail(emailRaw);
  if (!email) fieldErrors.email = t.errors.emailInvalid;

  if (!isStrongPassword(password)) fieldErrors.password = t.errors.passwordWeak;
  else if (password !== confirm) fieldErrors.confirm = t.errors.passwordMismatch;

  if (field(formData, "terms") !== "on") fieldErrors.terms = t.errors.termsRequired;

  if (Object.keys(fieldErrors).length > 0 || !phone || !email) {
    return { fieldErrors, values };
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ phone }, { email }] },
    select: { phone: true, email: true },
  });
  if (existing) {
    if (existing.phone === phone) fieldErrors.phone = t.errors.phoneTaken;
    if (existing.email === email) fieldErrors.email = t.errors.emailTaken;
    return { fieldErrors, values };
  }

  let userId: string;
  try {
    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        phone,
        email,
        passwordHash: await hashPassword(password),
        accountType,
      },
      select: { id: true },
    });
    userId = user.id;
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { error: t.errors.phoneTaken, values };
    }
    console.error("register failed", error);
    return { error: t.errors.generic, values };
  }

  await createSession(userId, accountType);
  await writeAudit({
    actorId: userId,
    action: "auth.register",
    entity: "User",
    entityId: userId,
    meta: { accountType },
  });

  redirect("/dashboard");
}

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const { locale } = await getPrefs();
  const t = authDict[locale];

  const raw = field(formData, "identifier");
  const password = field(formData, "password");
  const values = { identifier: raw };

  const parsed = parseIdentifier(raw);
  if (!parsed || !password || password.length > 200) {
    return { error: t.errors.invalidCredentials, values };
  }

  const { ip } = await getClientInfo();
  if (await isLoginBlocked(parsed.value, ip)) {
    return { error: t.errors.tooManyAttempts, values };
  }

  const user = await prisma.user.findFirst({
    where: parsed.kind === "email" ? { email: parsed.value } : { phone: parsed.value },
  });

  const passwordOk = await verifyPassword(
    password,
    user ? user.passwordHash : await getDummyHash()
  );

  if (!user || !passwordOk) {
    await recordLoginAttempt(parsed.value, ip, false);
    return { error: t.errors.invalidCredentials, values };
  }

  if (user.status !== "ACTIVE") {
    return { error: t.errors.blocked, values };
  }

  await clearFailedAttempts(parsed.value);
  await recordLoginAttempt(parsed.value, ip, true);
  await createSession(user.id, user.accountType);
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  await writeAudit({
    actorId: user.id,
    action: "auth.login",
    entity: "User",
    entityId: user.id,
  });

  redirect(user.accountType === "ADMIN" ? "/admin" : "/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}