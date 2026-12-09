import Link from "next/link";
import { redirect } from "next/navigation";
import Logo from "@/components/site/Logo";
import { requireViewer } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { getPrefs } from "@/lib/prefs-server";
import { authDict } from "@/lib/i18n-auth";
import styles from "@/components/shared/SimplePage.module.css";

export default async function DashboardPage() {
  const viewer = await requireViewer();
  if (viewer.accountType === "ADMIN") redirect("/admin");

  const { locale } = await getPrefs();
  const t = authDict[locale].dashboard;
  const note =
    viewer.accountType === "GAMENET_OWNER" ? t.ownerNote : t.playerNote;

  return (
    <div className={styles.page}>
      <div className={styles.bar}>
        <Link href="/" aria-label="GameNex">
          <Logo />
        </Link>
        <form action={logoutAction}>
          <button type="submit" className="btn btn-ghost">
            {t.logout}
          </button>
        </form>
      </div>

      <div className={styles.card}>
        <h1>
          {t.welcome} {viewer.firstName}
        </h1>
        <p className={styles.muted}>
          {t.accountType}: {t.types[viewer.accountType]}
        </p>
        <p className={styles.muted}>{note}</p>
      </div>
    </div>
  );
}