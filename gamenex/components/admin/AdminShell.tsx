
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  CreditCard,
  ExternalLink,
  FileText,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  ScrollText,
  Settings,
  ShieldCheck,
  Store,
  Sun,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Logo from "@/components/site/Logo";
import { logoutAction } from "@/lib/actions/auth";
import { setPref } from "@/lib/prefs-client";
import { PANEL_MODE_COOKIE, type PanelMode } from "@/lib/admin-mode";
import styles from "./admin.module.css";

export type IconKey =
  | "dashboard"
  | "store"
  | "users"
  | "shield"
  | "key"
  | "log"
  | "card"
  | "chat"
  | "file"
  | "settings";

export type NavItem = {
  href: string;
  label: string;
  icon: IconKey;
  disabled?: boolean;
};

const ICONS: Record<IconKey, LucideIcon> = {
  dashboard: LayoutDashboard,
  store: Store,
  users: Users,
  shield: ShieldCheck,
  key: KeyRound,
  log: ScrollText,
  card: CreditCard,
  chat: MessageSquare,
  file: FileText,
  settings: Settings,
};

type Props = {
  items: NavItem[];
  userName: string;
  roleLabel: string;
  initialMode: PanelMode;
  children: ReactNode;
};

export default function AdminShell({
  items,
  userName,
  roleLabel,
  initialMode,
  children,
}: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<PanelMode>(initialMode);

  const close = () => setOpen(false);

  function toggleMode() {
    const next: PanelMode = mode === "dark" ? "light" : "dark";
    setMode(next);
    setPref(PANEL_MODE_COOKIE, next);
  }

  function isActive(href: string) {
    return href === "/admin"
      ? pathname === "/admin"
      : pathname === href || pathname.startsWith(`${href}/`);
  }

  const modeLabel = mode === "dark" ? "حالت روشن" : "حالت تیره";

  return (
    <div className={styles.shell} data-pmode={mode} dir="rtl" lang="fa">
      <div
        className={`${styles.overlay} ${open ? styles.overlayOn : ""}`}
        onClick={close}
        aria-hidden="true"
      />

      <aside className={`${styles.sidebar} ${open ? styles.sideOpen : ""}`}>
        <div className={styles.sideBrand}>
          <Link href="/admin" onClick={close} aria-label="Gamer Club">
            <Logo />
          </Link>

          <button
            type="button"
            className={styles.closeBtn}
            aria-label="بستن منو"
            onClick={close}
          >
            <X size={18} />
          </button>
        </div>

        <nav className={styles.nav} aria-label="منوی پنل مدیریت">
          {items.map((item) => {
            const Icon = ICONS[item.icon];

            if (item.disabled) {
              return (
                <span
                  key={item.href}
                  className={`${styles.navLink} ${styles.navDisabled}`}
                >
                  <Icon size={18} />
                  {item.label}
                  <em className={styles.soon}>به‌زودی</em>
                </span>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={close}
                className={`${styles.navLink} ${
                  isActive(item.href) ? styles.navActive : ""
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.sideFoot}>
          <div className={styles.userCard}>
            <span className={styles.avatar}>
              {userName.trim().charAt(0)}
            </span>
            <div>
              <div className={styles.userName}>{userName}</div>
              <div className={styles.userRole}>{roleLabel}</div>
            </div>
          </div>

          <form action={logoutAction}>
            <button type="submit" className={styles.footBtn}>
              <LogOut size={18} />
              خروج از حساب
            </button>
          </form>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topStart}>
            <button
              type="button"
              className={styles.burger}
              aria-label="باز کردن منو"
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              <Menu size={20} />
            </button>

            <Link href="/" className={styles.siteLink}>
              <ExternalLink size={16} />
              مشاهده سایت
            </Link>
          </div>

          <button
            type="button"
            className={styles.modeBtn}
            onClick={toggleMode}
            aria-label={modeLabel}
            title={modeLabel}
          >
            {mode === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            <span>{modeLabel}</span>
          </button>
        </header>

        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
