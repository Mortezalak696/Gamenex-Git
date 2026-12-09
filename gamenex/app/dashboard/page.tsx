
import Link from "next/link";
import { redirect } from "next/navigation";
import Logo from "@/components/site/Logo";
import { requireViewer } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { prisma } from "@/lib/prisma";
import { getPrefs } from "@/lib/prefs-server";
import { authDict } from "@/lib/i18n-auth";
import { formatDateTime, formatNumber, gameCenterStatus } from "@/lib/format";
import styles from "@/components/shared/SimplePage.module.css";
import cards from "@/components/dashboard/GameCenterCards.module.css";

export default async function DashboardPage() {
  const viewer = await requireViewer();

  if (viewer.accountType === "ADMIN") {
    redirect("/admin");
  }

  const { locale } = await getPrefs();
  const t = authDict[locale].dashboard;

  const centers =
    viewer.accountType === "GAMENET_OWNER"
      ? await prisma.gameCenter.findMany({
          where: { createdById: viewer.id },
          orderBy: { createdAt: "desc" },
          include: {
            subscriptions: {
              orderBy: { createdAt: "desc" },
              take: 1,
              include: { plan: true },
            },
          },
        })
      : [];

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

        {viewer.accountType === "PLAYER" && (
          <p className={styles.muted}>{t.playerNote}</p>
        )}

        {viewer.accountType === "GAMENET_OWNER" && (
          <>
            <h2>گیم‌نت‌های من</h2>

            {centers.length === 0 ? (
              <div className={cards.empty}>
                هنوز گیم‌نتی ثبت نکرده‌اید.
              </div>
            ) : (
              <div className={cards.list}>
                {centers.map((center) => {
                  const status = gameCenterStatus(center.status);
                  const latestSubscription = center.subscriptions[0];

                  return (
                    <article key={center.id} className={cards.card}>
                      <div className={cards.cardHead}>
                        <h3 className={cards.name}>{center.name}</h3>
                        <span
                          className={`${cards.status} ${
                            cards[status.tone] ?? cards.muted
                          }`}
                        >
                          {status.label}
                        </span>
                      </div>

                      <div className={cards.meta}>
                        <span>{center.province}، {center.city}</span>
                        <span>
                          {formatNumber(center.deviceCount)} دستگاه
                        </span>
                        <span>
                          ثبت: {formatDateTime(center.createdAt)}
                        </span>
                      </div>

                      {center.rejectionReason && (
                        <p className={cards.reason}>
                          دلیل رد درخواست: {center.rejectionReason}
                        </p>
                      )}

                      {latestSubscription && (
                        <p className={styles.muted}>
                          اشتراک: {latestSubscription.plan.name}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            <div className={cards.actions}>
              <Link
                href="/dashboard/gamecenter/new"
                className="btn btn-primary"
              >
                ثبت گیم‌نت جدید
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
