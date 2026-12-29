```tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  savePlanAction,
  togglePlanStatusAction,
} from "@/lib/actions/plans";
import {
  formatAdminDate,
  formatAdminNumber,
  getAdminLocale,
  getAdminMessages,
} from "@/lib/admin-i18n";
import styles from "./page.module.css";

type PageProps = {
  params: Promise<{ slug: string }>;
};

const PLAN_NAMES: Record<string, { fa: string; en: string }> = {
  "free-intro": { fa: "رایگان معرفی", en: "Free introductory" },
  "free-trial": { fa: "رایگان آزمایشی", en: "Free trial" },
  normal: { fa: "معمولی", en: "Normal" },
  pro: { fa: "پرو", en: "Pro" },
  "pro-plus": { fa: "پرو پلاس", en: "Pro Plus" },
};

const FEATURE_GROUPS = [
  {
    title: { fa: "پروفایل عمومی", en: "Public profile" },
    items: [
      ["publicProfile", "نمایش پروفایل عمومی", "Public profile visibility"],
      ["logo", "لوگو", "Logo"],
      ["banner", "بنر", "Banner"],
      ["gallery", "گالری تصاویر", "Image gallery"],
      ["editDescription", "ویرایش توضیحات", "Edit description"],
      ["location", "موقعیت مکانی", "Location"],
      ["contact", "اطلاعات تماس", "Contact information"],
      ["openingHours", "ساعات کاری", "Opening hours"],
      ["publicFacilities", "امکانات عمومی", "Public facilities"],
    ],
  },
  {
    title: { fa: "دستگاه‌ها", en: "Devices" },
    items: [
      ["addConsole", "افزودن کنسول", "Add consoles"],
      ["addPc", "افزودن کامپیوتر", "Add PCs"],
      ["editDevices", "ویرایش دستگاه‌ها", "Edit devices"],
      ["deviceAvailability", "وضعیت در دسترس بودن دستگاه", "Device availability"],
      ["repairStatus", "وضعیت تعمیر دستگاه", "Device repair status"],
      ["deviceCategories", "دسته‌بندی دستگاه‌ها", "Device categories"],
      ["controllerTracking", "مدیریت دسته‌های بازی", "Controller management"],
    ],
  },
  {
    title: { fa: "مدیریت زمان و محاسبات", en: "Time and billing" },
    items: [
      ["startEndSession", "شروع و پایان سانس", "Start and end sessions"],
      ["autoCalculate", "محاسبه خودکار هزینه", "Automatic cost calculation"],
      ["pcHourlyRate", "تعرفه ساعتی کامپیوتر", "PC hourly rate"],
      ["consoleHourlyRate", "تعرفه ساعتی کنسول", "Console hourly rate"],
      ["peakPricing", "تعرفه ساعات شلوغ", "Peak-hour pricing"],
      ["hourlyPackages", "پکیج ساعتی", "Hourly packages"],
      ["dailyPackages", "پکیج روزانه", "Daily packages"],
      ["weeklyPackages", "پکیج هفتگی", "Weekly packages"],
      ["monthlyPackages", "پکیج ماهانه", "Monthly packages"],
      ["packageDiscounts", "تخفیف پکیج‌ها", "Package discounts"],
      ["saveCalculations", "ذخیره محاسبات", "Save calculations"],
      ["calculationHistory", "تاریخچه محاسبات", "Calculation history"],
    ],
  },
  {
    title: { fa: "تورنمنت", en: "Tournaments" },
    items: [
      ["createTournament", "ایجاد تورنمنت", "Create tournaments"],
      ["tournamentEntryFee", "هزینه ورود تورنمنت", "Tournament entry fee"],
      ["tournamentCapacity", "ظرفیت تورنمنت", "Tournament capacity"],
      ["playerRegistration", "ثبت‌نام بازیکنان", "Player registration"],
      ["waitlist", "لیست انتظار", "Waitlist"],
      ["knockoutBracket", "جدول حذفی", "Knockout bracket"],
      ["groupStage", "مرحله گروهی", "Group stage"],
      ["tournamentResults", "ثبت نتایج", "Record results"],
      ["resultAppeals", "اعتراض به نتایج", "Result appeals"],
      ["tournamentHistory", "تاریخچه تورنمنت", "Tournament history"],
    ],
  },
  {
    title: { fa: "تعامل با بازیکنان", en: "Player engagement" },
    items: [
      ["comments", "نظرات بازیکنان", "Player comments"],
      ["replyToComments", "پاسخ به نظرات", "Reply to comments"],
      ["ratings", "امتیازدهی", "Ratings"],
      ["followers", "دنبال‌کنندگان", "Followers"],
      ["likes", "پسندیدن", "Likes"],
      ["playerVisitHistory", "تاریخچه بازدید بازیکنان", "Player visit history"],
      ["reservations", "رزرو", "Reservations"],
    ],
  },
  {
    title: { fa: "بوفه و امکانات جانبی", en: "Buffet and additional facilities" },
    items: [
      ["buffet", "مدیریت بوفه", "Buffet management"],
      ["buffetProducts", "محصولات بوفه", "Buffet products"],
      ["buffetPrices", "قیمت‌گذاری محصولات", "Product pricing"],
      ["buffetOrders", "سفارش‌های بوفه", "Buffet orders"],
      ["automaticOrderInvoice", "صدور خودکار فاکتور سفارش", "Automatic order invoices"],
      ["billiards", "بیلیارد", "Billiards"],
      ["foosball", "فوتبال‌دستی", "Foosball"],
      ["boardGames", "بازی‌های رومیزی", "Board games"],
    ],
  },
  {
    title: { fa: "گزارش‌ها و سوابق", en: "Reports and records" },
    items: [
      ["dailyIncomeReport", "گزارش درآمد روزانه", "Daily income report"],
      ["monthlyIncomeReport", "گزارش درآمد ماهانه", "Monthly income report"],
      ["playHoursReport", "گزارش ساعات بازی", "Playtime report"],
      ["consoleUsageReport", "گزارش استفاده از کنسول", "Console usage report"],
      ["pcUsageReport", "گزارش استفاده از کامپیوتر", "PC usage report"],
      ["bestSellingProductsReport", "گزارش محصولات پرفروش", "Best-selling products report"],
      ["tournamentReport", "گزارش تورنمنت‌ها", "Tournament report"],
      ["playersReport", "گزارش بازیکنان", "Player report"],
      ["excelExport", "خروجی اکسل", "Excel export"],
      ["activityHistory", "تاریخچه فعالیت‌ها", "Activity history"],
    ],
  },
  {
    title: { fa: "اشتراک و پرداخت", en: "Subscription and payments" },
    items: [
      ["currentPlanInfo", "نمایش پلن فعلی", "Current plan information"],
      ["subscriptionExpiry", "نمایش تاریخ انقضای اشتراک", "Subscription expiry date"],
      ["paymentHistory", "تاریخچه پرداخت‌ها", "Payment history"],
      ["renewSubscription", "تمدید اشتراک", "Renew subscription"],
      ["upgradeSubscription", "ارتقای اشتراک", "Upgrade subscription"],
      ["remainingCredit", "اعتبار باقی‌مانده برای ارتقا", "Remaining upgrade credit"],
    ],
  },
] as const;

const STATUS_LABELS: Record<string, { fa: string; en: string }> = {
  PENDING: { fa: "در انتظار بررسی", en: "Pending review" },
  APPROVED: { fa: "تأیید شده", en: "Approved" },
  REJECTED: { fa: "رد شده", en: "Rejected" },
  SUSPENDED: { fa: "تعلیق شده", en: "Suspended" },
  ACTIVE: { fa: "فعال", en: "Active" },
  INACTIVE: { fa: "غیرفعال", en: "Inactive" },
  NOT_SUBMITTED: { fa: "ارسال نشده", en: "Not submitted" },
  NOT_REQUIRED: { fa: "نیازی نیست", en: "Not required" },
  EXPIRED: { fa: "منقضی شده", en: "Expired" },
  CANCELED: { fa: "لغو شده", en: "Canceled" },
  PENDING_PAYMENT: { fa: "در انتظار پرداخت", en: "Pending payment" },
};

function readFeatureConfig(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { features: [] as string[], consoles: 0, pcs: 0 };
  }

  const config = value as {
    features?: unknown;
    limits?: {
      consoles?: unknown;
      pcs?: unknown;
    };
  };

  const features = Array.isArray(config.features)
    ? config.features.filter(
        (item): item is string => typeof item === "string",
      )
    : [];

  const consoles =
    typeof config.limits?.consoles === "number"
      ? config.limits.consoles
      : 0;

  const pcs =
    typeof config.limits?.pcs === "number"
      ? config.limits.pcs
      : 0;

  return { features, consoles, pcs };
}

function fullName(user: {
  firstName: string;
  lastName: string;
}) {
  return `${user.firstName} ${user.lastName}`.trim();
}

function statusClass(value: string) {
  if (["ACTIVE", "APPROVED"].includes(value)) return styles.statusGood;
  if (["PENDING", "PENDING_PAYMENT", "NOT_SUBMITTED"].includes(value))
    return styles.statusWaiting;
  if (["REJECTED", "SUSPENDED", "CANCELED"].includes(value))
    return styles.statusBad;
  return styles.statusNeutral;
}

function statusLabel(value: string, locale: "fa" | "en") {
  return STATUS_LABELS[value]?.[locale] ?? value;
}

function formatPrice(value: number | null, locale: "fa" | "en") {
  return `${formatAdminNumber(value ?? 0, locale)} ${locale === "fa" ? "تومان" : "Toman"}`;
}

function formatDate(value: Date | null, locale: "fa" | "en") {
  if (!value) return "—";
  return formatAdminDate(value, locale);
}

export default async function AdminPlanDetailsPage({
  params,
}: PageProps) {
  await requireAdmin("plans.manage");

  const locale = await getAdminLocale();
  const t = getAdminMessages(locale);
  const isFa = locale === "fa";

  const { slug } = await params;
  const planNames = PLAN_NAMES[slug];

  if (!planNames) notFound();

  const name = planNames[locale];

  const plan = await prisma.subscriptionPlan.findUnique({
    where: { slug },
    include: {
      _count: {
        select: {
          subscriptions: true,
        },
      },
    },
  });

  if (!plan) notFound();

  const gameCenters = await prisma.gameCenter.findMany({
    where: {
      subscriptions: {
        some: {
          planId: plan.id,
        },
      },
    },
    include: {
      panelOwner: {
        select: {
          firstName: true,
          lastName: true,
          phone: true,
          email: true,
        },
      },
      createdBy: {
        select: {
          firstName: true,
          lastName: true,
          phone: true,
          email: true,
        },
      },
      subscriptions: {
        where: {
          planId: plan.id,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
        select: {
          status: true,
          startsAt: true,
          endsAt: true,
          createdAt: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const config = readFeatureConfig(plan.features);
  const now = new Date();

  const activeSubscriptions = gameCenters.filter((center) => {
    const subscription = center.subscriptions[0];

    return (
      subscription?.status === "ACTIVE" &&
      (!subscription.endsAt || subscription.endsAt >= now)
    );
  }).length;

  const enabledFeatures = FEATURE_GROUPS.reduce(
    (total, group) =>
      total +
      group.items.filter(([key]) =>
        config.features.includes(key),
      ).length,
    0,
  );

  const text = {
    back: isFa ? "بازگشت به مدیریت پلن‌ها" : "Back to subscription plans",
    management: isFa ? "مدیریت اشتراک" : "Subscription management",
    description: isFa
      ? "تنظیمات، قابلیت‌ها و گیم‌نت‌های استفاده‌کننده از این پلن"
      : "Settings, features and gaming centers using this plan",
    planActive: isFa ? "پلن فعال است" : "Plan is active",
    planInactive: isFa ? "پلن غیرفعال است" : "Plan is inactive",
    identifier: isFa ? "شناسه" : "ID",
    currentPrice: isFa ? "قیمت فعلی" : "Current price",
    nextPrice: isFa ? "قیمت خرید و تمدید بعدی" : "Price for new purchases and renewals",
    duration: isFa ? "مدت اعتبار" : "Duration",
    noExpiry: isFa ? "بدون انقضا" : "No expiry",
    days: isFa ? "روز" : "days",
    definedDuration: isFa ? "مدت تعریف‌شده برای پلن" : "Configured plan duration",
    totalSubscriptions: isFa ? "کل اشتراک‌های ثبت‌شده" : "Total subscriptions",
    previousRecords: isFa ? "شامل سوابق قبلی" : "Including previous records",
    activeSubscriptions: isFa ? "اشتراک‌های فعال" : "Active subscriptions",
    currentTime: isFa ? "در زمان مشاهده صفحه" : "At the time of viewing",
    mainInfo: isFa ? "اطلاعات اصلی پلن" : "Main plan information",
    mainInfoDescription: isFa ? "نام، قیمت، مدت اعتبار و توضیحات" : "Name, price, duration and description",
    planName: isFa ? "نام پلن" : "Plan name",
    fixedName: isFa ? "نام و شناسه پلن ثابت است." : "The plan name and identifier are fixed.",
    priceToman: isFa ? "قیمت به تومان" : "Price in Toman",
    durationDays: isFa ? "مدت اعتبار به روز" : "Duration in days",
    introDuration: isFa
      ? "برای پلن رایگان معرفی، صفر یعنی بدون انقضا."
      : "For the free introductory plan, zero means no expiry.",
    planDescription: isFa ? "توضیحات پلن" : "Plan description",
    descriptionPlaceholder: isFa
      ? "توضیح کوتاهی درباره این پلن بنویس..."
      : "Write a short description of this plan...",
    deviceLimits: isFa ? "محدودیت دستگاه‌ها" : "Device limits",
    deviceLimitsDescription: isFa
      ? "تعداد کنسول و کامپیوتر مجاز برای این پلن"
      : "Allowed number of consoles and PCs for this plan",
    zeroUnlimited: isFa
      ? "عدد صفر به معنی نامحدود است. غیرفعال‌بودن قابلیت افزودن دستگاه، با تنظیم محدودیت به‌تنهایی دسترسی ایجاد نمی‌کند."
      : "Zero means unlimited. Setting a device limit does not grant access if the device feature is disabled.",
    maxConsoles: isFa ? "حداکثر کنسول" : "Maximum consoles",
    maxPcs: isFa ? "حداکثر کامپیوتر" : "Maximum PCs",
    features: isFa ? "قابلیت‌های پلن" : "Plan features",
    enabled: isFa ? "قابلیت فعال است." : "features are enabled.",
    of: isFa ? "از مجموع قابلیت‌های تعریف‌شده فعال است." : "of the defined features are enabled.",
    save: isFa ? "ذخیره تغییرات پلن" : "Save plan changes",
    cancel: isFa ? "بازگشت بدون ذخیره" : "Back without saving",
    centers: isFa ? "گیم‌نت‌های دارای این اشتراک" : "Gaming centers with this subscription",
    centersDescription: isFa
      ? "تمام گیم‌نت‌هایی که سابقه دریافت این پلن را دارند، همراه با آخرین اشتراک ثبت‌شده‌شان نمایش داده می‌شوند."
      : "All gaming centers that have previously received this plan are shown with their latest recorded subscription.",
    centerCount: isFa ? "تعداد گیم‌نت‌ها" : "Gaming centers",
    inactiveSubscriptions: isFa ? "اشتراک غیرفعال یا پایان‌یافته" : "Inactive or expired subscriptions",
    emptyTitle: isFa
      ? "هنوز گیم‌نتی با این پلن ثبت نشده است"
      : "No gaming centers have this plan yet",
    emptyDescription: isFa
      ? "بعد از ثبت اشتراک برای یک گیم‌نت، اطلاعات آن در این قسمت نمایش داده می‌شود."
      : "Once a subscription is registered for a gaming center, its information will appear here.",
    tableNote: isFa
      ? "اطلاعات این جدول فقط برای مشاهده است. برای تغییر اطلاعات هر گیم‌نت باید از بخش مدیریت گیم‌نت‌ها اقدام کنی."
      : "This table is read-only. To change a gaming center's information, use the gaming center management section.",
    salesStatus: isFa ? "وضعیت فروش پلن" : "Plan sales status",
    salesDescription: isFa
      ? "فعال یا غیرفعال‌کردن امکان خرید این پلن"
      : "Enable or disable the ability to purchase this plan",
    deactivateNotice: isFa
      ? "غیرفعال‌کردن پلن فقط خریدهای جدید را متوقف می‌کند و اشتراک‌های فعال فعلی را به‌تنهایی لغو نمی‌کند."
      : "Disabling this plan only stops new purchases. It does not automatically cancel existing active subscriptions.",
    deactivate: isFa ? "غیرفعال‌کردن پلن" : "Deactivate plan",
    activate: isFa ? "فعال‌کردن پلن" : "Activate plan",
    gameCenter: isFa ? "گیم‌نت" : "Gaming center",
    publicId: isFa ? "شناسه عمومی" : "Public ID",
    contact: isFa ? "اطلاعات تماس گیم‌نت" : "Gaming center contact",
    panelOwner: isFa ? "مدیر پنل" : "Panel manager",
    submitter: isFa ? "ثبت‌کننده درخواست" : "Request submitted by",
    location: isFa ? "موقعیت و آدرس" : "Location and address",
    typeDevices: isFa ? "نوع و دستگاه‌ها" : "Type and devices",
    requestStatus: isFa ? "وضعیت درخواست" : "Request status",
    ownerApproval: isFa ? "تأیید مالک" : "Owner approval",
    adminReview: isFa ? "بررسی مدیر" : "Admin review",
    operationalStatus: isFa ? "وضعیت فعالیت" : "Operational status",
    subscriptionStatus: isFa ? "وضعیت اشتراک" : "Subscription status",
    subscriptionStart: isFa ? "شروع اشتراک" : "Subscription start",
    subscriptionEnd: isFa ? "پایان اشتراک" : "Subscription end",
    centerCreated: isFa ? "تاریخ ثبت گیم‌نت" : "Gaming center created",
    notes: isFa ? "توضیحات" : "Description",
    rejectionReason: isFa ? "دلیل رد درخواست" : "Rejection reason",
    legalOwner: isFa ? "مالک قانونی" : "Legal owner",
    manager: isFa ? "مدیر" : "Manager",
    tenant: isFa ? "مستأجر" : "Tenant",
    coordinates: isFa ? "مختصات" : "Coordinates",
    deviceCount: isFa ? "تعداد دستگاه" : "Device count",
  };

  return (
    <div className={styles.page} dir={isFa ? "rtl" : "ltr"}>
      <header className={styles.header}>
        <div className={styles.headerMain}>
          <Link href="/admin/plans" className={styles.backLink}>
            <span>{isFa ? "→" : "←"}</span>
            {text.back}
          </Link>

          <div className={styles.titleLine}>
            <div className={styles.planIcon}>GC</div>
            <div>
              <div className={styles.eyebrow}>{text.management}</div>
              <h1 className={styles.title}>{name}</h1>
            </div>
          </div>

          <p className={styles.description}>{text.description}</p>
        </div>

        <div className={styles.headerSide}>
          <span
            className={
              plan.isActive ? styles.activeBadge : styles.inactiveBadge
            }
          >
            <span className={styles.statusDot} />
            {plan.isActive ? text.planActive : text.planInactive}
          </span>
          <span className={styles.slug}>
            {text.identifier}: {plan.slug}
          </span>
        </div>
      </header>

      <section className={styles.summary}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{text.currentPrice}</span>
          <strong className={styles.statValue}>
            {formatPrice(plan.price, locale)}
          </strong>
          <span className={styles.statHint}>{text.nextPrice}</span>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statLabel}>{text.duration}</span>
          <strong className={styles.statValue}>
            {plan.durationDays === 0
              ? text.noExpiry
              : `${formatAdminNumber(plan.durationDays, locale)} ${text.days}`}
          </strong>
          <span className={styles.statHint}>{text.definedDuration}</span>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statLabel}>{text.totalSubscriptions}</span>
          <strong className={styles.statValue}>
            {formatAdminNumber(plan._count.subscriptions, locale)}
          </strong>
          <span className={styles.statHint}>{text.previousRecords}</span>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statLabel}>{text.activeSubscriptions}</span>
          <strong className={styles.statValue}>
            {formatAdminNumber(activeSubscriptions, locale)}
          </strong>
          <span className={styles.statHint}>{text.currentTime}</span>
        </div>
      </section>

      <form action={savePlanAction} className={styles.form}>
        <input type="hidden" name="slug" value={slug} />

        <section className={styles.section}>
          <div className={styles.sectionTitle}>
            <div className={styles.sectionIcon}>۱</div>
            <div>
              <h2>{text.mainInfo}</h2>
              <p>{text.mainInfoDescription}</p>
            </div>
          </div>

          <div className={styles.fields}>
            <label className={styles.field}>
              <span>{text.planName}</span>
              <input value={name} disabled />
              <small>{text.fixedName}</small>
            </label>

            <label className={styles.field}>
              <span>{text.priceToman}</span>
              <input
                type="number"
                name="price"
                min="0"
                max="2000000000"
                defaultValue={plan.price ?? 0}
                required
              />
            </label>

            <label className={styles.field}>
              <span>{text.durationDays}</span>
              <input
                type="number"
                name="durationDays"
                min={slug === "free-intro" ? 0 : 1}
                max="365"
                defaultValue={plan.durationDays}
                required
              />
              <small>{text.introDuration}</small>
            </label>

            <label className={`${styles.field} ${styles.full}`}>
              <span>{text.planDescription}</span>
              <textarea
                name="description"
                rows={4}
                maxLength={2000}
                defaultValue={plan.description}
                placeholder={text.descriptionPlaceholder}
              />
            </label>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionTitle}>
            <div className={styles.sectionIcon}>۲</div>
            <div>
              <h2>{text.deviceLimits}</h2>
              <p>{text.deviceLimitsDescription}</p>
            </div>
          </div>

          <div className={styles.limitNotice}>{text.zeroUnlimited}</div>

          <div className={styles.fields}>
            <label className={styles.field}>
              <span>{text.maxConsoles}</span>
              <input
                type="number"
                name="maxConsoles"
                min="0"
                max="1000"
                defaultValue={config.consoles}
                required
              />
            </label>

            <label className={styles.field}>
              <span>{text.maxPcs}</span>
              <input
                type="number"
                name="maxPcs"
                min="0"
                max="1000"
                defaultValue={config.pcs}
                required
              />
            </label>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionTitle}>
            <div className={styles.sectionIcon}>۳</div>
            <div>
              <h2>{text.features}</h2>
              <p>
                {formatAdminNumber(enabledFeatures, locale)} {text.enabled}
                {" "}
                {text.of}
              </p>
            </div>
          </div>

          <div className={styles.groups}>
            {FEATURE_GROUPS.map((group) => {
              const enabledCount = group.items.filter(([key]) =>
                config.features.includes(key),
              ).length;

              return (
                <div className={styles.group} key={group.title.fa}>
                  <div className={styles.groupHeader}>
                    <h3>{group.title[locale]}</h3>
                    <span>
                      {formatAdminNumber(enabledCount, locale)}
                      {isFa ? " از " : " of "}
                      {formatAdminNumber(group.items.length, locale)}
                    </span>
                  </div>

                  <div className={styles.checkGrid}>
                    {group.items.map(([key, faLabel, enLabel]) => (
                      <label className={styles.checkItem} key={key}>
                        <input
                          type="checkbox"
                          name="features"
                          value={key}
                          defaultChecked={config.features.includes(key)}
                        />
                        <span>{isFa ? faLabel : enLabel}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className={styles.actions}>
          <button type="submit" className={styles.saveButton}>
            {text.save}
          </button>
          <Link href="/admin/plans" className={styles.cancelButton}>
            {text.cancel}
          </Link>
        </div>
      </form>

      <section className={styles.section}>
        <div className={styles.sectionTitle}>
          <div className={styles.sectionIcon}>۴</div>
          <div>
            <h2>{text.centers}</h2>
            <p>{text.centersDescription}</p>
          </div>
        </div>

        <div className={styles.gameCenterStats}>
          <div>
            <span>{text.centerCount}</span>
            <strong>
              {formatAdminNumber(gameCenters.length, locale)}
            </strong>
          </div>
          <div>
            <span>{text.activeSubscriptions}</span>
            <strong>
              {formatAdminNumber(activeSubscriptions, locale)}
            </strong>
          </div>
          <div>
            <span>{text.inactiveSubscriptions}</span>
            <strong>
              {formatAdminNumber(
                gameCenters.length - activeSubscriptions,
                locale,
              )}
            </strong>
          </div>
        </div>

        {gameCenters.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>GC</div>
            <h3>{text.emptyTitle}</h3>
            <p>{text.emptyDescription}</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{text.gameCenter}</th>
                  <th>{text.publicId}</th>
                  <th>{text.contact}</th>
                  <th>{text.panelOwner}</th>
                  <th>{text.submitter}</th>
                  <th>{text.location}</th>
                  <th>{text.typeDevices}</th>
                  <th>{text.requestStatus}</th>
                  <th>{text.ownerApproval}</th>
                  <th>{text.adminReview}</th>
                  <th>{text.operationalStatus}</th>
                  <th>{text.subscriptionStatus}</th>
                  <th>{text.subscriptionStart}</th>
                  <th>{text.subscriptionEnd}</th>
                  <th>{text.centerCreated}</th>
                  <th>{text.notes}</th>
                  <th>{text.rejectionReason}</th>
                </tr>
              </thead>

              <tbody>
                {gameCenters.map((center) => {
                  const subscription = center.subscriptions[0];

                  return (
                    <tr key={center.id}>
                      <td>
                        <div className={styles.centerName}>
                          <span className={styles.centerAvatar}>
                            {center.name.slice(0, 1)}
                          </span>
                          <strong>{center.name}</strong>
                        </div>
                      </td>

                      <td>
                        <span className={styles.code}>{center.publicId}</span>
                      </td>

                      <td>
                        <div className={styles.cellStack}>
                          <strong>{center.phone}</strong>
                        </div>
                      </td>

                      <td>
                        <div className={styles.cellStack}>
                          <strong>{fullName(center.panelOwner)}</strong>
                          <span>{center.panelOwner.phone}</span>
                          <span>{center.panelOwner.email}</span>
                        </div>
                      </td>

                      <td>
                        <div className={styles.cellStack}>
                          <strong>{fullName(center.createdBy)}</strong>
                          <span>{center.createdBy.phone}</span>
                          <span>{center.createdBy.email}</span>
                        </div>
                        <span className={styles.subtleText}>
                          {center.submitterRole === "LEGAL_OWNER"
                            ? text.legalOwner
                            : center.submitterRole === "MANAGER"
                              ? text.manager
                              : text.tenant}
                        </span>
                      </td>

                      <td>
                        <div className={styles.cellStack}>
                          <strong>
                            {center.province}، {center.city}
                          </strong>
                          <span>{center.address}</span>
                          {center.latitude !== null &&
                            center.longitude !== null && (
                              <span>
                                {text.coordinates}: {center.latitude}، {center.longitude}
                              </span>
                            )}
                        </div>
                      </td>

                      <td>
                        <div className={styles.cellStack}>
                          <strong>{center.type}</strong>
                          <span>
                            {text.deviceCount}:{" "}
                            {formatAdminNumber(center.deviceCount, locale)}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className={`${styles.status} ${statusClass(center.status)}`}>
                          {statusLabel(center.status, locale)}
                        </span>
                      </td>

                      <td>
                        <span className={`${styles.status} ${statusClass(center.ownerApprovalStatus)}`}>
                          {statusLabel(center.ownerApprovalStatus, locale)}
                        </span>
                      </td>

                      <td>
                        <span className={`${styles.status} ${statusClass(center.adminReviewStatus)}`}>
                          {statusLabel(center.adminReviewStatus, locale)}
                        </span>
                        {center.adminReviewedAt && (
                          <div className={styles.subtleText}>
                            {formatDate(center.adminReviewedAt, locale)}
                          </div>
                        )}
                      </td>

                      <td>
                        <span className={`${styles.status} ${statusClass(center.operationalStatus)}`}>
                          {statusLabel(center.operationalStatus, locale)}
                        </span>
                      </td>

                      <td>
                        {subscription ? (
                          <span className={`${styles.status} ${statusClass(subscription.status)}`}>
                            {statusLabel(subscription.status, locale)}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td>{formatDate(subscription?.startsAt ?? null, locale)}</td>
                      <td>{formatDate(subscription?.endsAt ?? null, locale)}</td>
                      <td>{formatDate(center.createdAt, locale)}</td>

                      <td>
                        <span className={styles.longText}>
                          {center.description || "—"}
                        </span>
                      </td>

                      <td>
                        <span className={styles.longText}>
                          {center.adminRejectionReason ||
                            center.rejectionReason ||
                            "—"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <p className={styles.tableNote}>{text.tableNote}</p>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionTitle}>
          <div className={styles.sectionIcon}>۵</div>
          <div>
            <h2>{text.salesStatus}</h2>
            <p>{text.salesDescription}</p>
          </div>
        </div>

        <div className={styles.limitNotice}>{text.deactivateNotice}</div>

        <form action={togglePlanStatusAction}>
          <input type="hidden" name="slug" value={slug} />
          <button
            type="submit"
            className={
              plan.isActive
                ? styles.deactivateButton
                : styles.activateButton
            }
          >
            {plan.isActive ? text.deactivate : text.activate}
          </button>
        </form>
      </section>
    </div>
  );
}
```