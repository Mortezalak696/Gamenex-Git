
"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";

function readText(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function readNumber(formData: FormData, key: string) {
  const value = Number(formData.get(key));
  if (!Number.isSafeInteger(value)) {
    throw new Error("مقدار عددی معتبر نیست.");
  }
  return value;
}

function readFeatures(formData: FormData): Prisma.InputJsonValue {
  const raw = readText(formData, "features");

  if (!raw || raw.length > 20000) {
    throw new Error("اطلاعات امکانات پلن معتبر نیست.");
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("ساختار JSON امکانات معتبر نیست.");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("امکانات باید یک شیء JSON باشند.");
  }

  return parsed as Prisma.InputJsonValue;
}

function validatePlan(formData: FormData) {
  const name = readText(formData, "name");
  const slug = readText(formData, "slug").toLowerCase();
  const durationDays = readNumber(formData, "durationDays");
  const price = readNumber(formData, "price");
  const features = readFeatures(formData);

  if (name.length < 2 || name.length > 60) {
    throw new Error("نام پلن باید بین ۲ تا ۶۰ حرف باشد.");
  }

  if (!/^[a-z0-9-]{2,40}$/.test(slug)) {
    throw new Error("شناسه پلن باید انگلیسی و شامل حروف کوچک، عدد یا خط تیره باشد.");
  }

  if (durationDays < 1 || durationDays > 365) {
    throw new Error("مدت پلن باید بین ۱ تا ۳۶۵ روز باشد.");
  }

  if (price < 0 || price > 2_000_000_000) {
    throw new Error("قیمت پلن معتبر نیست.");
  }

  return { name, slug, durationDays, price, features };
}

export async function savePlanAction(formData: FormData) {
  const viewer = await requireAdmin("plans.manage");
  const id = readText(formData, "id");
  const data = validatePlan(formData);

  if (id) {
    const existing = await prisma.subscriptionPlan.findUnique({
      where: { id },
      select: { id: true, name: true, slug: true, price: true },
    });

    if (!existing) {
      throw new Error("پلن موردنظر پیدا نشد.");
    }

    await prisma.subscriptionPlan.update({
      where: { id },
      data,
    });

    await writeAudit({
      actorId: viewer.id,
      action: "subscription.plan.update",
      entity: "SubscriptionPlan",
      entityId: id,
      meta: {
        name: data.name,
        slug: data.slug,
        price: data.price,
        durationDays: data.durationDays,
      },
    });
  } else {
    const sortOrder = await prisma.subscriptionPlan.count();

    const created = await prisma.subscriptionPlan.create({
      data: {
        ...data,
        sortOrder,
        isActive: true,
      },
      select: { id: true },
    });

    await writeAudit({
      actorId: viewer.id,
      action: "subscription.plan.create",
      entity: "SubscriptionPlan",
      entityId: created.id,
      meta: {
        name: data.name,
        slug: data.slug,
        price: data.price,
        durationDays: data.durationDays,
      },
    });
  }

  revalidatePath("/admin/plans");
}

export async function togglePlanStatusAction(formData: FormData) {
  const viewer = await requireAdmin("plans.manage");
  const id = readText(formData, "id");

  if (!id) {
    throw new Error("شناسه پلن معتبر نیست.");
  }

  const plan = await prisma.subscriptionPlan.findUnique({
    where: { id },
    select: { id: true, name: true, isActive: true },
  });

  if (!plan) {
    throw new Error("پلن موردنظر پیدا نشد.");
  }

  await prisma.subscriptionPlan.update({
    where: { id },
    data: { isActive: !plan.isActive },
  });

  await writeAudit({
    actorId: viewer.id,
    action: plan.isActive
      ? "subscription.plan.deactivate"
      : "subscription.plan.activate",
    entity: "SubscriptionPlan",
    entityId: id,
    meta: {
      name: plan.name,
      isActive: !plan.isActive,
    },
  });

  revalidatePath("/admin/plans");
}
