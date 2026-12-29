
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Clock,
  Gamepad2,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import StatusBadge from "@/components/admin/StatusBadge";
import { auditLabel, dayKey } from "@/lib/format";
import {
  formatAdminDate,
  formatAdminDateTime,
  formatAdminNumber,
  getAdminLocale,
  getAdminMessages,
} from "@/lib/admin-i18n";
import styles from "@/components/admin/admin.module.css";

function Stat({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className={styles.stat}>
      <span className={styles.statIcon}>
        <Icon size={22} />
      </span>
      <div>
        <div className={styles.statLabel}>{label}</div>
        <div className={styles.statValue}>{value}</div>
        {hint && <div className={styles.statHint}>{hint}</div>}
      </div>
    </div>
  );
}

function accountTypeLabel(type: string, locale: "fa" | "en") {
  const labels = {
    fa: {
      PLAYER: "بازیکن",
      GAMENET_OWNER: "صاحب گیم‌نت",
      ADMIN: "مدیر",
    },
    en: {
      PLAYER: "Player",
      GAMENET_OWNER: "Gaming center owner",
      ADMIN: "Administrator",
    },
  };

  return labels[locale][type as keyof typeof labels.fa] ?? type;
}

function activityLabel(action: string, locale: "fa" | "en") {
  if (locale === "fa") return auditLabel(action);

  return action
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function AdminDashboardPage() {
  const viewer = await requireAdmin("dashboard.view");
  const locale = await getAdminLocale();
  const t = getAdminMessages(locale);
  const isFa = locale === "fa";

  const canViewUsers = viewer.permissions.includes("users.view");
  const canViewCenters = viewer.permissions.includes("gamecenters.view");
  const canViewSubscriptions = viewer.permissions.includes("subscriptions.view");
  const canViewAudit = viewer.permissions.includes("audit.view");

  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    players,
    owners,
    centersTotal,
    pendingCount,
    activeSubs,
    recent,
    recentUsers,
    pendingList,
    logs,
  ] = await Promise.all([
    canViewUsers
      ? prisma.user.count({ where: { accountType: "PLAYER" } })
      : Promise.resolve(0),

    canViewUsers
      ? prisma.user.count({ where: { accountType: "GAMENET_OWNER" } })
      : Promise.resolve(0),

    canViewCenters
      ? prisma.gameCenter.count()
      : Promise.resolve(0),

    canViewCenters
      ? prisma.gameCenter.count({
          where: { adminReviewStatus: "PENDING" },
        })
      : Promise.resolve(0),

    canViewSubscriptions
      ? prisma.subscription.count({ where: { status: "ACTIVE" } })
      : Promise.resolve(0),

    canViewUsers
      ? prisma.user.findMany({
          where: {
            createdAt: { gte: weekAgo },
            accountType: { not: "ADMIN" },
          },
          select: { createdAt: true },
        })
      : Promise.resolve([]),

    canViewUsers
      ? prisma.user.findMany({
          where: { accountType: { not: "ADMIN" } },
          orderBy: { createdAt: "desc" },
          take: 6,
          select: {
            id: true,
            firstName: true,
            lastName: true,
            accountType: true,
            createdAt: true,
          },
        })
      : Promise.resolve([]),

    canViewCenters
      ? prisma.gameCenter.findMany({
          where: { adminReviewStatus: "PENDING" },
          orderBy: { createdAt: "asc" },
          take: 5,
          select: {
            id: true,
            name: true,
            city: true,
            createdAt: true,
          },
        })
      : Promise.resolve([]),

    canViewAudit
      ? prisma.auditLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 6,
          include: {
            actor: {
              select: { firstName: true, lastName: true },
            },
          },
        })
      : Promise.resolve([]),
  ]);

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getTime() - (6 - i) * 24 * 60 * 60 * 1000);

    return {
      key: dayKey(date),
      label: new Intl.DateTimeFormat(
        isFa ? "fa-IR" : "en-US",
        {
          weekday: "short",
          timeZone: "Asia/Tehran",
        },
      ).format(date),
      count: 0,
    };
  });

  for (const user of recent) {
    const slot = days.find((day) => day.key === dayKey(user.createdAt));
    if (slot) slot.count += 1;
  }

  const max = Math.max(1, ...days.map((day) => day.count));
  const todayLabel = formatAdminDate(now, locale);

  const pendingMessage =
    pendingCount > 0
      ? isFa
        ? `${formatAdminNumber(pendingCount, locale)} درخواست گیم‌نت منتظر بررسی است.`
        : `${formatAdminNumber(pendingCount, locale)} gaming center ${pendingCount === 1 ? "request is" : "requests are"} awaiting review.`
      : t.dashboard.noPendingRequests;

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div>
          <h1 className={styles.heroTitle}>
            {t.dashboard.greeting} {viewer.firstName}
          </h1>

          <p className={styles.heroText}>
            {canViewCenters ? pendingMessage : t.dashboard.welcome}
          </p>

          <div className={styles.heroDate}>{todayLabel}</div>
        </div>

        {canViewCenters && (
          <Link
            href={
              pendingCount > 0
                ? "/admin/gamecenters?status=PENDING"
                : "/admin/gamecenters"
            }
            className={styles.heroBtn}
          >
            {pendingCount > 0
              ? t.dashboard.reviewRequests
              : t.dashboard.viewGameCenters}
            {isFa ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
          </Link>
        )}
      </section>

      <div className={styles.statGrid}>
        {canViewUsers && (
          <>
            <Stat
              icon={Users}
              label={t.dashboard.owners}
              value={formatAdminNumber(owners, locale)}
            />
            <Stat
              icon={Gamepad2}
              label={t.dashboard.players}
              value={formatAdminNumber(players, locale)}
            />
          </>
        )}

        {canViewCenters && (
          <>
            <Stat
              icon={Store}
              label={t.dashboard.registeredCenters}
              value={formatAdminNumber(centersTotal, locale)}
            />
            <Stat
              icon={Clock}
              label={t.dashboard.waitingReview}
              value={formatAdminNumber(pendingCount, locale)}
              hint={
                pendingCount > 0
                  ? t.dashboard.needsReview
                  : t.dashboard.emptyQueue
              }
            />
          </>
        )}

        {canViewSubscriptions && (
          <Stat
            icon={BadgeCheck}
            label={t.dashboard.activeSubscriptions}
            value={formatAdminNumber(activeSubs, locale)}
          />
        )}
      </div>

      <div className={styles.grid2}>
        {canViewUsers && (
          <>
            <section className={styles.panel}>
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>
                  {t.dashboard.registrationsLast7Days}
                </h2>
              </div>

              <div className={styles.chart}>
                {days.map((day) => (
                  <div key={day.key} className={styles.barCol}>
                    <span className={styles.barValue}>
                      {formatAdminNumber(day.count, locale)}
                    </span>

                    <div className={styles.barTrack}>
                      <div
                        className={styles.barFill}
                        style={{
                          height: `${(day.count / max) * 100}%`,
                        }}
                      />
                    </div>

                    <span className={styles.barLabel}>{day.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>
                  {t.dashboard.latestUsers}
                </h2>

                <Link href="/admin/users" className={styles.panelLink}>
                  {t.common.all}
                </Link>
              </div>

              {recentUsers.length === 0 ? (
                <div className={styles.empty}>
                  {t.dashboard.noUsers}
                </div>
              ) : (
                <ul className={styles.list}>
                  {recentUsers.map((user) => (
                    <li key={user.id} className={styles.listItem}>
                      <div>
                        <div className={styles.listMain}>
                          {user.firstName} {user.lastName}
                        </div>

                        <div className={styles.listSub}>
                          {formatAdminDateTime(user.createdAt, locale)}
                        </div>
                      </div>

                      <StatusBadge
                        label={accountTypeLabel(user.accountType, locale)}
                        tone="muted"
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}

        {canViewCenters && (
          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <h2 className={styles.panelTitle}>
                {t.dashboard.gameCenterQueue}
              </h2>

              <Link
                href="/admin/gamecenters?status=PENDING"
                className={styles.panelLink}
              >
                {t.common.all}
              </Link>
            </div>

            {pendingList.length === 0 ? (
              <div className={styles.empty}>
                {t.dashboard.noPendingCenters}
              </div>
            ) : (
              <ul className={styles.list}>
                {pendingList.map((center) => (
                  <li key={center.id} className={styles.listItem}>
                    <div>
                      <div className={styles.listMain}>{center.name}</div>

                      <div className={styles.listSub}>
                        {center.city} ·{" "}
                        {formatAdminDateTime(center.createdAt, locale)}
                      </div>
                    </div>

                    <Link
                      href={`/admin/gamecenters/${center.id}`}
                      className={`btn btn-ghost ${styles.btnSm}`}
                    >
                      {t.common.review}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {canViewAudit && (
          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <h2 className={styles.panelTitle}>
                {t.dashboard.latestActivities}
              </h2>

              <Link href="/admin/audit" className={styles.panelLink}>
                {t.common.all}
              </Link>
            </div>

            {logs.length === 0 ? (
              <div className={styles.empty}>
                {t.dashboard.noActivities}
              </div>
            ) : (
              <ul className={styles.list}>
                {logs.map((log) => (
                  <li key={log.id} className={styles.listItem}>
                    <div>
                      <div className={styles.listMain}>
                        {activityLabel(log.action, locale)}
                      </div>

                      <div className={styles.listSub}>
                        {log.actor
                          ? `${log.actor.firstName} ${log.actor.lastName}`
                          : t.common.system}
                      </div>
                    </div>

                    <span className={styles.listSub}>
                      {formatAdminDateTime(log.createdAt, locale)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
