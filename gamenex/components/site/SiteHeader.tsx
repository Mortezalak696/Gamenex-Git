"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import Logo from "./Logo";
import HeaderControls, { type ControlLabels } from "./HeaderControls";
import { COOKIE, type Locale, type Theme } from "@/lib/prefs";
import { setPref } from "@/lib/prefs-client";
import { logoutAction } from "@/lib/actions/auth";
import type { Dictionary } from "@/lib/i18n";
import styles from "./SiteHeader.module.css";

type Account = {
  href: string;
  label: string;
  logoutLabel: string;
};

type Props = {
  t: Dictionary["nav"];
  controls: ControlLabels;
  theme: Theme;
  locale: Locale;
  account: Account | null;
};

type NavKey = "home" | "pricing" | "about" | "contact";

const LINKS: { href: string; key: NavKey }[] = [
  { href: "/", key: "home" },
  { href: "/#pricing", key: "pricing" },
  { href: "/#about", key: "about" },
  { href: "/#contact", key: "contact" },
];

export default function SiteHeader({
  t,
  controls,
  theme,
  locale,
  account,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<Theme>(theme);

  const close = () => setOpen(false);
  const current: NavKey | null = pathname === "/" ? "home" : null;

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 900) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  function changeTheme(next: Theme) {
    setCurrentTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    setPref(COOKIE.theme, next);
  }

  function toggleLocale() {
    const next: Locale = locale === "fa" ? "en" : "fa";
    const html = document.documentElement;
    html.lang = next;
    html.dir = next === "fa" ? "rtl" : "ltr";
    setPref(COOKIE.locale, next);
    router.refresh();
  }

  const controlProps = {
    labels: controls,
    theme: currentTheme,
    onTheme: changeTheme,
    onLocale: toggleLocale,
  };

  const actions = account ? (
    <>
      <Link href={account.href} className="btn btn-primary" onClick={close}>
        {account.label}
      </Link>
      <form action={logoutAction}>
        <button type="submit" className="btn btn-ghost">
          {account.logoutLabel}
        </button>
      </form>
    </>
  ) : (
    <>
      <Link href="/login" className="btn btn-ghost" onClick={close}>
        {t.login}
      </Link>
      <Link href="/register" className="btn btn-primary" onClick={close}>
        {t.register}
      </Link>
    </>
  );

  return (
    <header className={styles.header}>
      <div
        className={`${styles.backdrop} ${open ? styles.backdropOpen : ""}`}
        onClick={close}
        aria-hidden="true"
      />

      <div className={`container ${styles.bar}`}>
        <Link href="/" className={styles.brand} onClick={close} aria-label="Gamer Club">
          <Logo />
        </Link>

        <nav className={styles.nav} aria-label={t.mainMenu}>
          {LINKS.map((l) => (
            <Link
              key={l.key}
              href={l.href}
              className={`${styles.link} ${current === l.key ? styles.active : ""}`}
              aria-current={current === l.key ? "page" : undefined}
            >
              {t[l.key]}
            </Link>
          ))}
        </nav>

        <div className={styles.desktopOnly}>
          <HeaderControls {...controlProps} variant="bar" />
        </div>

        <div className={styles.actions}>{actions}</div>

        <button
          type="button"
          className={styles.burger}
          aria-label={open ? t.closeMenu : t.openMenu}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <div
        className={`${styles.sheetWrap} ${open ? styles.sheetOpen : ""}`}
        aria-hidden={!open}
      >
        <div className={`container ${styles.sheet}`}>
          <nav className={styles.dNav} aria-label={t.mainMenu}>
            {LINKS.map((l, i) => (
              <Link
                key={l.key}
                href={l.href}
                className={`${styles.dLink} ${current === l.key ? styles.dActive : ""}`}
                style={{ "--i": i } as CSSProperties}
                onClick={close}
              >
                {t[l.key]}
              </Link>
            ))}
          </nav>

          <HeaderControls {...controlProps} variant="drawer" />

          <div className={styles.dActions}>{actions}</div>
        </div>
      </div>
    </header>
  );
}