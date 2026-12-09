export type Tone = "ok" | "warn" | "danger" | "info" | "muted";

const TZ = "Asia/Tehran";

export function formatDateTime(value: Date | string): string {
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: TZ,
  }).format(new Date(value));
}

export function formatDate(value: Date | string): string {
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeZone: TZ,
  }).format(new Date(value));
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("fa-IR").format(value);
}

export function dayKey(value: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(value);
}

export function weekdayLabel(value: Date): string {
  return new Intl.DateTimeFormat("fa-IR", {
    weekday: "short",
    timeZone: TZ,
  }).format(value);
}

const GAMECENTER_STATUS: Record<string, { label: string; tone: Tone }> = {
  PENDING: { label: "در انتظار بررسی", tone: "warn" },
  APPROVED: { label: "تأیید شده", tone: "info" },
  REJECTED: { label: "رد شده", tone: "danger" },
  SUSPENDED: { label: "تعلیق شده", tone: "danger" },
  ACTIVE: { label: "فعال", tone: "ok" },
  INACTIVE: { label: "غیرفعال", tone: "muted" },
};

const USER_STATUS: Record<string, { label: string; tone: Tone }> = {
  ACTIVE: { label: "فعال", tone: "ok" },
  BLOCKED: { label: "مسدود", tone: "danger" },
};

export const ACCOUNT_TYPE_LABEL: Record<string, string> = {
  GAMENET_OWNER: "صاحب گیم‌نت",
  PLAYER: "بازیکن",
  ADMIN: "مدیر",
};

export function gameCenterStatus(status: string) {
  return GAMECENTER_STATUS[status] ?? { label: status, tone: "muted" as Tone };
}

export function userStatus(status: string) {
  return USER_STATUS[status] ?? { label: status, tone: "muted" as Tone };
}

const AUDIT_LABELS: Record<string, string> = {
  "auth.login": "ورود به حساب",
  "auth.register": "ثبت‌نام",
  "owner.created": "ساخت مالک سامانه",
  "gamecenter.approve": "تأیید گیم‌نت",
  "gamecenter.reject": "رد گیم‌نت",
  "gamecenter.suspend": "تعلیق گیم‌نت",
  "gamecenter.unsuspend": "رفع تعلیق گیم‌نت",
  "user.block": "مسدودسازی کاربر",
  "user.unblock": "آزادسازی کاربر",
  "admin.create": "ساخت ادمین",
  "admin.role": "تغییر نقش ادمین",
  "admin.block": "مسدودسازی ادمین",
  "admin.unblock": "آزادسازی ادمین",
  "role.create": "ساخت نقش",
  "role.update": "ویرایش نقش",
  "role.delete": "حذف نقش",
};

export function auditLabel(action: string): string {
  return AUDIT_LABELS[action] ?? action;
}