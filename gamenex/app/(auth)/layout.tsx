
import Link from "next/link";
import type { ReactNode } from "react";
import { Database, MonitorSmartphone, Server } from "lucide-react";
import Logo from "@/components/site/Logo";
import { getPrefs } from "@/lib/prefs-server";
import { dictionaries } from "@/lib/i18n";
import styles from "@/components/auth/auth.module.css";

const ICONS = [Server, Database, MonitorSmartphone];

export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { locale } = await getPrefs();
  const t = dictionaries[locale];

  return (
    <div className={styles.shell}>
      <aside className={styles.brand}>
        <Link href="/" aria-label="Gamer Club">
          <Logo />
        </Link>

        <div className={styles.brandBody}>
          <h2>
            {t.hero.titleBefore}
            <span className={styles.hl}>{t.hero.titleHighlight}</span>
            {t.hero.titleAfter}
          </h2>
          <p>{t.hero.lead}</p>
          <ul className={styles.points}>
            {t.trust.slice(0, 3).map((item, i) => {
              const Icon = ICONS[i];
              return (
                <li key={item.title}>
                  <span className={styles.pointIcon}>
                    <Icon size={20} />
                  </span>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.text}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div />
      </aside>

      <section className={styles.formSide}>
        <div className={styles.mobileTop}>
          <Link href="/" aria-label="Gamer Club">
            <Logo />
          </Link>
        </div>
        <div className={styles.center}>{children}</div>
      </section>
    </div>
  );
}
