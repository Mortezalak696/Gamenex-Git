import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "./Logo";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/prefs";
import styles from "./SiteFooter.module.css";

export default function SiteFooter({
  t,
  locale,
}: {
  t: Dictionary["footer"];
  locale: Locale;
}) {
  const year = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
    useGrouping: false,
  }).format(new Date().getFullYear());

  const socials = [
    { label: t.socials.telegram, href: "#" },
    { label: t.socials.instagram, href: "#" },
    { label: t.socials.aparat, href: "#" },
  ];

  return (
    <footer id="contact" className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.about}>
          <Logo />
          <p>{t.about}</p>
          <div className={styles.socials}>
            {socials.map((s) => (
              <a key={s.label} href={s.href} className={styles.social}>
                {s.label}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4>{t.linksTitle}</h4>
          <ul>
            <li><Link href="/">{t.links.home}</Link></li>
            <li><Link href="/#features">{t.links.features}</Link></li>
            <li><Link href="/#pricing">{t.links.pricing}</Link></li>
            <li><Link href="/#learn">{t.links.learn}</Link></li>
          </ul>
        </div>

        <div>
          <h4>{t.helpTitle}</h4>
          <ul>
            <li><Link href="/#faq">{t.help.faq}</Link></li>
            <li><Link href="/terms">{t.help.terms}</Link></li>
            <li><Link href="/privacy">{t.help.privacy}</Link></li>
            <li><Link href="/#about">{t.help.about}</Link></li>
          </ul>
        </div>

        <div>
          <h4>{t.contactTitle}</h4>
          <ul className={styles.contact}>
            <li><Mail size={16} /> <span dir="ltr">{t.contact.email}</span></li>
            <li><Phone size={16} /> <span dir="ltr">{t.contact.phone}</span></li>
            <li><MapPin size={16} /> {t.contact.address}</li>
          </ul>
        </div>
      </div>

      <div className={`container ${styles.badges}`}>
        <div className={styles.badge}>{t.badge1}</div>
        <div className={styles.badge}>{t.badge2}</div>
      </div>

      <div className={styles.copy}>
        <div className="container">
          {t.rights} | Gamer Club © {year}
        </div>
      </div>
    </footer>
  );
}