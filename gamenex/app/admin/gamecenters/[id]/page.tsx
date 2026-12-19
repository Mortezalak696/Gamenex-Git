
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import StatusBadge from "@/components/admin/StatusBadge";
import ReviewActions from "@/components/admin/ReviewActions";
import {
  ACCOUNT_TYPE_LABEL,
  auditLabel,
  formatDateTime,
  formatNumber,
  gameCenterStatus,
} from "@/lib/format";
import styles from "@/components/admin/admin.module.css";

type Props = { params: Promise<{ id: string }> };

export default async function GameCenterDetailPage({ params }: Props) {
  const viewer = await requireAdmin("gamecenters.view");
  const { id } = await params;

  const canViewAudit = viewer.permissions.includes("audit.view");
  const canViewSubscriptions = viewer.permissions.includes("subscriptions.view");

  const center = await prisma.gameCenter.findUnique({
    where: { id },
    include: {
      createdBy: {
        select: {
          firstName: true,
          lastName: true,
          phone: true,
          email: true,
          accountType: true,
        },
      },
      subscriptions: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: {
          plan: { select: { name: true } },
        },
      },
    },
  });

  if (!center) notFound();

  const logs = canViewAudit
    ? await prisma.auditLog.findMany({
        where: { gameCenterId: id },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          actor: {
            select: { firstName: true, lastName: true },
          },
        },
      })
    : [];

  const st = gameCenterStatus(center.status);
  const sub = canViewSubscriptions ? center.subscriptions[0] : null;

  const rows: [string, React.ReactNode][] = [
    ["نام گیم‌نت", center.name],
    ["نام مالک یا مسئول", center.ownerName],
    [
      "تلفن",
      <span key="phone" className={styles.ltr}>
        {center.phone}
      </span>,
    ],
    ["استان و شهر", `${center.province}، ${center.city}`],
    ["آدرس", center.address],
    ["نوع مجموعه", center.type],
    ["تعداد دستگاه‌ها", formatNumber(center.deviceCount)],
    ["توضیحات", center.description ?? "—"],
    ["تاریخ ثبت", formatDateTime(center.createdAt)],
    [
      "تاریخ آخرین بررسی",
      center.reviewedAt
        ? formatDateTime(center.reviewedAt)
        : "—",
    ],
  ];

  if (canViewSubscriptions) {
    rows.push([
      "اشتراک",
      sub
        ? `${sub.plan.name} (${sub.status})`
        : "اشتراکی ثبت نشده است",
    ]);
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>{center.name}</h1>
          <p className={styles.pageDesc}>
            <Link
              href="/admin/gamecenters"
              className={styles.panelLink}
            >
              بازگشت به فهرست
            </Link>
          </p>
        </div>
        <StatusBadge label={st.label} tone={st.tone} />
      </div>

      <div className={styles.grid2}>
        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>اطلاعات گیم‌نت</h2>
          </div>

          <dl className={styles.kv}>
            {rows.map(([label, value]) => (
              <div key={label} className={styles.kvRow}>
                <dt className={styles.kvLabel}>{label}</dt>
                <dd className={styles.kvValue}>{value}</dd>
              </div>
            ))}

            {center.rejectionReason && (
              <div className={styles.kvRow}>
                <dt className={styles.kvLabel}>دلیل رد</dt>
                <dd className={styles.kvValue}>
                  {center.rejectionReason}
                </dd>
              </div>
            )}
          </dl>
        </section>

        <div className={styles.page}>
          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <h2 className={styles.panelTitle}>ثبت‌کننده</h2>
            </div>

            <dl className={styles.kv}>
              <div className={styles.kvRow}>
                <dt className={styles.kvLabel}>نام</dt>
                <dd className={styles.kvValue}>
                  {center.createdBy.firstName}{" "}
                  {center.createdBy.lastName}
                </dd>
              </div>

              <div className={styles.kvRow}>
                <dt className={styles.kvLabel}>نوع حساب</dt>
                <dd className={styles.kvValue}>
                  {ACCOUNT_TYPE_LABEL[center.createdBy.accountType]}
                </dd>
              </div>

              <div className={styles.kvRow}>
                <dt className={styles.kvLabel}>موبایل</dt>
                <dd className={`${styles.kvValue} ${styles.ltr}`}>
                  {center.createdBy.phone}
                </dd>
              </div>

              <div className={styles.kvRow}>
                <dt className={styles.kvLabel}>ایمیل</dt>
                <dd className={`${styles.kvValue} ${styles.ltr}`}>
                  {center.createdBy.email}
                </dd>
              </div>
            </dl>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <h2 className={styles.panelTitle}>عملیات</h2>
            </div>

            <ReviewActions
              id={center.id}
              status={center.status}
              canReview={viewer.permissions.includes("gamecenters.review")}
              canSuspend={viewer.permissions.includes("gamecenters.suspend")}
            />
          </section>

          {canViewAudit && (
            <section className={styles.panel}>
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>تاریخچه</h2>
              </div>

              {logs.length === 0 ? (
                <div className={styles.empty}>
                  رخدادی ثبت نشده است.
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
    </div>
  );
}
