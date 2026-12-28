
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

const GAME_CENTER_STATUS: Record<string, string> = {
  PENDING: "در انتظار بررسی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
  SUSPENDED: "تعلیق شده",
  ACTIVE: "فعال",
  INACTIVE: "غیرفعال",
};

const REVIEW_STATUS: Record<string, string> = {
  NOT_SUBMITTED: "ارسال نشده",
  PENDING: "در انتظار بررسی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
};

const OWNER_STATUS: Record<string, string> = {
  NOT_REQUIRED: "نیازی نیست",
  PENDING: "در انتظار تأیید",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
  EXPIRED: "منقضی شده",
  CANCELED: "لغو شده",
};

const OPERATIONAL_STATUS: Record<string, string> = {
  ACTIVE: "فعال",
  INACTIVE: "غیرفعال",
  SUSPENDED: "تعلیق شده",
};

const SUBSCRIPTION_STATUS: Record<string, string> = {
  PENDING_PAYMENT: "در انتظار پرداخت",
  ACTIVE: "فعال",
  EXPIRED: "منقضی شده",
  CANCELED: "لغو شده",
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

function formatPrice(value: number | null) {
  return `${new Intl.NumberFormat("fa-IR").format(value ?? 0)} تومان`;
}

function formatDate(value: Date | null) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
  }).format(value);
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

