import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { getClientInfo } from "@/lib/request";
import { hashPassword } from "@/lib/password";
import {
  ALL_PERMISSIONS,
  PERMISSIONS,
  isPermission,
  type Permission,
} from "@/lib/permissions";
import type { AccountTypeValue } from "@/lib/constants";

export const SESSION_COOKIE = "gx-session";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const LOGIN_WINDOW = 15 * 60 * 1000;
const MAX_FAILED_BY_IDENTIFIER = 5;
const MAX_FAILED_BY_IP = 30;

export type Viewer = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  accountType: AccountTypeValue;
  isOwner: boolean;
  roleName: string | null;
  permissions: Permission[];
  sessionId: string;
};

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

let dummyHash: Promise<string> | null = null;

export function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword("gamenex-dummy-password");
  return dummyHash;
}

export async function createSession(
  userId: string,
  accountType: AccountTypeValue
) {
  const token = randomBytes(32).toString("base64url");
  const ttl = accountType === "ADMIN" ? 8 * HOUR : 30 * DAY;
  const expiresAt = new Date(Date.now() + ttl);
  const { ip, userAgent } = await getClientInfo();

  await prisma.session.create({
    data: { userId, tokenHash: hashToken(token), ip, userAgent, expiresAt },
  });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.updateMany({
      where: { tokenHash: hashToken(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  store.delete(SESSION_COOKIE);
}

function resolvePermissions(isOwner: boolean, stored: string[]): Permission[] {
  if (isOwner) return [...ALL_PERMISSIONS];
  return stored.filter(isPermission).filter((p) => !PERMISSIONS[p].ownerOnly);
}

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      user: { include: { adminProfile: { include: { role: true } } } },
    },
  });

  if (!session || session.revokedAt || session.expiresAt <= new Date()) {
    return null;
  }
  if (session.user.status !== "ACTIVE") return null;

  if (Date.now() - session.lastUsedAt.getTime() > 10 * 60 * 1000) {
    await prisma.session.update({
      where: { id: session.id },
      data: { lastUsedAt: new Date() },
    });
  }

  const user = session.user;
  const profile = user.adminProfile;
  const isOwner = profile?.isOwner ?? false;

  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    accountType: user.accountType,
    isOwner,
    roleName: profile?.role?.name ?? null,
    permissions:
      user.accountType === "ADMIN"
        ? resolvePermissions(isOwner, profile?.role?.permissions ?? [])
        : [],
    sessionId: session.id,
  };
});

export async function requireViewer(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  return viewer;
}

export async function requireAdmin(permission?: Permission): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.accountType !== "ADMIN") redirect("/dashboard");
  if (permission && !viewer.permissions.includes(permission)) {
    redirect("/admin/no-access");
  }
  return viewer;
}

export async function isLoginBlocked(
  identifier: string,
  ip: string
): Promise<boolean> {
  const since = new Date(Date.now() - LOGIN_WINDOW);
  const [byIdentifier, byIp] = await Promise.all([
    prisma.loginAttempt.count({
      where: { identifier, success: false, createdAt: { gte: since } },
    }),
    prisma.loginAttempt.count({
      where: { ip, success: false, createdAt: { gte: since } },
    }),
  ]);
  return byIdentifier >= MAX_FAILED_BY_IDENTIFIER || byIp >= MAX_FAILED_BY_IP;
}

export async function recordLoginAttempt(
  identifier: string,
  ip: string,
  success: boolean
) {
  await prisma.loginAttempt.create({ data: { identifier, ip, success } });
}

export async function clearFailedAttempts(identifier: string) {
  await prisma.loginAttempt.deleteMany({
    where: { identifier, success: false },
  });
}