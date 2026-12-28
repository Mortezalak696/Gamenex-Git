
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  savePlanAction,
  togglePlanStatusAction,
} from "@/lib/actions/plans";
import styles from "@/components/admin/admin.module.css";

function formatPrice(price: number | null) {
  return `${new Intl.NumberFormat("fa-IR").format(price ?? 0)} تومان`;
}

function PlanForm({
  plan,
}: {
  plan?: {
    id: string;
    name: string;
    slug: string;
    durationDays: number;
    price: number | null;
    features: unknown;
    isActive: boolean;
  };
}) {
  return (
    <form action={savePlanAction} className={styles.form}>
      {plan && <input type="hidden" name="id" value={plan.id} />}

      <div className={styles.field}>
        <label className={styles.label}>نام پلن</label>
        <input
          className={styles.input}
          name="name"
          required
          minLength={2}
          maxLength={60}
          defaultValue={plan?.name ?? ""}
          placeholder="مثلاً معمولی"
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>شناسه انگلیسی پلن</label>
        <input
          className={styles.input}
          name="slug"
          required
          pattern="[a-z0-9-]{2,40}"
          defaultValue={plan?.slug ?? ""}
          placeholder="مثلاً normal"
          dir="ltr"
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>قیمت به تومان</label>
        <input
          className={styles.input}
          name="price"
          type="number"
          min="0"
          max="2000000000"
          step="1"
          required
          defaultValue={plan?.price ?? 0}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>مدت اشتراک به روز</label>
        <input
          className={styles.input}
          name="durationDays"
          type="number"
          min="1"
          max="365"
          required
          defaultValue={plan?.durationDays ?? 30}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>امکانات و محدودیت‌های پلن (JSON)</label>
        <textarea
          className={styles.textarea}
          name="features"
          required
          dir="ltr"
          spellCheck={false}
          defaultValue={
            plan
              ? JSON.stringify(plan.features, null, 2)
              : JSON.stringify(
                  {
                    features: [],
                    limits: {
                      consoles: 5,
                      pcs: 10,
                    },
                    capabilities: {
                      buffet: false,
                    },
                  },
                  null,
                  2,
                )
          }
        />
        <small>
          امکانات، محدودیت دستگاه‌ها و قابلیت‌های فعال این پلن در این بخش
          ذخیره می‌شوند.
        </small>
      </div>

      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary">
          {plan ? "ذخیره تغییرات پلن" : "ایجاد پلن"}
        </button>
      </div>
    </form>
  );
}

export default async function AdminPlansPage() {
  await requireAdmin("plans.manage");

  const plans = await prisma.subscriptionPlan.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      _count: {
        select: { subscriptions: true },
      },
    },
  });

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>مدیریت پلن‌های اشتراک</h1>
          <p className={styles.pageDesc}>
            مدیریت قیمت، مدت، امکانات و محدودیت‌های پلن‌های گیم‌نت‌ها
          </p>
        </div>
      </header>

      <section className={styles.panel}>
        <div className={styles.panelHead}>
          <h2 className={styles.panelTitle}>ایجاد پلن جدید</h2>
        </div>
        <PlanForm />
      </section>

      <section className={styles.page}>
        <h2 className={styles.panelTitle}>پلن‌های موجود</h2>

        {plans.length === 0 ? (
          <div className={styles.panel}>
            <div className={styles.empty}>
              هنوز پلنی ثبت نشده است. از فرم بالا اولین پلن را ایجاد کن.
            </div>
          </div>
        ) : (
          plans.map((plan) => (
            <section className={styles.panel} key={plan.id}>
              <div className={styles.panelHead}>
                <div>
                  <h3 className={styles.panelTitle}>{plan.name}</h3>
                  <p className={styles.pageDesc}>
                    {plan.slug} · {formatPrice(plan.price)} ·{" "}
                    {plan.durationDays} روز
                  </p>
                  <p className={styles.pageDesc}>
                    تعداد اشتراک‌های ثبت‌شده: {plan._count.subscriptions}
                  </p>
                </div>

                <span>
                  {plan.isActive ? "فعال" : "غیرفعال"}
                </span>
              </div>

              <PlanForm plan={plan} />

              <form action={togglePlanStatusAction} className={styles.actions}>
                <input type="hidden" name="id" value={plan.id} />
                <button type="submit" className="btn btn-ghost">
                  {plan.isActive ? "غیرفعال کردن پلن" : "فعال کردن پلن"}
                </button>
              </form>
            </section>
          ))
        )}
      </section>
    </div>
  );
}
