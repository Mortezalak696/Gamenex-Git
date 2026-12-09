import type { ReactNode } from "react";
import AdminShell, { type NavItem } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";
import type { Permission } from "@/lib/permissions";

type Entry = NavItem & { perm?: Permission };

const NAV: Entry[] = [
  { href: "/admin", label: "داشبورد", icon: "dashboard", perm: "dashboard.view" },
  { href: "/admin/gamecenters", label: "گیم‌نت‌ها", icon: "store", perm: "gamecenters.view" },
  { href: "/admin/users", label: "کاربران", icon: "users", perm: "users.view" },
  { href: "/admin/admins", label: "ادمین‌ها", icon: "shield", perm: "admins.manage" },
  { href: "/admin/roles", label: "نقش‌ها و دسترسی‌ها", icon: "key", perm: "admins.manage" },
  { href: "/admin/audit", label: "گزارش فعالیت‌ها", icon: "log", perm: "audit.view" },
  { href: "#plans", label: "پلن‌ها و اشتراک‌ها", icon: "card", disabled: true },
  { href: "#support", label: "پشتیبانی و چت‌بات", icon: "chat", disabled: true },
  { href: "#content", label: "محتوا و آموزش‌ها", icon: "file", disabled: true },
  { href: "#settings", label: "تنظیمات سامانه", icon: "settings", disabled: true },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const viewer = await requireAdmin();

  const items: NavItem[] = NAV.filter(
    (entry) => !entry.perm || viewer.permissions.includes(entry.perm)
  ).map((entry) => ({
    href: entry.href,
    label: entry.label,
    icon: entry.icon,
    disabled: entry.disabled,
  }));

  return (
    <AdminShell
      items={items}
      userName={`${viewer.firstName} ${viewer.lastName}`}
      roleLabel={viewer.isOwner ? "مالک سامانه" : (viewer.roleName ?? "ادمین")}
    >
      {children}
    </AdminShell>
  );
}