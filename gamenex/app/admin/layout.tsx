
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import "vazirmatn/Vazirmatn-font-face.css";
import "../globals.css";
import "./admin-theme.css";

import AdminShell, { type NavItem } from "@/components/admin/AdminShell";
import ScrollManager from "@/components/ScrollManager";
import { requireAdmin } from "@/lib/auth";
import { getPrefs } from "@/lib/prefs-server";
import { dictionaries } from "@/lib/i18n";
import { PANEL_MODE_COOKIE, type PanelMode } from "@/lib/admin-mode";
import type { Permission } from "@/lib/permissions";

const LOCALE_COOKIE = "gx-admin-locale";

type ProtectedNavItem = NavItem & {
  permission?: Permission;
  ownerOnly?: boolean;
};

const NAV: ProtectedNavItem[] = [
  { href: "/admin", label: "داشبورد", icon: "dashboard", permission: "dashboard.view" },
  { href: "/admin/gamecenters", label: "گیم‌نت‌ها", icon: "store", permission: "gamecenters.view" },
  { href: "/admin/users", label: "کاربران", icon: "users", permission: "users.view" },
  { href: "/admin/audit", label: "گزارش فعالیت‌ها", icon: "log", permission: "audit.view" },
  { href: "/admin/plans", label: "پلن‌ها و اشتراک‌ها", icon: "card", permission: "plans.manage" },
  { href: "#support", label: "پشتیبانی و چت‌بات", icon: "chat", disabled: true },
  { href: "#content", label: "محتوا و آموزش‌ها", icon: "file", disabled: true },
  { href: "/admin/admins", label: "مدیریت ادمین‌ها", icon: "shield", permission: "admins.manage", ownerOnly: true },
  { href: "/admin/roles", label: "مدیریت نقش‌ها", icon: "key", permission: "admins.manage", ownerOnly: true },
  { href: "#settings", label: "تنظیمات سامانه", icon: "settings", disabled: true, ownerOnly: true },
];

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getPrefs();
  const t = dictionaries[locale];

  return {
    title: t.meta.title,
    description: t.meta.description,
  };
}

export default async function AdminRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const viewer = await requireAdmin();
  const store = await cookies();

  const mode: PanelMode =
    store.get(PANEL_MODE_COOKIE)?.value === "light" ? "light" : "dark";

  const initialLocale =
    store.get(LOCALE_COOKIE)?.value === "en" ? "en" : "fa";

  const items: NavItem[] = NAV
    .filter((item) => {
      if (item.ownerOnly && !viewer.isOwner) return false;

      if (
        item.permission &&
        !viewer.permissions.includes(item.permission)
      ) {
        return false;
      }

      return true;
    })
    .map(({ permission, ownerOnly, ...item }) => item);

  const userName =
    `${viewer.firstName} ${viewer.lastName}`.trim() || "مدیر سامانه";

  const roleLabel = viewer.isOwner
    ? "مالک سامانه"
    : viewer.roleName ?? "مدیر سامانه";

  return (
    <html
      lang={initialLocale}
      dir={initialLocale === "fa" ? "rtl" : "ltr"}
    >
      <body>
        <ScrollManager />

        <AdminShell
          items={items}
          userName={userName}
          roleLabel={roleLabel}
          initialMode={mode}
          initialLocale={initialLocale}
        >
          {children}
        </AdminShell>
      </body>
    </html>
  );
}
