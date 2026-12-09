import { cookies } from "next/headers";
import {
  COOKIE,
  FONT_SIZES,
  LOCALES,
  THEMES,
  pick,
  type Prefs,
} from "@/lib/prefs";

export async function getPrefs(): Promise<Prefs> {
  const store = await cookies();
  return {
    theme: pick(THEMES, store.get(COOKIE.theme)?.value, "red"),
    locale: pick(LOCALES, store.get(COOKIE.locale)?.value, "fa"),
    fontSize: pick(FONT_SIZES, store.get(COOKIE.fontSize)?.value, "medium"),
  };
}