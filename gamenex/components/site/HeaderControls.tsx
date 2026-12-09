"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Languages, Palette } from "lucide-react";
import { SWATCH, THEMES, type Theme } from "@/lib/prefs";
import type { Dictionary } from "@/lib/i18n";
import styles from "./HeaderControls.module.css";

export type ControlLabels = Dictionary["controls"];

type Props = {
  labels: ControlLabels;
  theme: Theme;
  onTheme: (t: Theme) => void;
  onLocale: () => void;
  variant: "bar" | "drawer";
};

export default function HeaderControls({
  labels,
  theme,
  onTheme,
  onLocale,
  variant,
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const swatches = (
    <div className={styles.swatches} role="group" aria-label={labels.theme}>
      {THEMES.map((id) => (
        <button
          key={id}
          type="button"
          className={styles.swatch}
          aria-pressed={theme === id}
          aria-label={labels.themes[id]}
          title={labels.themes[id]}
          style={{
            background: `linear-gradient(135deg, ${SWATCH[id][0]} 50%, ${SWATCH[id][1]} 50%)`,
          }}
          onClick={() => {
            onTheme(id);
            if (variant === "bar") setOpen(false);
          }}
        >
          {theme === id && <Check size={14} className={styles.check} />}
        </button>
      ))}
    </div>
  );

  if (variant === "drawer") {
    return (
      <div className={styles.drawerRow}>
        <div className={styles.drawerTheme}>
          <span className={styles.drawerLabel}>{labels.theme}</span>
          {swatches}
        </div>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={onLocale}
          aria-label={labels.language}
        >
          <Languages size={18} />
          {labels.langButton}
        </button>
      </div>
    );
  }

  return (
    <div className={styles.row}>
      <div className={styles.wrap} ref={ref}>
        <button
          type="button"
          className={styles.iconBtn}
          aria-label={labels.theme}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <Palette size={18} />
        </button>
        {open && (
          <div className={styles.panel}>
            <div className={styles.panelTitle}>{labels.theme}</div>
            {swatches}
          </div>
        )}
      </div>
      <button
        type="button"
        className={styles.iconBtn}
        onClick={onLocale}
        aria-label={labels.language}
      >
        <Languages size={18} />
        {labels.langButton}
      </button>
    </div>
  );
}