
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  formatAdminNumber,
  getAdminLocale,
  getAdminMessages,
} from "@/lib/admin-i18n";
import styles from "@/components/admin/admin.module.css";

const PLAN_DEFINITIONS = [
  {
    slug: "free-intro",
    name: "رایگان معرفی",
    description: "نمایش و معرفی عمومی گیم‌نت بدون ابزارهای مدیریتی.",
    defaultPrice: 0,
    defaultDuration: 0,
    kind: "free",
  },
  {
    slug: "free-trial",
    name: "رایگان آزمایشی",
    description: "دسترسی آزمایشی هفت‌روزه به امکانات پلن پرو.",
    defaultPrice: 0,
    defaultDuration: 7,
    kind: "trial",
  },
  {
    slug: "normal",
    name: "معمولی",
    description: "امکانات پایه مدیریت گیم‌نت و دستگاه‌ها.",
    defaultPrice: 700000,
    defaultDuration: 30,
    kind: "paid",
  },
  {
    slug: "pro",
    name: "پرو",
    description: "امکانات معمولی به‌همراه بوفه و امکانات جانبی.",
    defaultPrice: 1500000,
    defaultDuration: 30,
    kind: "paid",
  },
  {
    slug: "pro-plus",
    name: "پرو پلاس",
    description: "دسترسی کامل به امکانات تعریف‌شده سامانه.",
    defaultPrice: 2200000,
    defaultDuration: 30,
    kind: "paid",
  },
] as const;

