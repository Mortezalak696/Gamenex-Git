import Link from "next/link";
import { redirect } from "next/navigation";
import { Gamepad2, Store } from "lucide-react";
import { getViewer } from "@/lib/auth";
import { getPrefs } from "@/lib/prefs-server";
import { authDict } from "@/lib/i18n-auth";
import styles from "@/components/auth/auth.module.css";

export default async function RegisterChooserPage() {
  const viewer = await getViewer();
  if (viewer) {
    redirect(viewer.accountType === "ADMIN" ? "/admin" : "/dashboard");
  }
  const { locale } = await getPrefs();
  const t = authDict[locale].chooser;

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>{t.title}</h1>
      <p className={styles.subtitle}>{t.subtitle}</p>

      <div className={styles.choices}>
        <Link href="/register/owner" className={styles.choice}>
          <span className={styles.iconBox}>
            <Store size={24} />
          </span>
          <div>
            <h2>{t.ownerTitle}</h2>
            <p>{t.ownerText}</p>
          </div>
        </Link>

        <Link href="/register/player" className={styles.choice}>
          <span className={styles.iconBox}>
            <Gamepad2 size={24} />
          </span>
          <div>
            <h2>{t.playerTitle}</h2>
            <p>{t.playerText}</p>
          </div>
        </Link>
      </div>

      <p className={styles.foot}>
        {t.haveAccount} <Link href="/login">{t.login}</Link>
      </p>
    </div>
  );
}