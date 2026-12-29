import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Pager from "@/components/admin/Pager";
import {
  formatAdminDateTime,
  getAdminLocale,
  getAdminMessages,
} from "@/lib/admin-i18n";
import styles from "@/components/admin/admin.module.css";

const PAGE_SIZE = 30;

type Props = {
  searchParams: Promise<{ page?: string }>;
};

export default async function AuditPage({ searchParams }: Props) {
  await requireAdmin("audit.view");

  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const locale = await getAdminLocale();
  const isFa = locale === "fa";
  const t = getAdminMessages(locale);

  const labels = {
    title: isFa ? "گزارش فعالیت‌ها" : "Activity log",
    description: isFa
      ? "ثبت تغییرناپذیر کارهای مهم کاربران و مدیران"
      : "Immutable record of important user and administrator actions",
    exportExcel: isFa ? "دانلود خروجی اکسل" : "Export to Excel",
    noLogs: isFa ? "فعالیتی ثبت نشده است." : "No activity has been recorded.",
    time: isFa ? "زمان" : "Time",
    actor: isFa ? "انجام‌دهنده" : "Performed by",
    event: isFa ? "رخداد" : "Event",
    relatedTo: isFa ? "مربوط به" : "Related to",
    ip: "IP",
    details: isFa ? "جزئیات" : "Details",
  };

  const [total, logs] = await Promise.all([
    prisma.auditLog.count(),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        actor: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        gameCenter: {
          select: {
            name: true,
          },
        },
      },
    }),
  ]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className={styles.page} dir={isFa ? "rtl" : "ltr"}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>{labels.title}</h1>
          <p className={styles.pageDesc}>{labels.description}</p>
        </div>

        <Link
          href="/api/admin/audit/export"
          className={styles.pagerLink}
        >
          {labels.exportExcel}
        </Link>
      </div>

      {logs.length === 0 ? (
        <div className={`${styles.panel} ${styles.empty}`}>
          {labels.noLogs}
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{labels.time}</th>
                <th>{labels.actor}</th>
                <th>{labels.event}</th>
                <th>{labels.relatedTo}</th>
                <th>{labels.ip}</th>
                <th>{labels.details}</th>
              </tr>
            </thead>

            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{formatAdminDateTime(log.createdAt, locale)}</td>

                  <td>
                    {log.actor
                      ? `${log.actor.firstName} ${log.actor.lastName}`
                      : t.common.system}
                  </td>

                  <td className={styles.cellMain}>
                    {t.auditActions[
                      log.action as keyof typeof t.auditActions
                    ] ?? log.action}
                  </td>

                  <td>
                    {log.gameCenter?.name ?? log.entity ?? "—"}
                  </td>

                  <td className={styles.ltr}>
                    {log.ip ?? "—"}
                  </td>

                  <td className={`${styles.cellSub} ${styles.ltr}`}>
                    {log.meta
                      ? JSON.stringify(log.meta).slice(0, 120)
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pager
        basePath="/admin/audit"
        params={{}}
        page={page}
        pages={pages}
      />
    </div>
  );
}