export default async function AdminPlansPage() {
  await requireAdmin("plans.manage");

  const locale = await getAdminLocale();
  const t = getAdminMessages(locale);
  const isEnglish = locale === "en";

  const plans = await prisma.subscriptionPlan.findMany({
    include: {
      _count: {
        select: {
          subscriptions: true,
        },
      },
    },
  });

  const planMap = new Map(plans.map((plan) => [plan.slug, plan]));

  const labels = isEnglish
    ? {
        currency: "Toman",
        free: "Free",
        trial: "Trial",
        paid: "Paid",
        active: "Active",
        inactive: "Inactive",
        notCreated: "Not created",
        noExpiry: "No expiry",
        days: "days",
        subscriptionsRegistered: "registered subscriptions",
        initialSetup: "Initial setup",
        viewEdit: "View and edit",
        rules: [
          "Standard duration of paid plans: 30 days",
          "Post-expiry reminder period: 3 days, without financial credit",
          "Trial plan duration: 7 days",
          "After the trial ends, the gaming center returns to the free introduction plan.",
          "Price changes apply only to future purchases and renewals.",
          "Removing a feature or reducing a limit does not affect an active subscription until its current period ends.",
          "No plan includes employee management or multi-user management accounts.",
        ],
      }
    : {
        currency: "تومان",
        free: "رایگان",
        trial: "آزمایشی",
        paid: "پولی",
        active: "فعال",
        inactive: "غیرفعال",
        notCreated: "ثبت نشده",
        noExpiry: "بدون انقضا",
        days: "روز",
        subscriptionsRegistered: "اشتراک ثبت‌شده",
        initialSetup: "برای تنظیم اولیه",
        viewEdit: "مشاهده و ویرایش",
        rules: [
          "مدت اصلی پلن‌های پولی: ۳۰ روز",
          "مهلت یادآوری پس از پایان: ۳ روز، بدون اعتبار مالی",
          "مدت پلن آزمایشی: ۷ روز",
          "پس از پایان آزمایش، گیم‌نت به پلن رایگان معرفی برمی‌گردد.",
          "تغییر قیمت فقط برای خرید و تمدیدهای بعدی اعمال می‌شود.",
          "حذف قابلیت یا کاهش محدودیت، اشتراک فعال را تا پایان دوره فعلی تغییر نمی‌دهد.",
          "هیچ پلنی شامل مدیریت کارمند یا حساب مدیریتی چندنفره نیست.",
        ],
      };

  function formatPrice(price: number | null) {
    return `${formatAdminNumber(price ?? 0, locale)} ${labels.currency}`;
  }

  function getPlanKind(kind: (typeof PLAN_DEFINITIONS)[number]["kind"]) {
    if (kind === "free") return labels.free;
    if (kind === "trial") return labels.trial;
    return labels.paid;
  }
  function getDefaultPlanName(
  definition: (typeof PLAN_DEFINITIONS)[number]
) {
  if (!isEnglish) return definition.name;

  switch (definition.slug) {
    case "free-intro":
      return "Free Introduction";
    case "free-trial":
      return "Free Trial";
    case "normal":
      return "Standard";
    case "pro":
      return "Pro";
    case "pro-plus":
      return "Pro Plus";
  }
}

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <div>
          <p className="admin-eyebrow">SUBSCRIPTION CONTROL CENTER</p>
          <h1 className={styles.pageTitle}>{t.plans.title}</h1>
          <p className={styles.pageDesc}>{t.plans.description}</p>
        </div>

        <span className="admin-plan-kind">
          {formatAdminNumber(PLAN_DEFINITIONS.length, locale)}{" "}
          {t.plans.definedPlans}
        </span>
      </header>

      <section className="admin-plan-section">
        <div className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>{t.plans.plans}</h2>
            <p className={styles.pageDesc}>{t.plans.choosePlan}</p>
          </div>
        </div>

        <div className="admin-plan-grid">
          {PLAN_DEFINITIONS.map((definition, index) => {
            const plan = planMap.get(definition.slug);
            const price = plan?.price ?? definition.defaultPrice;
            const duration = plan?.durationDays ?? definition.defaultDuration;
            const subscriptionCount = plan?._count.subscriptions ?? 0;

            return (
              <Link
                key={definition.slug}
                href={`/admin/plans/${definition.slug}`}
                className="admin-plan-card"
                data-plan={definition.slug}
              >
                <div className="admin-plan-top">
                  <span className="admin-plan-icon">
                    {formatAdminNumber(index + 1, locale)}
                  </span>

                  <span className="admin-plan-kind">
                    {getPlanKind(definition.kind)}
                  </span>

                  <span
                    className="admin-plan-status"
                    data-active={plan ? String(plan.isActive) : "missing"}
                  >
                    {plan
                      ? plan.isActive
                        ? labels.active
                        : labels.inactive
                      : labels.notCreated}
                  </span>
                </div>

                <h3 className="admin-plan-name">
                  {plan?.name ?? getDefaultPlanName(definition)}
                </h3>

                <p className="admin-plan-description">
                  {plan?.description ||
                    (isEnglish
                      ? definition.slug === "free-intro"
                        ? "Public gaming center listing and introduction without management tools."
                        : definition.slug === "free-trial"
                          ? "Seven-day trial access to Pro plan features."
                          : definition.slug === "normal"
                            ? "Essential gaming center and device management features."
                            : definition.slug === "pro"
                              ? "Normal plan features plus buffet and additional tools."
                              : "Full access to the platform's defined features."
                      : definition.description)}
                </p>

                <div className="admin-plan-price">
                  {formatPrice(price)}
                  <small>
                    {duration === 0
                      ? labels.noExpiry
                      : `${formatAdminNumber(duration, locale)} ${labels.days}`}
                  </small>
                </div>

                <div className="admin-plan-footer">
                  <span>
                    {plan
                      ? `${formatAdminNumber(subscriptionCount, locale)} ${labels.subscriptionsRegistered}`
                      : labels.initialSetup}
                  </span>

                  <span className="admin-plan-action">
                    {labels.viewEdit} {isEnglish ? "→" : "←"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>{t.plans.generalRules}</h2>
            <p className={styles.pageDesc}>{t.plans.rulesDescription}</p>
          </div>
        </div>

        <ul className="admin-rules">
          {labels.rules.map((rule, index) => (
            <li key={index}>{rule}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
