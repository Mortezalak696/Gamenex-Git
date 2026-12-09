import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Database,
  Gamepad2,
  Languages,
  Lock,
  MonitorSmartphone,
  Package,
  Play,
  Server,
  ShieldCheck,
  Timer,
  TrendingUp,
  UserCog,
  Users,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { getPrefs } from "@/lib/prefs-server";
import { dictionaries } from "@/lib/i18n";
import styles from "./page.module.css";

const TRUST_ICONS: LucideIcon[] = [Server, Database, Languages, MonitorSmartphone];
const WHY_ICONS: LucideIcon[] = [ShieldCheck, Zap, Lock];
const FEATURE_ICONS: LucideIcon[] = [
  Gamepad2,
  Timer,
  Users,
  CalendarDays,
  Package,
  Wallet,
  UserCog,
  TrendingUp,
];

export default async function HomePage() {
  const { locale } = await getPrefs();
  const t = dictionaries[locale];
  const Arrow = locale === "fa" ? ArrowLeft : ArrowRight;
  const fmt = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US");
  const zero = fmt.format(0);

  return (
    <>
      <section className={styles.hero}>
        <div
          className={styles.heroBg}
          style={{ backgroundImage: "url(/images/hero.jpg)" }}
        />
        <div className={styles.heroShade} />

        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroText}>
            <span className={styles.pill}>
              <Gamepad2 size={16} /> {t.hero.badge}
            </span>
            <h1 className={styles.title}>
              {t.hero.titleBefore}
              <span className={styles.hl}>{t.hero.titleHighlight}</span>
              {t.hero.titleAfter}
            </h1>
            <p className={styles.lead}>{t.hero.lead}</p>
            <div className={styles.ctas}>
              <Link href="/register" className="btn btn-primary">
                {t.hero.primary} <Arrow size={18} />
              </Link>
              <Link href="/#features" className="btn btn-onimage">
                {t.hero.secondary}
              </Link>
            </div>
          </div>
        </div>

        <div className={`container ${styles.trustWrap}`}>
          <ul className={`glass ${styles.trust}`}>
            {t.trust.map((item, i) => {
              const Icon = TRUST_ICONS[i];
              return (
                <li key={item.title} className={styles.trustItem}>
                  <span className={styles.trustIcon}>
                    <Icon size={20} />
                  </span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className={`container ${styles.section}`}>
        <header className={styles.head}>
          <span className={styles.eyebrow}>{t.why.eyebrow}</span>
          <h2>{t.why.title}</h2>
          <p>{t.why.text}</p>
        </header>
        <div className={styles.cards3}>
          {t.why.items.map((item, i) => {
            const Icon = WHY_ICONS[i];
            return (
              <article key={item.title} className={styles.card}>
                <span className={styles.icon}>
                  <Icon size={22} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section id="features" className={`container ${styles.section}`}>
        <header className={styles.head}>
          <span className={styles.eyebrow}>{t.features.eyebrow}</span>
          <h2>{t.features.title}</h2>
          <p>{t.features.text}</p>
        </header>
        <div className={styles.featGrid}>
          {t.features.items.map((item, i) => {
            const Icon = FEATURE_ICONS[i];
            return (
              <article key={item.title} className={styles.feat}>
                <span className={styles.icon}>
                  <Icon size={22} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section id="learn" className={`container ${styles.section}`}>
        <header className={styles.head}>
          <span className={styles.eyebrow}>{t.learn.eyebrow}</span>
          <h2>{t.learn.title}</h2>
          <p>{t.learn.text}</p>
        </header>
        <div className={styles.lessons}>
          {t.learn.items.map((item) => (
            <article key={item.title} className={styles.lesson}>
              <div className={styles.thumb}>
                <span className={styles.play}>
                  <Play size={22} />
                </span>
                <span className={styles.soon}>{t.learn.soon}</span>
              </div>
              <div className={styles.lBody}>
                <small>{item.tag}</small>
                <h3>{item.title}</h3>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={`container ${styles.section}`}>
        <header className={styles.head}>
          <span className={styles.eyebrow}>{t.steps.eyebrow}</span>
          <h2>{t.steps.title}</h2>
        </header>
        <div className={styles.cards3}>
          {t.steps.items.map((item, i) => (
            <article key={item.title} className={styles.card}>
              <span className={styles.num}>{`${zero}${fmt.format(i + 1)}`}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="pricing" className={`container ${styles.section}`}>
        <header className={styles.head}>
          <span className={styles.eyebrow}>{t.plans.eyebrow}</span>
          <h2>{t.plans.title}</h2>
          <p>{t.plans.text}</p>
        </header>
        <div className={styles.cards3}>
          {t.plans.items.map((plan) => (
            <article key={plan.name} className={styles.plan}>
              <h3>{plan.name}</h3>
              <span className={styles.days}>{plan.days}</span>
              <div className={styles.price}>{t.plans.price}</div>
              <Link href="/register" className="btn btn-ghost">
                {t.plans.cta}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="about" className={`container ${styles.section}`}>
        <div className={styles.aboutBox}>
          <div>
            <span className={styles.eyebrow}>{t.about.eyebrow}</span>
            <h2>{t.about.title}</h2>
          </div>
          <p>{t.about.text}</p>
        </div>
      </section>

      <section id="faq" className={`container ${styles.section}`}>
        <header className={styles.head}>
          <span className={styles.eyebrow}>{t.faq.eyebrow}</span>
          <h2>{t.faq.title}</h2>
        </header>
        <div className={styles.faq}>
          {t.faq.items.map((item) => (
            <details key={item.q} className={styles.qa}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={`container ${styles.section}`}>
        <div className={styles.cta}>
          <div>
            <h2>{t.cta.title}</h2>
            <p>{t.cta.text}</p>
          </div>
          <Link href="/register" className="btn btn-primary">
            {t.cta.button} <Arrow size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}