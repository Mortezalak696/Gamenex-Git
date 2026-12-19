
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import {
  ASSIGNABLE_PERMISSIONS,
  type Permission,
} from "@/lib/permissions";

function getText(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function getPermissions(formData: FormData): Permission[] {
  return formData
    .getAll("permissions")
    .map(String)
    .filter((value): value is Permission =>
      ASSIGNABLE_PERMISSIONS.includes(value as Permission)
    );
}

function refresh() {
  revalidatePath("/admin/roles");
  revalidatePath("/admin", "layout");
}

export async function createAdminRoleAction(formData: FormData) {
  const viewer = await requireAdmin("admins.manage");
  const name = getText(formData, "name");
  const description = getText(formData, "description");
  const permissions = getPermissions(formData);

  if (name.length < 2 || name.length > 50) return;
  if (description.length > 200) return;

  const exists = await prisma.adminRole.findUnique({
    where: { name },
    select: { id: true },
  });

  if (exists) return;

  const role = await prisma.adminRole.create({
    data: {
      name,
      description: description || null,
      permissions,
      isSystem: false,
    },
  });

  await writeAudit({
    actorId: viewer.id,
    action: "admin_role.create",
    entity: "AdminRole",
    entityId: role.id,
    meta: { name },
  });

  refresh();
}

export async function updateAdminRoleAction(formData: FormData) {
  const viewer = await requireAdmin("admins.manage");
  const id = getText(formData, "id");
  const name = getText(formData, "name");
  const description = getText(formData, "description");
  const permissions = getPermissions(formData);

  if (!id || name.length < 2 || name.length > 50) return;
  if (description.length > 200) return;

  const role = await prisma.adminRole.findUnique({
    where: { id },
    select: { id: true, isSystem: true },
  });

  if (!role || role.isSystem) return;

  const duplicate = await prisma.adminRole.findFirst({
    where: { name, NOT: { id } },
    select: { id: true },
  });

  if (duplicate) return;

  await prisma.adminRole.update({
    where: { id },
    data: {
      name,
      description: description || null,
      permissions,
    },
  });

  await writeAudit({
    actorId: viewer.id,
    action: "admin_role.update",
    entity: "AdminRole",
    entityId: id,
    meta: { name },
  });

  refresh();
}

export async function deleteAdminRoleAction(formData: FormData) {
  const viewer = await requireAdmin("admins.manage");
  const id = getText(formData, "id");

  if (!id) return;

  const role = await prisma.adminRole.findUnique({
    where: { id },
    include: { _count: { select: { admins: true } } },
  });

  if (!role || role.isSystem || role._count.admins > 0) return;

  await prisma.adminRole.delete({ where: { id } });

  await writeAudit({
    actorId: viewer.id,
    action: "admin_role.delete",
    entity: "AdminRole",
    entityId: id,
    meta: { name: role.name },
  });

  refresh();
}
