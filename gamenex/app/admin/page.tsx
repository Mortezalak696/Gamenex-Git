
import Link from "next/link";
import {
  ArrowLeft,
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
import {
  ACCOUNT_TYPE_LABEL,
  auditLabel,
  dayKey,
  formatDateTime,
  formatNumber,
  weekdayLabel,
} from "@/lib/format";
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

export default async function AdminDashboardPage() {
  const viewer = await requireAdmin("dashboard.view");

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
      label: weekdayLabel(date),
      count: 0,
    };
  });

  for (const u of recent) {
    const slot = days.find((d) => d.key === dayKey(u.createdAt));
    if (slot) slot.count += 1;
  }

  const max = Math.max(1, ...days.map((d) => d.count));

  const todayLabel = new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "full",
    timeZone: "Asia/Tehran",
  }).format(now);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div>
          <h1 className={styles.heroTitle}>
            سلام {viewer.firstName}
          </h1>
          <p className={styles.heroText}>
            {canViewCenters
              ? pendingCount > 0
                ? `${formatNumber(pendingCount)} درخواست گیم‌نت منتظر بررسی است.`
                : "درخواستی در صف بررسی نیست."
              :  "به پنل مدیریت گیمر کلاب خوش آمدید."}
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
              ? "بررسی درخواست‌ها"
              : "مشاهده گیم‌نت‌ها"}
            <ArrowLeft size={18} />
          </Link>
        )}
      </section>

      <div className={styles.statGrid}>
        {canViewUsers && (
          <>
            <Stat
              icon={Users}
              label="صاحبان گیم‌نت"
              value={formatNumber(owners)}
            />
            <Stat
              icon={Gamepad2}
              label="بازیکنان"
              value={formatNumber(players)}
            />
          </>
        )}

        {canViewCenters && (
          <>
            <Stat
              icon={Store}
              label="گیم‌نت‌های ثبت‌شده"
              value={formatNumber(centersTotal)}
            />
            <Stat
              icon={Clock}
              label="در انتظار بررسی"
              value={formatNumber(pendingCount)}
              hint={pendingCount > 0 ? "نیاز به بررسی" : "صف خالی است"}
            />
          </>
        )}

        {canViewSubscriptions && (
          <Stat
            icon={BadgeCheck}
            label="اشتراک فعال"
            value={formatNumber(activeSubs)}
          />
        )}
      </div>

      <div className={styles.grid2}>
        {canViewUsers && (
          <>
            <section className={styles.panel}>
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>
                  ثبت‌نام‌های ۷ روز اخیر
                </h2>
              </div>

              <div className={styles.chart}>
                {days.map((d) => (
                  <div key={d.key} className={styles.barCol}>
                    <span className={styles.barValue}>
                      {formatNumber(d.count)}
                    </span>
                    <div className={styles.barTrack}>
                      <div
                        className={styles.barFill}
                        style={{
                          height: `${(d.count / max) * 100}%`,
                        }}
                      />
                    </div>
                    <span className={styles.barLabel}>{d.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>آخرین کاربران</h2>
                <Link href="/admin/users" className={styles.panelLink}>
                  همه
                </Link>
              </div>

              {recentUsers.length === 0 ? (
                <div className={styles.empty}>
                  هنوز کاربری ثبت‌نام نکرده است.
                </div>
              ) : (
                <ul className={styles.list}>
                  {recentUsers.map((u) => (
                    <li key={u.id} className={styles.listItem}>
                      <div>
                        <div className={styles.listMain}>
                          {u.firstName} {u.lastName}
                        </div>
                        <div className={styles.listSub}>
                          {formatDateTime(u.createdAt)}
                        </div>
                      </div>
                      <StatusBadge
                        label={ACCOUNT_TYPE_LABEL[u.accountType]}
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
                صف بررسی گیم‌نت‌ها
              </h2>
              <Link
                href="/admin/gamecenters?status=PENDING"
                className={styles.panelLink}
              >
                همه
              </Link>
            </div>

            {pendingList.length === 0 ? (
              <div className={styles.empty}>
                درخواستی در انتظار بررسی نیست.
              </div>
            ) : (
              <ul className={styles.list}>
                {pendingList.map((c) => (
                  <li key={c.id} className={styles.listItem}>
                    <div>
                      <div className={styles.listMain}>{c.name}</div>
                      <div className={styles.listSub}>
                        {c.city} · {formatDateTime(c.createdAt)}
                      </div>
                    </div>
                    <Link
                      href={`/admin/gamecenters/${c.id}`}
                      className={`btn btn-ghost ${styles.btnSm}`}
                    >
                      بررسی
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
              <h2 className={styles.panelTitle}>آخرین فعالیت‌ها</h2>
              <Link href="/admin/audit" className={styles.panelLink}>
                همه
              </Link>
            </div>

            {logs.length === 0 ? (
              <div className={styles.empty}>
                فعالیتی ثبت نشده است.
              </div>
            ) : (
              <ul className={styles.list}>
                {logs.map((l) => (
                  <li key={l.id} className={styles.listItem}>
                    <div>
                      <div className={styles.listMain}>
                        {auditLabel(l.action)}
                      </div>
                      <div className={styles.listSub}>
                        {l.actor
                          ? `${l.actor.firstName} ${l.actor.lastName}`
                          : "سیستم"}
                      </div>
                    </div>
                    <span className={styles.listSub}>
                      {formatDateTime(l.createdAt)}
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