export default async function AdminPlanDetailsPage({
  params,
}: PageProps) {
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

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerMain}>
          <Link href="/admin/plans" className={styles.backLink}>
            <span>→</span>
            بازگشت به مدیریت پلن‌ها
          </Link>

          <div className={styles.titleLine}>
            <div className={styles.planIcon}>GC</div>
            <div>
              <div className={styles.eyebrow}>مدیریت اشتراک</div>
              <h1 className={styles.title}>{name}</h1>
            </div>
          </div>

          <p className={styles.description}>
            تنظیمات، قابلیت‌ها و گیم‌نت‌های استفاده‌کننده از این پلن
          </p>
        </div>

        <div className={styles.headerSide}>
          <span
            className={
              plan.isActive ? styles.activeBadge : styles.inactiveBadge
            }
          >
            <span className={styles.statusDot} />
            {plan.isActive ? "پلن فعال است" : "پلن غیرفعال است"}
          </span>
          <span className={styles.slug}>شناسه: {plan.slug}</span>
        </div>
      </header>

      <section className={styles.summary}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>قیمت فعلی</span>
          <strong className={styles.statValue}>
            {formatPrice(plan.price)}
          </strong>
          <span className={styles.statHint}>قیمت خرید و تمدید بعدی</span>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statLabel}>مدت اعتبار</span>
          <strong className={styles.statValue}>
            {plan.durationDays === 0
              ? "بدون انقضا"
              : `${new Intl.NumberFormat("fa-IR").format(plan.durationDays)} روز`}
          </strong>
          <span className={styles.statHint}>مدت تعریف‌شده برای پلن</span>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statLabel}>کل اشتراک‌های ثبت‌شده</span>
          <strong className={styles.statValue}>
            {new Intl.NumberFormat("fa-IR").format(
              plan._count.subscriptions,
            )}
          </strong>
          <span className={styles.statHint}>شامل سوابق قبلی</span>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statLabel}>اشتراک‌های فعال</span>
          <strong className={styles.statValue}>
            {new Intl.NumberFormat("fa-IR").format(activeSubscriptions)}
          </strong>
          <span className={styles.statHint}>در زمان مشاهده صفحه</span>
        </div>
      </section>

      <form action={savePlanAction} className={styles.form}>
        <input type="hidden" name="slug" value={slug} />

        <section className={styles.section}>
          <div className={styles.sectionTitle}>
            <div className={styles.sectionIcon}>۱</div>
            <div>
              <h2>اطلاعات اصلی پلن</h2>
              <p>نام، قیمت، مدت اعتبار و توضیحات</p>
            </div>
          </div>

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
              <small>برای پلن رایگان معرفی، صفر یعنی بدون انقضا.</small>
            </label>

            <label className={`${styles.field} ${styles.full}`}>
              <span>توضیحات پلن</span>
              <textarea
                name="description"
                rows={4}
                maxLength={2000}
                defaultValue={plan.description}
                placeholder="توضیح کوتاهی درباره این پلن بنویس..."
              />
            </label>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionTitle}>
            <div className={styles.sectionIcon}>۲</div>
            <div>
              <h2>محدودیت دستگاه‌ها</h2>
              <p>تعداد کنسول و کامپیوتر مجاز برای این پلن</p>
            </div>
          </div>

          <div className={styles.limitNotice}>
            عدد صفر به معنی نامحدود است. غیرفعال‌بودن قابلیت افزودن دستگاه،
            با تنظیم محدودیت به‌تنهایی دسترسی ایجاد نمی‌کند.
          </div>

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
          <div className={styles.sectionTitle}>
            <div className={styles.sectionIcon}>۳</div>
            <div>
              <h2>قابلیت‌های پلن</h2>
              <p>
                {new Intl.NumberFormat("fa-IR").format(enabledFeatures)} قابلیت
                از مجموع قابلیت‌های تعریف‌شده فعال است.
              </p>
            </div>
          </div>

          <div className={styles.groups}>
            {FEATURE_GROUPS.map((group) => {
              const enabledCount = group.items.filter(([key]) =>
                config.features.includes(key),
              ).length;

              return (
                <div className={styles.group} key={group.title}>
                  <div className={styles.groupHeader}>
                    <h3>{group.title}</h3>
                    <span>
                      {new Intl.NumberFormat("fa-IR").format(enabledCount)}
                      {" از "}
                      {new Intl.NumberFormat("fa-IR").format(
                        group.items.length,
                      )}
                    </span>
                  </div>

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
              );
            })}
          </div>
        </section>

        <div className={styles.actions}>
          <button type="submit" className={styles.saveButton}>
            ذخیره تغییرات پلن
          </button>
          <Link href="/admin/plans" className={styles.cancelButton}>
            بازگشت بدون ذخیره
          </Link>
        </div>
      </form>

      <section className={styles.section}>
        <div className={styles.sectionTitle}>
          <div className={styles.sectionIcon}>۴</div>
          <div>
            <h2>گیم‌نت‌های دارای این اشتراک</h2>
            <p>
              تمام گیم‌نت‌هایی که سابقه دریافت این پلن را دارند، همراه با
              آخرین اشتراک ثبت‌شده‌شان نمایش داده می‌شوند.
            </p>
          </div>
        </div>

        <div className={styles.gameCenterStats}>
          <div>
            <span>تعداد گیم‌نت‌ها</span>
            <strong>
              {new Intl.NumberFormat("fa-IR").format(gameCenters.length)}
            </strong>
          </div>
          <div>
            <span>اشتراک فعال</span>
            <strong>
              {new Intl.NumberFormat("fa-IR").format(activeSubscriptions)}
            </strong>
          </div>
          <div>
            <span>اشتراک غیرفعال یا پایان‌یافته</span>
            <strong>
              {new Intl.NumberFormat("fa-IR").format(
                gameCenters.length - activeSubscriptions,
              )}
            </strong>
          </div>
        </div>

        {gameCenters.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>GC</div>
            <h3>هنوز گیم‌نتی با این پلن ثبت نشده است</h3>
            <p>
              بعد از ثبت اشتراک برای یک گیم‌نت، اطلاعات آن در این قسمت
              نمایش داده می‌شود.
            </p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>گیم‌نت</th>
                  <th>شناسه عمومی</th>
                  <th>اطلاعات تماس گیم‌نت</th>
                  <th>مدیر پنل</th>
                  <th>ثبت‌کننده درخواست</th>
                  <th>موقعیت و آدرس</th>
                  <th>نوع و دستگاه‌ها</th>
                  <th>وضعیت درخواست</th>
                  <th>تأیید مالک</th>
                  <th>بررسی مدیر</th>
                  <th>وضعیت فعالیت</th>
                  <th>وضعیت اشتراک</th>
                  <th>شروع اشتراک</th>
                  <th>پایان اشتراک</th>
                  <th>تاریخ ثبت گیم‌نت</th>
                  <th>توضیحات</th>
                  <th>دلیل رد درخواست</th>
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
                            ? "مالک قانونی"
                            : center.submitterRole === "MANAGER"
                              ? "مدیر"
                              : "مستأجر"}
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
                                مختصات: {center.latitude}، {center.longitude}
                              </span>
                            )}
                        </div>
                      </td>

                      <td>
                        <div className={styles.cellStack}>
                          <strong>{center.type}</strong>
                          <span>
                            تعداد دستگاه:{" "}
                            {new Intl.NumberFormat("fa-IR").format(
                              center.deviceCount,
                            )}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className={`${styles.status} ${statusClass(center.status)}`}>
                          {GAME_CENTER_STATUS[center.status] ?? center.status}
                        </span>
                      </td>

                      <td>
                        <span className={`${styles.status} ${statusClass(center.ownerApprovalStatus)}`}>
                          {OWNER_STATUS[center.ownerApprovalStatus] ??
                            center.ownerApprovalStatus}
                        </span>
                      </td>

                      <td>
                        <span className={`${styles.status} ${statusClass(center.adminReviewStatus)}`}>
                          {REVIEW_STATUS[center.adminReviewStatus] ??
                            center.adminReviewStatus}
                        </span>
                        {center.adminReviewedAt && (
                          <div className={styles.subtleText}>
                            {formatDate(center.adminReviewedAt)}
                          </div>
                        )}
                      </td>

                      <td>
                        <span className={`${styles.status} ${statusClass(center.operationalStatus)}`}>
                          {OPERATIONAL_STATUS[center.operationalStatus] ??
                            center.operationalStatus}
                        </span>
                      </td>

                      <td>
                        {subscription ? (
                          <span className={`${styles.status} ${statusClass(subscription.status)}`}>
                            {SUBSCRIPTION_STATUS[subscription.status] ??
                              subscription.status}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td>{formatDate(subscription?.startsAt ?? null)}</td>
                      <td>{formatDate(subscription?.endsAt ?? null)}</td>
                      <td>{formatDate(center.createdAt)}</td>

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

        <p className={styles.tableNote}>
          اطلاعات این جدول فقط برای مشاهده است. برای تغییر اطلاعات هر گیم‌نت
          باید از بخش مدیریت گیم‌نت‌ها اقدام کنی.
        </p>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionTitle}>
          <div className={styles.sectionIcon}>۵</div>
          <div>
            <h2>وضعیت فروش پلن</h2>
            <p>فعال یا غیرفعال‌کردن امکان خرید این پلن</p>
          </div>
        </div>

        <div className={styles.limitNotice}>
          غیرفعال‌کردن پلن فقط خریدهای جدید را متوقف می‌کند و اشتراک‌های
          فعال فعلی را به‌تنهایی لغو نمی‌کند.
        </div>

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
            {plan.isActive ? "غیرفعال‌کردن پلن" : "فعال‌کردن پلن"}
          </button>
        </form>
      </section>
    </div>
  );
}
