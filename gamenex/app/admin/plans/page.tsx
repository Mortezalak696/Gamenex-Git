
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  savePlanAction,
  togglePlanStatusAction,
  deletePlanAction,
} from "@/lib/actions/plans";
import styles from "@/components/admin/admin.module.css";

const FEATURE_GROUPS = [
  {
    title: "۱. پروفایل و معرفی گیم‌نت",
    description: "امکاناتی که بازیکنان در صفحه عمومی گیم‌نت مشاهده می‌کنند.",
    items: [
      ["publicProfile", "نمایش پروفایل عمومی"],
      ["logo", "بارگذاری و نمایش لوگو"],
      ["banner", "بارگذاری و نمایش بنر"],
      ["gallery", "گالری تصاویر"],
      ["editDescription", "ویرایش توضیحات و معرفی"],
      ["location", "نمایش آدرس و موقعیت روی نقشه"],
      ["contact", "نمایش اطلاعات تماس"],
      ["openingHours", "نمایش ساعات کاری"],
      ["publicFacilities", "نمایش امکانات و تجهیزات"],
    ],
  },
  {
    title: "۲. مدیریت دستگاه‌ها",
    description: "ثبت، ویرایش و کنترل وضعیت سیستم‌ها و کنسول‌ها.",
    items: [
      ["addConsole", "ثبت کنسول جدید"],
      ["addPc", "ثبت PC و سیستم جدید"],
      ["editDevices", "ویرایش اطلاعات دستگاه‌ها"],
      ["deviceAvailability", "نمایش وضعیت آزاد یا مشغول دستگاه"],
      ["repairStatus", "ثبت وضعیت خرابی و تعمیر دستگاه"],
      ["deviceCategories", "دسته‌بندی دستگاه‌ها"],
      ["controllerTracking", "ثبت و مدیریت دسته‌ها و تجهیزات جانبی"],
    ],
  },
  {
    title: "۳. مدیریت زمان، تعرفه و محاسبات",
    description: "تعریف قیمت بازی و محاسبه هزینه استفاده بازیکنان.",
    items: [
      ["startEndSession", "ثبت شروع و پایان بازی"],
      ["autoCalculate", "محاسبه خودکار هزینه بازی"],
      ["pcHourlyRate", "تعریف تعرفه ساعتی PC"],
      ["consoleHourlyRate", "تعریف تعرفه ساعتی کنسول"],
      ["peakPricing", "تعرفه متفاوت در ساعات شلوغ"],
      ["hourlyPackages", "تعریف بسته‌های ساعتی"],
      ["dailyPackages", "تعریف بسته‌های روزانه"],
      ["weeklyPackages", "تعریف بسته‌های هفتگی"],
      ["monthlyPackages", "تعریف بسته‌های ماهانه"],
      ["packageDiscounts", "اعمال تخفیف روی بسته‌ها"],
      ["saveCalculations", "ذخیره محاسبات هزینه بازی"],
      ["calculationHistory", "مشاهده سوابق محاسبات"],
    ],
  },
  {
    title: "۴. مدیریت مسابقات",
    description: "ساخت و اجرای مسابقات و مدیریت شرکت‌کنندگان.",
    items: [
      ["createTournament", "ایجاد مسابقه"],
      ["tournamentEntryFee", "تعیین هزینه ورود مسابقه"],
      ["tournamentCapacity", "تعیین ظرفیت شرکت‌کنندگان"],
      ["playerRegistration", "ثبت‌نام بازیکنان"],
      ["waitlist", "مدیریت فهرست انتظار"],
      ["knockoutBracket", "جدول مسابقات حذفی"],
      ["groupStage", "مرحله گروهی و گروه‌بندی"],
      ["tournamentResults", "ثبت نتایج مسابقات"],
      ["resultAppeals", "ثبت و بررسی اعتراض به نتایج"],
      ["tournamentHistory", "مشاهده سوابق مسابقات"],
    ],
  },
  {
    title: "۵. بازیکنان و ارتباطات",
    description: "تعامل با بازیکنان و مدیریت ارتباط و رزرو.",
    items: [
      ["comments", "مشاهده نظرات بازیکنان"],
      ["replyToComments", "پاسخ به نظرات"],
      ["ratings", "مشاهده امتیازها و میانگین امتیاز"],
      ["followers", "مشاهده دنبال‌کنندگان"],
      ["likes", "مشاهده تعداد پسندیدن‌ها"],
      ["playerVisitHistory", "مشاهده سوابق حضور بازیکنان"],
      ["reservations", "مدیریت درخواست‌های رزرو"],
    ],
  },
  {
    title: "۶. بوفه و امکانات جانبی",
    description: "مدیریت فروش محصولات و امکانات تفریحی گیم‌نت.",
    items: [
      ["buffet", "فعال‌سازی بخش بوفه"],
      ["buffetProducts", "تعریف و ویرایش محصولات بوفه"],
      ["buffetPrices", "تعیین قیمت محصولات"],
      ["buffetOrders", "ثبت و مدیریت سفارش‌ها"],
      ["automaticOrderInvoice", "محاسبه خودکار مبلغ سفارش و فاکتور"],
      ["billiards", "فعال‌سازی بیلیارد"],
      ["foosball", "فعال‌سازی فوتبال‌دستی"],
      ["boardGames", "فعال‌سازی بازی‌های رومیزی"],
    ],
  },
  {
    title: "۷. گزارش‌ها و خروجی اطلاعات",
    description: "گزارش عملکرد گیم‌نت و دریافت فایل Excel.",
    items: [
      ["dailyIncomeReport", "گزارش درآمد روزانه"],
      ["monthlyIncomeReport", "گزارش درآمد ماهانه"],
      ["playHoursReport", "گزارش ساعات بازی"],
      ["consoleUsageReport", "گزارش میزان استفاده از کنسول‌ها"],
      ["pcUsageReport", "گزارش میزان استفاده از PCها"],
      ["bestSellingProductsReport", "گزارش محصولات پرفروش"],
      ["tournamentReport", "گزارش مسابقات"],
      ["playersReport", "گزارش بازیکنان"],
      ["excelExport", "خروجی Excel"],
      ["activityHistory", "تاریخچه فعالیت‌ها"],
    ],
  },
  {
    title: "۸. اشتراک و امور مالی",
    description: "نمایش اطلاعات اشتراک و مدیریت تمدید یا ارتقا.",
    items: [
      ["currentPlanInfo", "مشاهده پلن فعلی"],
      ["subscriptionExpiry", "مشاهده تاریخ انقضای اشتراک"],
      ["paymentHistory", "مشاهده سوابق پرداخت"],
      ["renewSubscription", "تمدید اشتراک"],
      ["upgradeSubscription", "ارتقای پلن"],
      ["remainingCredit", "مشاهده اعتبار باقی‌مانده هنگام ارتقا"],
    ],
  },
] as const;


