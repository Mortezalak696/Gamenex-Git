
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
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

type Locale = "fa" | "en";

type Props = {
  items: NavItem[];
  userName: string;
  roleLabel: string;
  isOwner: boolean;
  initialMode: PanelMode;
  initialLocale: Locale;
  children: ReactNode;
};

const LOCALE_COOKIE = "gx-admin-locale";
const SIDEBAR_STORAGE_KEY = "gx-admin-sidebar-width";
const MIN_SIDEBAR_WIDTH = 220;
const MAX_SIDEBAR_WIDTH = 420;
const DEFAULT_SIDEBAR_WIDTH = 272;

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

const TEXT = {
  fa: {
    dashboard: "داشبورد",
    gamecenters: "گیم‌نت‌ها",
    users: "کاربران",
    audit: "گزارش فعالیت‌ها",
    plans: "پلن‌ها و اشتراک‌ها",
    support: "پشتیبانی و چت‌بات",
    content: "محتوا و آموزش‌ها",
    admins: "مدیریت ادمین‌ها",
    roles: "مدیریت نقش‌ها",
    settings: "تنظیمات سامانه",
    soon: "به‌زودی",
    close: "بستن منو",
    open: "باز کردن منو",
    nav: "منوی پنل مدیریت",
    site: "مشاهده سایت",
    logout: "خروج از حساب",
    light: "حالت روشن",
    dark: "حالت تیره",
    resize: "تغییر اندازه منو",
    language: "English",
  },
  en: {
    dashboard: "Dashboard",
    gamecenters: "Gaming centers",
    users: "Users",
    audit: "Activity log",
    plans: "Plans & subscriptions",
    support: "Support & chatbot",
    content: "Content & tutorials",
    admins: "Admin management",
    roles: "Role management",
    settings: "System settings",
    soon: "Coming soon",
    close: "Close menu",
    open: "Open menu",
    nav: "Admin navigation",
    site: "View website",
    logout: "Sign out",
    light: "Light mode",
    dark: "Dark mode",
    resize: "Resize sidebar",
    language: "فارسی",
  },
};

function getNavLabel(href: string, fallback: string, locale: Locale) {
  const labels = TEXT[locale];

  if (href === "/admin") return labels.dashboard;
  if (href.startsWith("/admin/gamecenters")) return labels.gamecenters;
  if (href.startsWith("/admin/users")) return labels.users;
  if (href.startsWith("/admin/audit")) return labels.audit;
  if (href === "/admin/plans" || href === "#plans") return labels.plans;
  if (href.startsWith("/admin/admins")) return labels.admins;
  if (href.startsWith("/admin/roles")) return labels.roles;
  if (href === "#support") return labels.support;
  if (href === "#content") return labels.content;
  if (href === "#settings") return labels.settings;

  return fallback;
}

