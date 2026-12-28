
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "vazirmatn/Vazirmatn-font-face.css";
import "./globals.css";
import "./admin/admin-theme.css";
import { getPrefs } from "@/lib/prefs-server";
import { dictionaries } from "@/lib/i18n";
import ScrollManager from "@/components/ScrollManager";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getPrefs();
  const t = dictionaries[locale];
  return { title: t.meta.title, description: t.meta.description };
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const p = await getPrefs();

  return (
    <html
      lang={p.locale}
      dir={p.locale === "fa" ? "rtl" : "ltr"}
      data-theme={p.theme}
      data-fontsize={p.fontSize}
    >
      <body>
        <ScrollManager />
        {children}
      </body>
    </html>
  );
}
