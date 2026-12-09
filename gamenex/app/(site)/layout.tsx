import type { ReactNode } from "react";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import { getViewer } from "@/lib/auth";
import { getPrefs } from "@/lib/prefs-server";
import { dictionaries } from "@/lib/i18n";
import { authDict } from "@/lib/i18n-auth";

export default async function SiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const p = await getPrefs();
  const t = dictionaries[p.locale];
  const viewer = await getViewer();
  const a = authDict[p.locale].dashboard;

  const account = viewer
    ? {
        href: viewer.accountType === "ADMIN" ? "/admin" : "/dashboard",
        label: viewer.accountType === "ADMIN" ? a.types.ADMIN : a.title,
        logoutLabel: a.logout,
      }
    : null;

  return (
    <>
      <SiteHeader
        t={t.nav}
        controls={t.controls}
        theme={p.theme}
        locale={p.locale}
        account={account}
      />
      <main>{children}</main>
      <SiteFooter t={t.footer} locale={p.locale} />
    </>
  );
}