
"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";

const FIXED_PLANS = {
  "free-intro": {
    name: "رایگان معرفی",
    minDuration: 0,
    maxDuration: 365,
  },
  "free-trial": {
    name: "رایگان آزمایشی",
    minDuration: 1,
    maxDuration: 365,
  },
  normal: {
    name: "معمولی",
    minDuration: 1,
    maxDuration: 365,
  },
  pro: {
    name: "پرو",
    minDuration: 1,
    maxDuration: 365,
  },
  "pro-plus": {
    name: "پرو پلاس",
    minDuration: 1,
    maxDuration: 365,
  },
} as const;

const ALLOWED_FEATURES = [
  "publicProfile",
  "logo",
  "banner",
  "gallery",
  "editDescription",
  "location",
  "contact",
  "openingHours",
  "publicFacilities",
  "addConsole",
  "addPc",
  "editDevices",
  "deviceAvailability",
  "repairStatus",
  "deviceCategories",
  "controllerTracking",
  "startEndSession",
  "autoCalculate",
  "pcHourlyRate",
  "consoleHourlyRate",
  "peakPricing",
  "hourlyPackages",
  "dailyPackages",
  "weeklyPackages",
  "monthlyPackages",
  "packageDiscounts",
  "saveCalculations",
  "calculationHistory",
  "createTournament",
  "tournamentEntryFee",
  "tournamentCapacity",
  "playerRegistration",
  "waitlist",
  "knockoutBracket",
  "groupStage",
  "tournamentResults",
  "resultAppeals",
  "tournamentHistory",
  "comments",
  "replyToComments",
  "ratings",
  "followers",
  "likes",
  "playerVisitHistory",
  "reservations",
  "buffet",
  "buffetProducts",
  "buffetPrices",
  "buffetOrders",
  "automaticOrderInvoice",
  "billiards",
  "foosball",
  "boardGames",
  "dailyIncomeReport",
  "monthlyIncomeReport",
  "playHoursReport",
  "consoleUsageReport",
  "pcUsageReport",
  "bestSellingProductsReport",
  "tournamentReport",
  "playersReport",
  "excelExport",
  "activityHistory",
  "currentPlanInfo",
  "subscriptionExpiry",
  "paymentHistory",
  "renewSubscription",
  "upgradeSubscription",
  "remainingCredit",
  "publicProfile",
] as const;

function readText(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function readNumber(formData: FormData, key: string) {
  const raw = readText(formData, key);

  if (!raw) {
    throw new Error("لطفاً همه مقادیر عددی را وارد کن.");
  }

  const value = Number(raw);

  if (!Number.isSafeInteger(value)) {
    throw new Error("مقدار عددی معتبر نیست.");
  }

  return value;
}

function readSlug(formData: FormData) {
  const slug = readText(formData, "slug");

  if (!Object.prototype.hasOwnProperty.call(FIXED_PLANS, slug)) {
    throw new Error("شناسه پلن معتبر نیست.");
  }

  return slug as keyof typeof FIXED_PLANS;
}

function validatePlan(formData: FormData, slug: keyof typeof FIXED_PLANS) {
  const definition = FIXED_PLANS[slug];

  const description = readText(formData, "description");
  const durationDays = readNumber(formData, "durationDays");
  const price = readNumber(formData, "price");
  const consoles = readNumber(formData, "maxConsoles");
  const pcs = readNumber(formData, "maxPcs");

  if (description.length > 2000) {
    throw new Error("توضیحات پلن نباید بیشتر از ۲۰۰۰ کاراکتر باشد.");
  }

  if (
    durationDays < definition.minDuration ||
    durationDays > definition.maxDuration
  ) {
    throw new Error("مدت پلن معتبر نیست.");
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

  const features: Prisma.InputJsonValue = {
    features: uniqueFeatures,
    limits: {
      consoles: consoles === 0 ? null : consoles,
      pcs: pcs === 0 ? null : pcs,
    },
    capabilities: {
      buffet: uniqueFeatures.includes("buffet"),
      billiards: uniqueFeatures.includes("billiards"),
      foosball: uniqueFeatures.includes("foosball"),
      boardGames: uniqueFeatures.includes("boardGames"),
    },
  };

  return {
    name: definition.name,
    description,
    durationDays,
    price,
    features,
  };
}

export async function savePlanAction(formData: FormData) {
  const viewer = await requireAdmin("plans.manage");
  const slug = readSlug(formData);
  const data = validatePlan(formData, slug);

  const plan = await prisma.subscriptionPlan.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      price: true,
      durationDays: true,
      features: true,
    },
  });

  if (!plan) {
    throw new Error(
      "این پلن هنوز در پایگاه داده ثبت نشده است. ابتدا باید پلن‌های اولیه ایجاد شوند.",
    );
  }

  await prisma.subscriptionPlan.update({
    where: { id: plan.id },
    data: {
      name: data.name,
      description: data.description,
      durationDays: data.durationDays,
      price: data.price,
      features: data.features,
    },
  });

  await writeAudit({
    actorId: viewer.id,
    action: "subscription.plan.update",
    entity: "SubscriptionPlan",
    entityId: plan.id,
    meta: {
      slug,
      name: data.name,
      oldDescription: plan.description,
      newDescription: data.description,
      oldPrice: plan.price,
      newPrice: data.price,
      oldDurationDays: plan.durationDays,
      newDurationDays: data.durationDays,
      oldFeatures: JSON.stringify(plan.features),
      newFeatures: JSON.stringify(data.features),
    },
  });

  revalidatePath("/admin/plans");
  revalidatePath(`/admin/plans/${slug}`);
}

export async function togglePlanStatusAction(formData: FormData) {
  const viewer = await requireAdmin("plans.manage");
  const slug = readSlug(formData);

  const plan = await prisma.subscriptionPlan.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  });

  if (!plan) {
    throw new Error("پلن موردنظر پیدا نشد.");
  }

  const nextStatus = !plan.isActive;

  await prisma.subscriptionPlan.update({
    where: { id: plan.id },
    data: {
      isActive: nextStatus,
    },
  });

  await writeAudit({
    actorId: viewer.id,
    action: nextStatus
      ? "subscription.plan.activate"
      : "subscription.plan.deactivate",
    entity: "SubscriptionPlan",
    entityId: plan.id,
    meta: {
      slug,
      name: plan.name,
      isActive: nextStatus,
    },
  });

  revalidatePath("/admin/plans");
  revalidatePath(`/admin/plans/${slug}`);
}
