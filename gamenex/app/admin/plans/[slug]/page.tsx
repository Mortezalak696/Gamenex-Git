
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  savePlanAction,
  togglePlanStatusAction,
} from "@/lib/actions/plans";
import styles from "./page.module.css";

type PageProps = {
  params: Promise<{ slug: string }>;
};

const PLAN_NAMES: Record<string, string> = {
  "free-intro": "رایگان معرفی",
  "free-trial": "رایگان آزمایشی",
  normal: "معمولی",
  pro: "پرو",
  "pro-plus": "پرو پلاس",
};

const FEATURE_GROUPS = [
  {
    title: "پروفایل عمومی",
    items: [
      ["publicProfile", "نمایش پروفایل عمومی"],
      ["logo", "لوگو"],
      ["banner", "بنر"],
      ["gallery", "گالری تصاویر"],
      ["editDescription", "ویرایش توضیحات"],
      ["location", "موقعیت مکانی"],
      ["contact", "اطلاعات تماس"],
      ["openingHours", "ساعات کاری"],
      ["publicFacilities", "امکانات عمومی"],
    ],
  },
  {
    title: "دستگاه‌ها",
    items: [
      ["addConsole", "افزودن کنسول"],
      ["addPc", "افزودن کامپیوتر"],
      ["editDevices", "ویرایش دستگاه‌ها"],
      ["deviceAvailability", "وضعیت در دسترس بودن دستگاه"],
      ["repairStatus", "وضعیت تعمیر دستگاه"],
      ["deviceCategories", "دسته‌بندی دستگاه‌ها"],
      ["controllerTracking", "مدیریت دسته‌های بازی"],
    ],
  },
  {
    title: "مدیریت زمان و محاسبات",
    items: [
      ["startEndSession", "شروع و پایان سانس"],
      ["autoCalculate", "محاسبه خودکار هزینه"],
      ["pcHourlyRate", "تعرفه ساعتی کامپیوتر"],
      ["consoleHourlyRate", "تعرفه ساعتی کنسول"],
      ["peakPricing", "تعرفه ساعات شلوغ"],
      ["hourlyPackages", "پکیج ساعتی"],
      ["dailyPackages", "پکیج روزانه"],
      ["weeklyPackages", "پکیج هفتگی"],
      ["monthlyPackages", "پکیج ماهانه"],
      ["packageDiscounts", "تخفیف پکیج‌ها"],
      ["saveCalculations", "ذخیره محاسبات"],
      ["calculationHistory", "تاریخچه محاسبات"],
    ],
  },
  {
    title: "تورنمنت",
    items: [
      ["createTournament", "ایجاد تورنمنت"],
      ["tournamentEntryFee", "هزینه ورود تورنمنت"],
      ["tournamentCapacity", "ظرفیت تورنمنت"],
      ["playerRegistration", "ثبت‌نام بازیکنان"],
      ["waitlist", "لیست انتظار"],
      ["knockoutBracket", "جدول حذفی"],
      ["groupStage", "مرحله گروهی"],
      ["tournamentResults", "ثبت نتایج"],
      ["resultAppeals", "اعتراض به نتایج"],
      ["tournamentHistory", "تاریخچه تورنمنت"],
    ],
  },
  {
    title: "تعامل با بازیکنان",
    items: [
      ["comments", "نظرات بازیکنان"],
      ["replyToComments", "پاسخ به نظرات"],
      ["ratings", "امتیازدهی"],
      ["followers", "دنبال‌کنندگان"],
      ["likes", "پسندیدن"],
      ["playerVisitHistory", "تاریخچه بازدید بازیکنان"],
      ["reservations", "رزرو"],
    ],
  },
  {
    title: "بوفه و امکانات جانبی",
    items: [
      ["buffet", "مدیریت بوفه"],
      ["buffetProducts", "محصولات بوفه"],
      ["buffetPrices", "قیمت‌گذاری محصولات"],
      ["buffetOrders", "سفارش‌های بوفه"],
      ["automaticOrderInvoice", "صدور خودکار فاکتور سفارش"],
      ["billiards", "بیلیارد"],
      ["foosball", "فوتبال‌دستی"],
      ["boardGames", "بازی‌های رومیزی"],
    ],
  },
  {
    title: "گزارش‌ها و سوابق",
    items: [
      ["dailyIncomeReport", "گزارش درآمد روزانه"],
      ["monthlyIncomeReport", "گزارش درآمد ماهانه"],
      ["playHoursReport", "گزارش ساعات بازی"],
      ["consoleUsageReport", "گزارش استفاده از کنسول"],
      ["pcUsageReport", "گزارش استفاده از کامپیوتر"],
      ["bestSellingProductsReport", "گزارش محصولات پرفروش"],
      ["tournamentReport", "گزارش تورنمنت‌ها"],
      ["playersReport", "گزارش بازیکنان"],
      ["excelExport", "خروجی اکسل"],
      ["activityHistory", "تاریخچه فعالیت‌ها"],
    ],
  },
  {
    title: "اشتراک و پرداخت",
    items: [
      ["currentPlanInfo", "نمایش پلن فعلی"],
      ["subscriptionExpiry", "نمایش تاریخ انقضای اشتراک"],
      ["paymentHistory", "تاریخچه پرداخت‌ها"],
      ["renewSubscription", "تمدید اشتراک"],
      ["upgradeSubscription", "ارتقای اشتراک"],
      ["remainingCredit", "اعتبار باقی‌مانده برای ارتقا"],
    ],
  },
] as const;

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

