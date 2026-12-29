
import { cookies } from "next/headers";

export type AdminLocale = "fa" | "en";

export const ADMIN_LOCALE_COOKIE = "gx-admin-locale";

const messages = {
  fa: {
    common: {
      all: "همه",
      view: "مشاهده",
      review: "بررسی",
      search: "جستجو",
      noResults: "موردی پیدا نشد.",
      system: "سیستم",
      active: "فعال",
      inactive: "غیرفعال",
      pending: "در انتظار بررسی",
      approved: "تأیید شده",
      rejected: "رد شده",
      notSubmitted: "ارسال نشده",
      notRequired: "نیازی نیست",
      expired: "منقضی",
      canceled: "لغو شده",
    },
    dashboard: {
      greeting: "سلام",
      welcome: "به پنل مدیریت گیمر کلاب خوش آمدید.",
      pendingRequests: "درخواست گیم‌نت منتظر بررسی است.",
      noPendingRequests: "درخواستی در صف بررسی نیست.",
      reviewRequests: "بررسی درخواست‌ها",
      viewGameCenters: "مشاهده گیم‌نت‌ها",
      owners: "صاحبان گیم‌نت",
      players: "بازیکنان",
      registeredCenters: "گیم‌نت‌های ثبت‌شده",
      waitingReview: "در انتظار بررسی",
      needsReview: "نیاز به بررسی",
      emptyQueue: "صف خالی است",
      activeSubscriptions: "اشتراک فعال",
      registrationsLast7Days: "ثبت‌نام‌های ۷ روز اخیر",
      latestUsers: "آخرین کاربران",
      noUsers: "هنوز کاربری ثبت‌نام نکرده است.",
      gameCenterQueue: "صف بررسی گیم‌نت‌ها",
      noPendingCenters: "درخواستی در انتظار بررسی نیست.",
      latestActivities: "آخرین فعالیت‌ها",
      noActivities: "فعالیتی ثبت نشده است.",
    },
    gameCenters: {
      title: "گیم‌نت‌ها",
      description: "مشاهده و بررسی درخواست‌های ثبت گیم‌نت",
      searchPlaceholder: "جستجوی نام گیم‌نت، شهر، استان یا تلفن",
      name: "نام گیم‌نت",
      submitter: "ثبت‌کننده",
      city: "شهر",
      devices: "تعداد دستگاه",
      adminReview: "بررسی مدیر",
      ownerApproval: "تأیید مالک",
      createdAt: "تاریخ ثبت",
      ownerWaiting: "در انتظار",
      ownerExpired: "منقضی",
      ownerCanceled: "لغو شده",
      noResults: "گیم‌نتی پیدا نشد.",
    },
    plans: {
      title: "مدیریت پلن‌های اشتراک",
      description: "مدیریت قیمت، امکانات، محدودیت‌ها و وضعیت اشتراک‌های گیمر کلاب",
      definedPlans: "پلن تعریف‌شده",
      plans: "پلن‌های اشتراک",
      choosePlan: "برای مشاهده گیم‌نت‌های مشترک و ویرایش تنظیمات، پلن موردنظر را انتخاب کن.",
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
      generalRules: "قواعد کلی اشتراک‌ها",
      rulesDescription: "قوانین اصلی خرید، تمدید و تغییر امکانات پلن‌ها",
    },
  },
  en: {
    common: {
      all: "All",
      view: "View",
      review: "Review",
      search: "Search",
      noResults: "No results found.",
      system: "System",
      active: "Active",
      inactive: "Inactive",
      pending: "Pending review",
      approved: "Approved",
      rejected: "Rejected",
      notSubmitted: "Not submitted",
      notRequired: "Not required",
      expired: "Expired",
      canceled: "Canceled",
    },
    dashboard: {
      greeting: "Hello",
      welcome: "Welcome to the Gamer Club admin panel.",
      pendingRequests: "gaming center request(s) awaiting review.",
      noPendingRequests: "There are no requests waiting for review.",
      reviewRequests: "Review requests",
      viewGameCenters: "View gaming centers",
      owners: "Gaming center owners",
      players: "Players",
      registeredCenters: "Registered gaming centers",
      waitingReview: "Awaiting review",
      needsReview: "Needs review",
      emptyQueue: "Queue is empty",
      activeSubscriptions: "Active subscriptions",
      registrationsLast7Days: "Registrations in the last 7 days",
      latestUsers: "Latest users",
      noUsers: "No users have registered yet.",
      gameCenterQueue: "Gaming center review queue",
      noPendingCenters: "No requests are waiting for review.",
      latestActivities: "Latest activity",
      noActivities: "No activity has been recorded.",
    },
    gameCenters: {
      title: "Gaming centers",
      description: "View and review gaming center registration requests",
      searchPlaceholder: "Search by center name, city, province or phone",
      name: "Gaming center",
      submitter: "Submitted by",
      city: "City",
      devices: "Devices",
      adminReview: "Admin review",
      ownerApproval: "Owner approval",
      createdAt: "Created at",
      ownerWaiting: "Waiting",
      ownerExpired: "Expired",
      ownerCanceled: "Canceled",
      noResults: "No gaming centers found.",
    },
    plans: {
      title: "Subscription plan management",
      description: "Manage Gamer Club subscription prices, features, limits and status",
      definedPlans: "defined plans",
      plans: "Subscription plans",
      choosePlan: "Select a plan to view its subscribers and edit its settings.",
      free: "Free",
      trial: "Trial",
      paid: "Paid",
      active: "Active",
      inactive: "Inactive",
      notCreated: "Not created",
      noExpiry: "No expiry",
      days: "days",
      subscriptionsRegistered: "subscriptions",
      initialSetup: "Initial setup",
      viewEdit: "View and edit",
      generalRules: "General subscription rules",
      rulesDescription: "Main rules for purchasing, renewing and changing plan features",
    },
  },
} as const;

export async function getAdminLocale(): Promise<AdminLocale> {
  const store = await cookies();
  return store.get(ADMIN_LOCALE_COOKIE)?.value === "en" ? "en" : "fa";
}

export function getAdminMessages(locale: AdminLocale) {
  return messages[locale];
}

export function formatAdminNumber(value: number, locale: AdminLocale) {
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US").format(value);
}

export function formatAdminDate(
  value: Date | string,
  locale: AdminLocale,
) {
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-GB", {
    dateStyle: "medium",
    timeZone: "Asia/Tehran",
  }).format(new Date(value));
}

export function formatAdminDateTime(
  value: Date | string,
  locale: AdminLocale,
) {
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(new Date(value));
}
