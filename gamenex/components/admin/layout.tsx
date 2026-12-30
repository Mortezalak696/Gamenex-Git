
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import AdminShell, { type NavItem } from "@/components/admin/AdminShell";
import { requireOwner } from "@/lib/owner";
import { PANEL_MODE_COOKIE, type PanelMode } from "@/lib/admin-mode";

const LOCALE_COOKIE = "gx-admin-locale";

const NAV: NavItem[] = [
  { href: "/admin", label: "داشبورد", icon: "dashboard" },
  { href: "/admin/gamecenters", label: "گیم‌نت‌ها", icon: "store" },
  { href: "/admin/users", label: "کاربران", icon: "users" },
  { href: "/admin/audit", label: "گزارش فعالیت‌ها", icon: "log" },
  { href: "#plans", label: "پلن‌ها و اشتراک‌ها", icon: "card", disabled: true },
  { href: "#support", label: "پشتیبانی و چت‌بات", icon: "chat", disabled: true },
  { href: "#content", label: "محتوا و آموزش‌ها", icon: "file", disabled: true },
  { href: "#admins", label: "پنل ادمین‌ها", icon: "shield", disabled: true },
  { href: "#settings", label: "تنظیمات سامانه", icon: "settings", disabled: true },
];

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const viewer = await requireOwner();
  const store = await cookies();

  const mode: PanelMode =
    store.get(PANEL_MODE_COOKIE)?.value === "light" ? "light" : "dark";

  const initialLocale =
    store.get(LOCALE_COOKIE)?.value === "en" ? "en" : "fa";

  return (
    <AdminShell
      items={NAV}
      userName={`${viewer.firstName} ${viewer.lastName}`}
      roleLabel="مالک سامانه"
      isOwner={true}
      initialMode={mode}
      initialLocale={initialLocale}
    >
      {children}
    </AdminShell>
  );
}
