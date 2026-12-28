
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
          <h1 className={styles.pageTitle}>مدیریت پلن‌های اشتراک</h1>
          <p className={styles.pageDesc}>
            تنظیم قیمت، امکانات، محدودیت‌ها و وضعیت پلن‌های گیمیر کلاب
          </p>
        </div>
      </header>

      <section className={styles.panel}>
        <div className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>پلن‌های اشتراک</h2>
            <p className={styles.pageDesc}>
              برای مشاهده و ویرایش تنظیمات هر پلن، روی کارت آن کلیک کن.
            </p>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: 16,
          }}
        >
          {PLAN_DEFINITIONS.map((definition) => {
            const plan = planMap.get(definition.slug);
            const price = plan?.price ?? definition.defaultPrice;
            const duration = plan?.durationDays ?? definition.defaultDuration;

            return (
              <Link
                key={definition.slug}
                href={`/admin/plans/${definition.slug}`}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  padding: 18,
                  border: "1px solid var(--border)",
                  borderRadius: 14,
                  color: "inherit",
                  textDecoration: "none",
                  background: "var(--surface)",
                  minHeight: 190,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <h3 className={styles.panelTitle}>{definition.name}</h3>
                  <span>{plan ? (plan.isActive ? "فعال" : "غیرفعال") : "ثبت نشده"}</span>
                </div>

                <p className={styles.pageDesc}>{definition.description}</p>

                <div style={{ marginTop: "auto" }}>
                  <strong>{formatPrice(price)}</strong>
                  <p className={styles.pageDesc}>
                    {duration === 0
                      ? "بدون انقضا"
                      : `${new Intl.NumberFormat("fa-IR").format(duration)} روز`}
                  </p>
                  <p className={styles.pageDesc}>
                    {plan
                      ? `تعداد اشتراک‌های ثبت‌شده: ${new Intl.NumberFormat("fa-IR").format(plan._count.subscriptions)}`
                      : "برای تنظیم اولیه کلیک کن"}
                  </p>
                </div>

                <span style={{ color: "var(--primary)", fontWeight: 600 }}>
                  مشاهده و ویرایش ←
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>قواعد کلی اشتراک‌ها</h2>
        <ul style={{ lineHeight: 2.2, paddingInlineStart: 22 }}>
          <li>مدت اصلی پلن‌های پولی: ۳۰ روز</li>
          <li>مهلت یادآوری پس از پایان: ۳ روز، بدون اعتبار مالی</li>
          <li>مدت پلن آزمایشی: ۷ روز</li>
          <li>پس از پایان آزمایش، گیم‌نت به پلن رایگان معرفی برمی‌گردد.</li>
          <li>تغییر قیمت فقط برای خرید و تمدیدهای بعدی اعمال می‌شود.</li>
          <li>حذف قابلیت یا کاهش محدودیت، اشتراک فعال را تا پایان دوره فعلی تغییر نمی‌دهد.</li>
          <li>هیچ پلنی شامل مدیریت کارمند یا حساب مدیریتی چندنفره نیست.</li>
        </ul>
      </section>
    </div>
  );
}