export default function AdminShell({
  items,
  userName,
  roleLabel,
  isOwner,
  initialMode,
  initialLocale,
  children,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<PanelMode>(initialMode);
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_SIDEBAR_WIDTH);

  const dragStart = useRef<{ x: number; width: number } | null>(null);

  const isRtl = locale === "fa";
  const labels = TEXT[locale];

  const displayedRoleLabel = isOwner
    ? locale === "en"
      ? "System owner"
      : "مالک سامانه"
    : roleLabel;

  useEffect(() => {
    const savedWidth = Number(
      window.localStorage.getItem(SIDEBAR_STORAGE_KEY)
    );

    if (Number.isFinite(savedWidth) && savedWidth > 0) {
      setSidebarWidth(
        Math.min(
          MAX_SIDEBAR_WIDTH,
          Math.max(MIN_SIDEBAR_WIDTH, savedWidth)
        )
      );
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      SIDEBAR_STORAGE_KEY,
      String(sidebarWidth)
    );
  }, [sidebarWidth]);

  const close = () => setOpen(false);

  function toggleMode() {
    const next: PanelMode = mode === "dark" ? "light" : "dark";

    setMode(next);
    setPref(PANEL_MODE_COOKIE, next);
  }

  function toggleLocale() {
    const next: Locale = locale === "fa" ? "en" : "fa";

    setPref(LOCALE_COOKIE, next);
    setLocale(next);
    window.dispatchEvent(new Event("gx-admin-locale-change"));
    router.refresh();
  }

  function isActive(href: string) {
    return href === "/admin"
      ? pathname === "/admin"
      : pathname === href || pathname.startsWith(`${href}/`);
  }

  function startResize(event: PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(max-width: 980px)").matches) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    dragStart.current = {
      x: event.clientX,
      width: sidebarWidth,
    };
  }

  function resizeSidebar(event: PointerEvent<HTMLDivElement>) {
    if (!dragStart.current) return;

    const delta = event.clientX - dragStart.current.x;
    const nextWidth =
      dragStart.current.width + (isRtl ? -delta : delta);

    setSidebarWidth(
      Math.min(
        MAX_SIDEBAR_WIDTH,
        Math.max(MIN_SIDEBAR_WIDTH, nextWidth)
      )
    );
  }

  function stopResize() {
    dragStart.current = null;
  }

  function handleResizeKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();

    const direction = event.key === "ArrowRight" ? 1 : -1;
    const logicalDirection = isRtl ? -direction : direction;

    setSidebarWidth((current) =>
      Math.min(
        MAX_SIDEBAR_WIDTH,
        Math.max(
          MIN_SIDEBAR_WIDTH,
          current + logicalDirection * 12
        )
      )
    );
  }

  const shellStyle = {
    "--admin-sidebar-width": `${sidebarWidth}px`,
  } as CSSProperties;

  return (
    <div
      className={`${styles.shell} admin-shell`}
      data-pmode={mode}
      dir={isRtl ? "rtl" : "ltr"}
      lang={locale}
      style={shellStyle}
    >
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
            aria-label={labels.close}
            onClick={close}
          >
            <X size={18} />
          </button>
        </div>

        <nav className={styles.nav} aria-label={labels.nav}>
          {items.map((item) => {
            const Icon = ICONS[item.icon];

            if (item.disabled) {
              return (
                <span
                  key={item.href}
                  className={`${styles.navLink} ${styles.navDisabled}`}
                >
                  <Icon size={18} />
                  <span>
                    {getNavLabel(item.href, item.label, locale)}
                  </span>
                  <em className={styles.soon}>{labels.soon}</em>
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
                <span>
                  {getNavLabel(item.href, item.label, locale)}
                </span>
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
              <div className={styles.userRole}>{displayedRoleLabel}</div>
            </div>
          </div>

          <form action={logoutAction}>
            <button type="submit" className={styles.footBtn}>
              <LogOut size={18} />
              {labels.logout}
            </button>
          </form>
        </div>

        <div
          className={styles.sidebarResizer}
          role="separator"
          aria-label={labels.resize}
          aria-orientation="vertical"
          aria-valuemin={MIN_SIDEBAR_WIDTH}
          aria-valuemax={MAX_SIDEBAR_WIDTH}
          aria-valuenow={Math.round(sidebarWidth)}
          tabIndex={0}
          onPointerDown={startResize}
          onPointerMove={resizeSidebar}
          onPointerUp={stopResize}
          onPointerCancel={stopResize}
          onKeyDown={handleResizeKey}
        />
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topStart}>
            <button
              type="button"
              className={styles.burger}
              aria-label={labels.open}
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              <Menu size={20} />
            </button>

            <Link href="/" className={styles.siteLink}>
              <ExternalLink size={16} />
              {labels.site}
            </Link>
          </div>

          <div className={styles.topActions}>
            <button
              type="button"
              className={styles.languageBtn}
              onClick={toggleLocale}
              aria-label={labels.language}
              title={labels.language}
            >
              {labels.language}
            </button>

            <button
              type="button"
              className={styles.modeBtn}
              onClick={toggleMode}
              aria-label={mode === "dark" ? labels.light : labels.dark}
              title={mode === "dark" ? labels.light : labels.dark}
            >
              {mode === "dark" ? (
                <Sun size={18} />
              ) : (
                <Moon size={18} />
              )}

              <span>
                {mode === "dark" ? labels.light : labels.dark}
              </span>
            </button>
          </div>
        </header>

        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