function formatPrice(value: number | null) {
  return `${new Intl.NumberFormat("fa-IR").format(value ?? 0)} تومان`;
}

export default async function AdminPlanDetailsPage({ params }: PageProps) {
  await requireAdmin("plans.manage");

  const { slug } = await params;
  const name = PLAN_NAMES[slug];

  if (!name) notFound();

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

  const config = readFeatureConfig(plan.features);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <Link href="/admin/plans" className={styles.backLink}>
            ← بازگشت به پلن‌ها
          </Link>
          <h1 className={styles.title}>تنظیمات پلن {name}</h1>
          <p className={styles.description}>
            قیمت، مدت، محدودیت دستگاه‌ها و امکانات این پلن را مدیریت کن.
          </p>
        </div>

        <span className={plan.isActive ? styles.active : styles.inactive}>
          {plan.isActive ? "فعال" : "غیرفعال"}
        </span>
      </header>

      <section className={styles.summary}>
        <div>
          <span>قیمت فعلی</span>
          <strong>{formatPrice(plan.price)}</strong>
        </div>
        <div>
          <span>مدت پلن</span>
          <strong>
            {plan.durationDays === 0
              ? "بدون انقضا"
              : `${new Intl.NumberFormat("fa-IR").format(plan.durationDays)} روز`}
          </strong>
        </div>
        <div>
          <span>اشتراک‌های ثبت‌شده</span>
          <strong>
            {new Intl.NumberFormat("fa-IR").format(
              plan._count.subscriptions,
            )}
          </strong>
        </div>
      </section>

      <form action={savePlanAction} className={styles.form}>
        <input type="hidden" name="slug" value={slug} />

        <section className={styles.section}>
          <h2>اطلاعات اصلی</h2>

          <div className={styles.fields}>
            <label className={styles.field}>
              <span>نام پلن</span>
              <input value={name} disabled />
              <small>نام و شناسه پلن ثابت است.</small>
            </label>

            <label className={styles.field}>
              <span>قیمت به تومان</span>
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
              <span>مدت اعتبار به روز</span>
              <input
                type="number"
                name="durationDays"
                min={slug === "free-intro" ? 0 : 1}
                max="365"
                defaultValue={plan.durationDays}
                required
              />
              <small>
                برای پلن رایگان معرفی، عدد صفر یعنی بدون انقضا.
              </small>
            </label>

            <label className={`${styles.field} ${styles.full}`}>
              <span>توضیحات پلن</span>
              <textarea
                name="description"
                rows={4}
                maxLength={2000}
                defaultValue={plan.description}
              />
            </label>
          </div>
        </section>

        <section className={styles.section}>
          <h2>محدودیت دستگاه‌ها</h2>
          <p className={styles.hint}>
            عدد صفر یعنی نامحدود. اگر قابلیت افزودن دستگاه برای پلن فعال
            نباشد، این محدودیت به‌تنهایی دسترسی ایجاد نمی‌کند.
          </p>

          <div className={styles.fields}>
            <label className={styles.field}>
              <span>حداکثر کنسول</span>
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
              <span>حداکثر کامپیوتر</span>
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
          <div className={styles.sectionHeading}>
            <div>
              <h2>قابلیت‌های پلن</h2>
              <p className={styles.hint}>
                هر قابلیتی که فعال شود، در تنظیمات این پلن ثبت خواهد شد.
              </p>
            </div>
          </div>

          <div className={styles.groups}>
            {FEATURE_GROUPS.map((group) => (
              <div className={styles.group} key={group.title}>
                <h3>{group.title}</h3>
                <div className={styles.checkGrid}>
                  {group.items.map(([key, label]) => (
                    <label className={styles.checkItem} key={key}>
                      <input
                        type="checkbox"
                        name="features"
                        value={key}
                        defaultChecked={config.features.includes(key)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className={styles.actions}>
          <button type="submit" className={styles.saveButton}>
            ذخیره تغییرات پلن
          </button>
          <Link href="/admin/plans" className={styles.cancelButton}>
            انصراف
          </Link>
        </div>
      </form>

      <section className={styles.section}>
        <h2>وضعیت فروش پلن</h2>
        <p className={styles.hint}>
          غیرفعال‌کردن پلن فقط خریدهای جدید را متوقف می‌کند و اشتراک‌های
          فعال فعلی را به‌تنهایی لغو نمی‌کند.
        </p>

        <form action={togglePlanStatusAction}>
          <input type="hidden" name="slug" value={slug} />
          <button
            type="submit"
            className={plan.isActive ? styles.deactivateButton : styles.activateButton}
          >
            {plan.isActive ? "غیرفعال‌کردن پلن" : "فعال‌کردن پلن"}
          </button>
        </form>
      </section>
    </div>
  );
}
