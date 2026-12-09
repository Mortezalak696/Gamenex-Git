export const THEMES = ["red", "purple", "green", "special"] as const;
export const LOCALES = ["fa", "en"] as const;
export const FONT_SIZES = ["small", "medium", "large", "xlarge"] as const;

export type Theme = (typeof THEMES)[number];
export type Locale = (typeof LOCALES)[number];
export type FontSize = (typeof FONT_SIZES)[number];

export type Prefs = {
  theme: Theme;
  locale: Locale;
  fontSize: FontSize;
};

export const COOKIE = {
  theme: "gx-theme",
  locale: "gx-lang",
  fontSize: "gx-fontsize",
} as const;

export const SWATCH: Record<Theme, [string, string]> = {
  red: ["#bc0202", "#000000"],
  purple: ["#892cdc", "#000000"],
  green: ["#2a835f", "#092328"],
  special: ["#00adb5", "#222831"],
};

export function pick<T extends readonly string[]>(
  list: T,
  value: string | undefined,
  fallback: T[number]
): T[number] {
  return value && (list as readonly string[]).includes(value)
    ? (value as T[number])
    : fallback;
}