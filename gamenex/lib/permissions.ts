export const PERMISSIONS = {
  "dashboard.view": { label: "مشاهده داشبورد", group: "عمومی", ownerOnly: false },
  "gamecenters.view": { label: "مشاهده گیم‌نت‌ها", group: "گیم‌نت‌ها", ownerOnly: false },
  "gamecenters.review": { label: "تأیید یا رد گیم‌نت", group: "گیم‌نت‌ها", ownerOnly: false },
  "gamecenters.suspend": { label: "تعلیق گیم‌نت", group: "گیم‌نت‌ها", ownerOnly: false },
  "users.view": { label: "مشاهده کاربران", group: "کاربران", ownerOnly: false },
  "users.block": { label: "مسدودسازی کاربران", group: "کاربران", ownerOnly: false },
  "plans.manage": { label: "مدیریت پلن‌ها", group: "اشتراک و مالی", ownerOnly: false },
  "subscriptions.view": { label: "مشاهده اشتراک‌ها", group: "اشتراک و مالی", ownerOnly: false },
  "payments.view": { label: "مشاهده پرداخت‌ها", group: "اشتراک و مالی", ownerOnly: false },
  "content.manage": { label: "مدیریت محتوا", group: "محتوا", ownerOnly: false },
  "support.manage": { label: "مدیریت پشتیبانی و چت‌بات", group: "پشتیبانی", ownerOnly: false },
  "audit.view": { label: "مشاهده گزارش فعالیت‌ها", group: "امنیت", ownerOnly: false },
  "admins.manage": { label: "مدیریت ادمین‌ها و نقش‌ها", group: "مدیریت سامانه", ownerOnly: true },
  "settings.manage": { label: "تنظیمات سامانه", group: "مدیریت سامانه", ownerOnly: true },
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