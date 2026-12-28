```tsx
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Pager from "@/components/admin/Pager";
import { auditLabel, formatDateTime } from "@/lib/format";
import styles from "@/components/admin/admin.module.css";

const PAGE_SIZE = 30;

type Props = {
  searchParams: Promise<{ page?: string }>;
};

export default async function AuditPage({ searchParams }: Props) {
  await requireAdmin("audit.view");

  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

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
    <div className={styles.page}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>گزارش فعالیت‌ها</h1>
          <p className={styles.pageDesc}>
            ثبت تغییرناپذیر کارهای مهم کاربران و مدیران
          </p>
        </div>

        <Link
          href="/api/admin/audit/export"
          className={styles.pagerLink}
        >
          دانلود خروجی اکسل
        </Link>
      </div>

      {logs.length === 0 ? (
        <div className={`${styles.panel} ${styles.empty}`}>
          فعالیتی ثبت نشده است.
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>زمان</th>
                <th>انجام‌دهنده</th>
                <th>رخداد</th>
                <th>مربوط به</th>
                <th>IP</th>
                <th>جزئیات</th>
              </tr>
            </thead>

            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{formatDateTime(log.createdAt)}</td>

                  <td>
                    {log.actor
                      ? `${log.actor.firstName} ${log.actor.lastName}`
                      : "سیستم"}
                  </td>

                  <td className={styles.cellMain}>
                    {auditLabel(log.action)}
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
```