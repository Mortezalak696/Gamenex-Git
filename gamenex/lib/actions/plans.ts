
"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";

const ALLOWED_FEATURES = [
  "publicProfile", "logo", "banner", "gallery", "editDescription",
  "location", "contact", "openingHours", "publicFacilities",
  "addConsole", "addPc", "editDevices", "deviceAvailability",
  "repairStatus", "deviceCategories", "controllerTracking",
  "startEndSession", "autoCalculate", "pcHourlyRate", "consoleHourlyRate",
  "peakPricing", "hourlyPackages", "dailyPackages", "weeklyPackages",
  "monthlyPackages", "packageDiscounts", "saveCalculations",
  "calculationHistory",
  "createTournament", "tournamentEntryFee", "tournamentCapacity",
  "playerRegistration", "waitlist", "knockoutBracket", "groupStage",
  "tournamentResults", "resultAppeals", "tournamentHistory",
  "comments", "replyToComments", "ratings", "followers", "likes",
  "playerVisitHistory", "reservations",
  "buffet", "buffetProducts", "buffetPrices", "buffetOrders",
  "automaticOrderInvoice", "billiards", "foosball", "boardGames",
  "dailyIncomeReport", "monthlyIncomeReport", "playHoursReport",
  "consoleUsageReport", "pcUsageReport", "bestSellingProductsReport",
  "tournamentReport", "playersReport", "excelExport", "activityHistory",
  "currentPlanInfo", "subscriptionExpiry", "paymentHistory",
  "renewSubscription", "upgradeSubscription", "remainingCredit",
] as const;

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

function validatePlan(formData: FormData) {
  const name = readText(formData, "name");
  const slug = readText(formData, "slug").toLowerCase();
  const durationDays = readNumber(formData, "durationDays");
  const price = readNumber(formData, "price");
  const consoles = readNumber(formData, "maxConsoles");
  const pcs = readNumber(formData, "maxPcs");

  if (name.length < 2 || name.length > 60) {
    throw new Error("نام پلن باید بین ۲ تا ۶۰ حرف باشد.");
  }
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) {
    throw new Error("شناسه پلن باید انگلیسی و معتبر باشد.");
  }
  if (durationDays < 1 || durationDays > 365) {
    throw new Error("مدت پلن باید بین ۱ تا ۳۶۵ روز باشد.");
  }
  if (price < 0 || price > 2_000_000_000) {
    throw new Error("قیمت پلن معتبر نیست.");
  }
  if (consoles < 0 || pcs < 0 || consoles > 1000 || pcs > 1000) {
    throw new Error("محدودیت دستگاه‌ها معتبر نیست.");
  }

  const selectedFeatures = formData
    .getAll("features")
    .map(String)
    .filter((feature) =>
      (ALLOWED_FEATURES as readonly string[]).includes(feature),
    );

  const uniqueFeatures = [...new Set(selectedFeatures)];

  const capabilities = {
    buffet: uniqueFeatures.includes("buffet"),
    billiards: uniqueFeatures.includes("billiards"),
    foosball: uniqueFeatures.includes("foosball"),
    boardGames: uniqueFeatures.includes("boardGames"),
  };

  const features: Prisma.InputJsonValue = {
    features: uniqueFeatures,
    limits: {
      consoles: consoles === 0 ? null : consoles,
      pcs: pcs === 0 ? null : pcs,
    },
    capabilities,
  };

  return { name, slug, durationDays, price, features };
}

export async function savePlanAction(formData: FormData) {
  const viewer = await requireAdmin("plans.manage");
  const id = readText(formData, "id");
  const data = validatePlan(formData);

  const duplicate = await prisma.subscriptionPlan.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });

  if (duplicate && duplicate.id !== id) {
    throw new Error(
      "این شناسه قبلاً استفاده شده است. برای هر پلن شناسه متفاوت وارد کن.",
    );
  }

  try {
    if (id) {
      const existing = await prisma.subscriptionPlan.findUnique({
        where: { id },
        select: { id: true },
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
          features: JSON.stringify(data.features),
        },
      });
    } else {
      const lastPlan = await prisma.subscriptionPlan.findFirst({
        orderBy: { sortOrder: "desc" },
        select: { sortOrder: true },
      });

      const created = await prisma.subscriptionPlan.create({
        data: {
          ...data,
          sortOrder: (lastPlan?.sortOrder ?? -1) + 1,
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
          features: JSON.stringify(data.features),
        },
      });
    }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new Error("این شناسه انگلیسی قبلاً ثبت شده است.");
    }
    throw error;
  }

  revalidatePath("/admin/plans");
}

export async function togglePlanStatusAction(formData: FormData) {
  const viewer = await requireAdmin("plans.manage");
  const id = readText(formData, "id");

  if (!id) throw new Error("شناسه پلن معتبر نیست.");

  const plan = await prisma.subscriptionPlan.findUnique({
    where: { id },
    select: { id: true, name: true, isActive: true },
  });

  if (!plan) throw new Error("پلن موردنظر پیدا نشد.");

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
    meta: { name: plan.name, isActive: !plan.isActive },
  });

  revalidatePath("/admin/plans");
}

export async function deletePlanAction(formData: FormData) {
  const viewer = await requireAdmin("plans.manage");
  const id = readText(formData, "id");

  if (!id) throw new Error("شناسه پلن معتبر نیست.");

  const plan = await prisma.subscriptionPlan.findUnique({
    where: { id },
    include: {
      _count: {
        select: { subscriptions: true },
      },
    },
  });

  if (!plan) throw new Error("پلن موردنظر پیدا نشد.");

  if (plan._count.subscriptions > 0) {
    throw new Error(
      "این پلن سابقه اشتراک دارد و برای حفظ سوابق قابل حذف نیست. می‌توانی آن را غیرفعال کنی.",
    );
  }

  await prisma.subscriptionPlan.delete({
    where: { id },
  });

  await writeAudit({
    actorId: viewer.id,
    action: "subscription.plan.delete",
    entity: "SubscriptionPlan",
    entityId: id,
    meta: { name: plan.name, slug: plan.slug },
  });

  revalidatePath("/admin/plans");
}
