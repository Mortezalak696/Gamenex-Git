
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  savePlanAction,
  togglePlanStatusAction,
  deletePlanAction,
} from "@/lib/actions/plans";
import styles from "@/components/admin/admin.module.css";

const FEATURE_OPTIONS = [
  ["publicProfile", "پروفایل عمومی گیم‌نت"],
  ["gallery", "گالری تصاویر"],
  ["devices", "مدیریت دستگاه‌ها"],
  ["openingHours", "ساعات کاری و اطلاعات تماس"],
  ["timeTracking", "ثبت ساعات بازی PC و کنسول"],
  ["savedCalculations", "ذخیره محاسبات"],
  ["monthlyPackages", "تعریف تعرفه و بسته‌های ماهانه"],
  ["tournaments", "مدیریت مسابقات"],
  ["playerRegistration", "ثبت‌نام بازیکنان در مسابقات"],
  ["reviews", "نظرات و امتیازها"],
  ["followers", "دنبال‌کننده‌ها و پسندیدن"],
  ["basicReports", "گزارش‌های پایه"],
  ["excelExport", "خروجی Excel"],
] as const;

const CAPABILITY_OPTIONS = [
  ["buffet", "مدیریت بوفه و محصولات"],
  ["billiards", "امکان بیلیارد"],
  ["foosball", "امکان فوتبال‌دستی"],
  ["boardGames", "بازی‌های رومیزی"],
] as const;

const DEFAULT_FEATURES = [
  "publicProfile", "gallery", "devices", "openingHours",
  "timeTracking", "savedCalculations", "monthlyPackages",
  "tournaments", "playerRegistration", "reviews",
  "followers", "basicReports", "excelExport",
];

type PlanSettings = {
  features: string[];
  consoles: number;
  pcs: number;
  buffet: boolean;
  billiards: boolean;
  foosball: boolean;
  boardGames: boolean;
};

function getPlanSettings(value: unknown): PlanSettings {
  const root =
    value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {};

  const limits =
    root.limits && typeof root.limits === "object"
      ? (root.limits as Record<string, unknown>)
      : {};

  const capabilities =
    root.capabilities && typeof root.capabilities === "object"
      ? (root.capabilities as Record<string, unknown>)
      : {};

  const features = Array.isArray(root.features)
    ? root.features.filter(
        (item): item is string => typeof item === "string",
      )
    : DEFAULT_FEATURES;

  return {
    features,
    consoles: typeof limits.consoles === "number" ? limits.consoles : 0,
    pcs: typeof limits.pcs === "number" ? limits.pcs : 0,
    buffet: capabilities.buffet === true,
    billiards: capabilities.billiards === true,
    foosball: capabilities.foosball === true,
    boardGames: capabilities.boardGames === true,
  };
}

function formatPrice(price: number | null) {
  return `${new Intl.NumberFormat("fa-IR").format(price ?? 0)} تومان`;
}

function CheckOption({
  name,
  label,
  checked,
}: {
  name: string;
  label: string;
  checked: boolean;
}) {
  return (
    <label style={{
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "8px 0",
      cursor: "pointer",
    }}>
      <input
        type="checkbox"
        name={name}
        defaultChecked={checked}
        style={{ width: 17, height: 17 }}
      />
      <span>{label}</span>
    </label>
  );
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
  };
}) {
  const settings = getPlanSettings(plan?.features ?? {});

  return (
    <form action={savePlanAction} className={styles.form}>
      {plan && <input type="hidden" name="id" value={plan.id} />}

      <div className={styles.grid2}>
        <div className={styles.field}>
          <label className={styles.label}>نام پلن</label>
          <input className={styles.input} name="name" required
            minLength={2} maxLength={60}
            defaultValue={plan?.name ?? ""} placeholder="مثلاً معمولی" />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>شناسه انگلیسی پلن</label>
          <input className={styles.input} name="slug" required
            pattern="[a-z0-9-]{2,40}" dir="ltr"
            defaultValue={plan?.slug ?? ""} placeholder="مثلاً normal" />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>قیمت به تومان</label>
          <input className={styles.input} name="price" type="number"
            min="0" max="2000000000" required
            defaultValue={plan?.price ?? 0} />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>مدت اصلی اشتراک به روز</label>
          <input className={styles.input} name="durationDays" type="number"
            min="1" max="365" required
            defaultValue={plan?.durationDays ?? 30} />
          <small>سه روز مهلت یادآوری جداگانه محاسبه می‌شود.</small>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>حداکثر تعداد کنسول</label>
          <input className={styles.input} name="maxConsoles" type="number"
            min="0" max="1000" required
            defaultValue={settings.consoles} />
          <small>صفر یعنی بدون محدودیت پلنی.</small>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>حداکثر تعداد PC / سیستم</label>
          <input className={styles.input} name="maxPcs" type="number"
            min="0" max="1000" required
            defaultValue={settings.pcs} />
          <small>صفر یعنی بدون محدودیت پلنی.</small>
        </div>
      </div>

      <section className={styles.panel}>
        <div className={styles.panelHead}>
          <h3 className={styles.panelTitle}>امکانات اصلی پلن</h3>
        </div>
        <div className={styles.grid2}>
          {FEATURE_OPTIONS.map(([key, label]) => (
            <CheckOption key={key} name="features" label={label}
              checked={settings.features.includes(key)} />
          ))}
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHead}>
          <h3 className={styles.panelTitle}>امکانات جانبی</h3>
        </div>
        <div className={styles.grid2}>
          {CAPABILITY_OPTIONS.map(([key, label]) => (
            <CheckOption key={key} name={`capability_${key}`}
              label={label}
              checked={settings[key as keyof PlanSettings] as boolean} />
          ))}
        </div>
      </section>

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
            مدیریت قیمت، مدت، امکانات و محدودیت‌های پلن‌ها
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
            <div className={styles.empty}>هنوز پلنی ثبت نشده است.</div>
          </div>
        ) : (
          plans.map((plan) => (
            <section className={styles.panel} key={plan.id}>
              <div className={styles.panelHead}>
                <div>
                  <h3 className={styles.panelTitle}>{plan.name}</h3>
                  <p className={styles.pageDesc}>
                    {plan.slug} · {formatPrice(plan.price)} · {plan.durationDays} روز
                  </p>
                  <p className={styles.pageDesc}>
                    تعداد اشتراک‌های ثبت‌شده: {plan._count.subscriptions}
                  </p>
                </div>
                <span>{plan.isActive ? "فعال" : "غیرفعال"}</span>
              </div>

              <PlanForm plan={plan} />

              <div className={styles.actions}>
                <form action={togglePlanStatusAction}>
                  <input type="hidden" name="id" value={plan.id} />
                  <button type="submit" className="btn btn-ghost">
                    {plan.isActive ? "غیرفعال کردن پلن" : "فعال کردن پلن"}
                  </button>
                </form>

                <form action={deletePlanAction}>
                  <input type="hidden" name="id" value={plan.id} />
                  <button
                    type="submit"
                    className="btn btn-ghost"
                    disabled={plan._count.subscriptions > 0}
                    title={
                      plan._count.subscriptions > 0
                        ? "این پلن سابقه اشتراک دارد و قابل حذف نیست."
                        : "حذف پلن"
                    }
                  >
                    حذف پلن
                  </button>
                </form>
              </div>
            </section>
          ))
        )}
      </section>
    </div>
  );
}
