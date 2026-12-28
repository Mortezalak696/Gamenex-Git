
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import styles from "@/components/admin/admin.module.css";

const PLAN_DEFINITIONS = [
  {
    slug: "free-intro",
    name: "رایگان معرفی",
    description: "نمایش و معرفی عمومی گیم‌نت بدون ابزارهای مدیریتی.",
    defaultPrice: 0,
    defaultDuration: 0,
    kind: "رایگان",
  },
  {
    slug: "free-trial",
    name: "رایگان آزمایشی",
    description: "دسترسی آزمایشی هفت‌روزه به امکانات پلن پرو.",
    defaultPrice: 0,
    defaultDuration: 7,
    kind: "آزمایشی",
  },
  {
    slug: "normal",
    name: "معمولی",
    description: "امکانات پایه مدیریت گیم‌نت و دستگاه‌ها.",
    defaultPrice: 700000,
    defaultDuration: 30,
    kind: "پولی",
  },
  {
    slug: "pro",
    name: "پرو",
    description: "امکانات معمولی به‌همراه بوفه و امکانات جانبی.",
    defaultPrice: 1500000,
    defaultDuration: 30,
    kind: "پولی",
  },
  {
    slug: "pro-plus",
    name: "پرو پلاس",
    description: "دسترسی کامل به امکانات تعریف‌شده سامانه.",
    defaultPrice: 2200000,
    defaultDuration: 30,
    kind: "پولی",
  },
] as const;

function formatPrice(price: number | null) {
  return `${new Intl.NumberFormat("fa-IR").format(price ?? 0)} تومان`;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

export default async function AdminPlansPage() {
  await requireAdmin("plans.manage");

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

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <div>
          <p className="admin-eyebrow">SUBSCRIPTION CONTROL CENTER</p>
          <h1 className={styles.pageTitle}>مدیریت پلن‌های اشتراک</h1>
          <p className={styles.pageDesc}>
            مدیریت قیمت، امکانات، محدودیت‌ها و وضعیت اشتراک‌های گیمیر کلاب
          </p>
        </div>

        <span className="admin-plan-kind">
          {formatNumber(PLAN_DEFINITIONS.length)} پلن تعریف‌شده
        </span>
      </header>

      <section className="admin-plan-section">
        <div className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>پلن‌های اشتراک</h2>
            <p className={styles.pageDesc}>
              برای مشاهده گیم‌نت‌های مشترک و ویرایش تنظیمات، پلن موردنظر را انتخاب کن.
            </p>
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
                    {formatNumber(index + 1)}
                  </span>

                  <span className="admin-plan-kind">
                    {definition.kind}
                  </span>

                  <span
                    className="admin-plan-status"
                    data-active={
                      plan ? String(plan.isActive) : "missing"
                    }
                  >
                    {plan
                      ? plan.isActive
                        ? "فعال"
                        : "غیرفعال"
                      : "ثبت نشده"}
                  </span>
                </div>

                <h3 className="admin-plan-name">
                  {plan?.name ?? definition.name}
                </h3>

                <p className="admin-plan-description">
                  {plan?.description || definition.description}
                </p>

                <div className="admin-plan-price">
                  {formatPrice(price)}
                  <small>
                    {duration === 0
                      ? "بدون انقضا"
                      : `${formatNumber(duration)} روز`}
                  </small>
                </div>

                <div className="admin-plan-footer">
                  <span>
                    {plan
                      ? `${formatNumber(subscriptionCount)} اشتراک ثبت‌شده`
                      : "برای تنظیم اولیه"}
                  </span>

                  <span className="admin-plan-action">
                    مشاهده و ویرایش ←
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
            <h2 className={styles.panelTitle}>قواعد کلی اشتراک‌ها</h2>
            <p className={styles.pageDesc}>
              قوانین اصلی خرید، تمدید و تغییر امکانات پلن‌ها
            </p>
          </div>
        </div>

        <ul className="admin-rules">
          <li>مدت اصلی پلن‌های پولی: ۳۰ روز</li>
          <li>مهلت یادآوری پس از پایان: ۳ روز، بدون اعتبار مالی</li>
          <li>مدت پلن آزمایشی: ۷ روز</li>
          <li>پس از پایان آزمایش، گیم‌نت به پلن رایگان معرفی برمی‌گردد.</li>
          <li>تغییر قیمت فقط برای خرید و تمدیدهای بعدی اعمال می‌شود.</li>
          <li>
            حذف قابلیت یا کاهش محدودیت، اشتراک فعال را تا پایان دوره فعلی تغییر نمی‌دهد.
          </li>
          <li>هیچ پلنی شامل مدیریت کارمند یا حساب مدیریتی چندنفره نیست.</li>
        </ul>
      </section>
    </div>
  );
}
