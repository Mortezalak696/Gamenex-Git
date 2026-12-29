
export const PERMISSIONS = {
  "dashboard.view": {
    label: "مشاهده داشبورد",
    labelEn: "View dashboard",
    group: "عمومی",
    groupEn: "General",
    ownerOnly: false,
  },
  "gamecenters.view": {
    label: "مشاهده گیم‌نت‌ها",
    labelEn: "View gaming centers",
    group: "گیم‌نت‌ها",
    groupEn: "Gaming centers",
    ownerOnly: false,
  },
  "gamecenters.review": {
    label: "تأیید یا رد گیم‌نت",
    labelEn: "Approve or reject gaming centers",
    group: "گیم‌نت‌ها",
    groupEn: "Gaming centers",
    ownerOnly: false,
  },
  "gamecenters.suspend": {
    label: "تعلیق گیم‌نت",
    labelEn: "Suspend gaming centers",
    group: "گیم‌نت‌ها",
    groupEn: "Gaming centers",
    ownerOnly: false,
  },
  "users.view": {
    label: "مشاهده کاربران",
    labelEn: "View users",
    group: "کاربران",
    groupEn: "Users",
    ownerOnly: false,
  },
  "users.block": {
    label: "مسدودسازی کاربران",
    labelEn: "Block users",
    group: "کاربران",
    groupEn: "Users",
    ownerOnly: false,
  },
  "plans.manage": {
    label: "مدیریت پلن‌ها",
    labelEn: "Manage plans",
    group: "اشتراک و مالی",
    groupEn: "Subscriptions and finance",
    ownerOnly: false,
  },
  "subscriptions.view": {
    label: "مشاهده اشتراک‌ها",
    labelEn: "View subscriptions",
    group: "اشتراک و مالی",
    groupEn: "Subscriptions and finance",
    ownerOnly: false,
  },
  "payments.view": {
    label: "مشاهده پرداخت‌ها",
    labelEn: "View payments",
    group: "اشتراک و مالی",
    groupEn: "Subscriptions and finance",
    ownerOnly: false,
  },
  "content.manage": {
    label: "مدیریت محتوا",
    labelEn: "Manage content",
    group: "محتوا",
    groupEn: "Content",
    ownerOnly: false,
  },
  "support.manage": {
    label: "مدیریت پشتیبانی و چت‌بات",
    labelEn: "Manage support and chatbot",
    group: "پشتیبانی",
    groupEn: "Support",
    ownerOnly: false,
  },
  "audit.view": {
    label: "مشاهده گزارش فعالیت‌ها",
    labelEn: "View activity logs",
    group: "امنیت",
    groupEn: "Security",
    ownerOnly: false,
  },
  "admins.manage": {
    label: "مدیریت ادمین‌ها و نقش‌ها",
    labelEn: "Manage administrators and roles",
    group: "مدیریت سامانه",
    groupEn: "System management",
    ownerOnly: true,
  },
  "settings.manage": {
    label: "تنظیمات سامانه",
    labelEn: "System settings",
    group: "مدیریت سامانه",
    groupEn: "System management",
    ownerOnly: true,
  },
} as const;

export type Permission = keyof typeof PERMISSIONS;

export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as Permission[];

export const ASSIGNABLE_PERMISSIONS = ALL_PERMISSIONS.filter(
  (p) => !PERMISSIONS[p].ownerOnly
);

export function isPermission(value: string): value is Permission {
  return Object.prototype.hasOwnProperty.call(PERMISSIONS, value);
}

export const PRESET_ROLES: {
  name: string;
  description: string;
  permissions: Permission[];
}[] = [
  {
    name: "پشتیبان",
    description: "پاسخ به پیام‌ها و مشاهده کاربران",
    permissions: ["dashboard.view", "support.manage", "users.view"],
  },
  {
    name: "بررسی‌کننده گیم‌نت",
    description: "بررسی و تأیید یا رد درخواست گیم‌نت‌ها",
    permissions: ["dashboard.view", "gamecenters.view", "gamecenters.review"],
  },
  {
    name: "مدیر محتوا",
    description: "مدیریت آموزش‌ها، سوالات متداول و متن‌ها",
    permissions: ["dashboard.view", "content.manage"],
  },
  {
    name: "مالی (فقط مشاهده)",
    description: "مشاهده پرداخت‌ها و اشتراک‌ها بدون امکان تغییر",
    permissions: ["dashboard.view", "payments.view", "subscriptions.view"],
  },
];
