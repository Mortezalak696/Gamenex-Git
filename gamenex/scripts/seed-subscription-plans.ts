
import "dotenv/config";
import { Prisma } from "../app/generated/prisma/client";
import { prisma } from "../lib/prisma";

const commonFeatures = [
  "publicProfile",
  "logo",
  "banner",
  "gallery",
  "editDescription",
  "location",
  "contact",
  "openingHours",
  "publicFacilities",
  "comments",
  "ratings",
  "followers",
  "likes",
  "currentPlanInfo",
  "subscriptionExpiry",
];

const normalFeatures = [
  ...commonFeatures,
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
  "reservations",
  "dailyIncomeReport",
  "monthlyIncomeReport",
  "playHoursReport",
  "consoleUsageReport",
  "pcUsageReport",
  "tournamentReport",
  "playersReport",
  "activityHistory",
  "paymentHistory",
  "renewSubscription",
  "upgradeSubscription",
  "remainingCredit",
];

const proFeatures = [
  ...normalFeatures,
  "buffet",
  "buffetProducts",
  "buffetPrices",
  "buffetOrders",
  "automaticOrderInvoice",
  "billiards",
  "foosball",
  "boardGames",
  "bestSellingProductsReport",
];

const allFeatures = [
  ...proFeatures,
  "replyToComments",
  "playerVisitHistory",
  "excelExport",
];

const plans = [
  {
    name: "رایگان معرفی",
    slug: "free-intro",
    description: "نمایش و معرفی عمومی گیم‌نت بدون ابزارهای مدیریتی.",
    durationDays: 0,
    price: 0,
    features: {
      features: commonFeatures,
      limits: { consoles: 0, pcs: 0 },
    },
    sortOrder: 1,
  },
  {
    name: "رایگان آزمایشی",
    slug: "free-trial",
    description: "دسترسی آزمایشی هفت‌روزه به امکانات پلن پرو.",
    durationDays: 7,
    price: 0,
    features: {
      features: proFeatures,
      limits: { consoles: 10, pcs: 20 },
    },
    sortOrder: 2,
  },
  {
    name: "معمولی",
    slug: "normal",
    description: "امکانات پایه مدیریت گیم‌نت و دستگاه‌ها.",
    durationDays: 30,
    price: 700000,
    features: {
      features: normalFeatures,
      limits: { consoles: 5, pcs: 10 },
    },
    sortOrder: 3,
  },
  {
    name: "پرو",
    slug: "pro",
    description: "امکانات معمولی به‌همراه بوفه و امکانات جانبی.",
    durationDays: 30,
    price: 1500000,
    features: {
      features: proFeatures,
      limits: { consoles: 10, pcs: 20 },
    },
    sortOrder: 4,
  },
  {
    name: "پرو پلاس",
    slug: "pro-plus",
    description: "دسترسی کامل به امکانات تعریف‌شده سامانه.",
    durationDays: 30,
    price: 2200000,
    features: {
      features: allFeatures,
      limits: { consoles: null, pcs: null },
    },
    sortOrder: 5,
  },
] satisfies Array<{
  name: string;
  slug: string;
  description: string;
  durationDays: number;
  price: number;
  features: Prisma.InputJsonValue;
  sortOrder: number;
}>;

async function main() {
  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { slug: plan.slug },
      update: {},
      create: {
        ...plan,
        isActive: true,
      },
    });
  }

  console.log("Five subscription plans are ready.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