const DEFAULT_FEATURES = [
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
  "deviceCategories",
  "startEndSession",
  "autoCalculate",
  "pcHourlyRate",
  "consoleHourlyRate",
  "hourlyPackages",
  "dailyPackages",
  "monthlyPackages",
  "saveCalculations",
  "calculationHistory",
  "createTournament",
  "tournamentEntryFee",
  "tournamentCapacity",
  "playerRegistration",
  "knockoutBracket",
  "groupStage",
  "tournamentResults",
  "tournamentHistory",
  "comments",
  "replyToComments",
  "ratings",
  "followers",
  "likes",
  "reservations",
  "dailyIncomeReport",
  "monthlyIncomeReport",
  "playHoursReport",
  "excelExport",
  "currentPlanInfo",
  "subscriptionExpiry",
  "paymentHistory",
  "renewSubscription",
  "upgradeSubscription",
  "remainingCredit",
];


type PlanSettings = {
  features: string[];
  consoles: number;
  pcs: number;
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

  const storedFeatures = Array.isArray(root.features)
    ? root.features.filter(
        (item): item is string => typeof item === "string",
      )
    : [];

  // نسخه قبلی مقدار checkbox را اشتباه ذخیره می‌کرد؛
  // برای پلن‌های قدیمی با داده نامعتبر، امکانات پیشنهادی نمایش داده می‌شود.
  const features =
    storedFeatures.length > 0 &&
    !storedFeatures.every((item) => item === "on")
      ? storedFeatures
      : DEFAULT_FEATURES;

  return {
    features,
    consoles: typeof limits.consoles === "number" ? limits.consoles : 0,
    pcs: typeof limits.pcs === "number" ? limits.pcs : 0,
  };
}

function formatPrice(price: number | null) {
  return `${new Intl.NumberFormat("fa-IR").format(price ?? 0)} تومان`;
}

function CheckOption({
  name,
  value,
  label,
  checked,
}: {
  name: string;
  value: string;
  label: string;
  checked: boolean;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "9px 10px",
        borderRadius: 10,
        border: "1px solid var(--border)",
        cursor: "pointer",
      }}
    >
      <input
        type="checkbox"
        name={name}
        value={value}
        defaultChecked={checked}
        style={{ width: 17, height: 17, flexShrink: 0 }}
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
            required
            defaultValue={plan?.price ?? 0}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>مدت اصلی اشتراک به روز</label>
          <input
            className={styles.input}
            name="durationDays"
            type="number"
            min="1"
            max="365"
            required
            defaultValue={plan?.durationDays ?? 30}
          />
          <small>سه روز مهلت یادآوری جداگانه محاسبه می‌شود.</small>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>حداکثر تعداد کنسول</label>
          <input
            className={styles.input}
            name="maxConsoles"
            type="number"
            min="0"
            max="1000"
            required
            defaultValue={settings.consoles}
          />
          <small>صفر یعنی بدون محدودیت پلنی.</small>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>حداکثر تعداد PC / سیستم</label>
          <input
            className={styles.input}
            name="maxPcs"
            type="number"
            min="0"
            max="1000"
            required
            defaultValue={settings.pcs}
          />
          <small>صفر یعنی بدون محدودیت پلنی.</small>
        </div>
      </div>

      {FEATURE_GROUPS.map((group) => (
        <section className={styles.panel} key={group.title}>
          <div className={styles.panelHead}>
            <div>
              <h3 className={styles.panelTitle}>{group.title}</h3>
              <p className={styles.pageDesc}>{group.description}</p>
            </div>
          </div>

          <div className={styles.grid2}>
            {group.items.map(([key, label]) => (
              <CheckOption
                key={key}
                name="features"
                value={key}
                label={label}
                checked={settings.features.includes(key)}
              />
            ))}
          </div>
        </section>
      ))}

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
