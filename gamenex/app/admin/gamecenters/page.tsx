
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import StatusBadge from "@/components/admin/StatusBadge";
import Pager from "@/components/admin/Pager";
import { formatDateTime, formatNumber } from "@/lib/format";
import styles from "@/components/admin/admin.module.css";

const PAGE_SIZE = 20;

type Props = {
  searchParams: Promise<{
    status?: string;
    q?: string;
    page?: string;
  }>;
};

const STATUSES = [
  "NOT_SUBMITTED",
  "PENDING",
  "APPROVED",
  "REJECTED",
] as const;

const STATUS_LABELS: Record<string, string> = {
  NOT_SUBMITTED: "ارسال نشده",
  PENDING: "در انتظار بررسی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
};

function getTone(status: string) {
  if (status === "APPROVED") return "ok" as const;
  if (status === "REJECTED") return "danger" as const;
  if (status === "PENDING") return "info" as const;
  return "muted" as const;
}

export default async function GameCentersPage({ searchParams }: Props) {
  await requireAdmin("gamecenters.view");

  const sp = await searchParams;
  const status = STATUSES.find((item) => item === sp.status);
  const q = (sp.q ?? "").trim().slice(0, 80);
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const where = {
    ...(status ? { adminReviewStatus: status } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { city: { contains: q, mode: "insensitive" as const } },
            { province: { contains: q, mode: "insensitive" as const } },
            { phone: { contains: q } },
          ],
        }
      : {}),
  };

  const [total, centers, grouped] = await Promise.all([
    prisma.gameCenter.count({ where }),
    prisma.gameCenter.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        name: true,
        phone: true,
        province: true,
        city: true,
        deviceCount: true,
        adminReviewStatus: true,
        ownerApprovalStatus: true,
        createdAt: true,
        createdBy: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    }),
    prisma.gameCenter.groupBy({
      by: ["adminReviewStatus"],
      _count: { _all: true },
    }),
  ]);

  const counts = new Map(
    grouped.map((item) => [
      item.adminReviewStatus,
      item._count._all,
    ])
  );

  const allCount = grouped.reduce(
    (sum, item) => sum + item._count._all,
    0
  );

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const statusHref = (value?: string) => {
    const params = new URLSearchParams();

    if (value) params.set("status", value);
    if (q) params.set("q", q);

    const query = params.toString();
    return query ? `/admin/gamecenters?${query}` : "/admin/gamecenters";
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>گیم‌نت‌ها</h1>
          <p className={styles.pageDesc}>
            مشاهده و بررسی درخواست‌های ثبت گیم‌نت
          </p>
        </div>
      </div>

      <div className={styles.tabs}>
        <Link
          href={statusHref()}
          className={`${styles.tab} ${!status ? styles.tabActive : ""}`}
        >
          همه
          <span className={styles.tabCount}>
            {formatNumber(allCount)}
          </span>
        </Link>

        {STATUSES.map((item) => (
          <Link
            key={item}
            href={statusHref(item)}
            className={`${styles.tab} ${
              status === item ? styles.tabActive : ""
            }`}
          >
            {STATUS_LABELS[item]}
            <span className={styles.tabCount}>
              {formatNumber(counts.get(item) ?? 0)}
            </span>
          </Link>
        ))}
      </div>

      <form className={styles.search} action="/admin/gamecenters">
        {status && (
          <input type="hidden" name="status" value={status} />
        )}

        <input
          name="q"
          defaultValue={q}
          placeholder="جستجوی نام گیم‌نت، شهر، استان یا تلفن"
          className={`${styles.input} ${styles.searchInput}`}
        />

        <button type="submit" className="btn btn-ghost">
          جستجو
        </button>
      </form>

      {centers.length === 0 ? (
        <div className={`${styles.panel} ${styles.empty}`}>
          گیم‌نتی پیدا نشد.
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>نام گیم‌نت</th>
                <th>ثبت‌کننده</th>
                <th>شهر</th>
                <th>تعداد دستگاه</th>
                <th>بررسی مدیر</th>
                <th>تأیید مالک</th>
                <th>تاریخ ثبت</th>
                <th />
              </tr>
            </thead>

            <tbody>
              {centers.map((center) => (
                <tr key={center.id}>
                  <td className={styles.cellMain}>
                    {center.name}
                  </td>

                  <td>
                    {center.createdBy.firstName}{" "}
                    {center.createdBy.lastName}
                  </td>

                  <td>
                    {center.province}، {center.city}
                  </td>

                  <td>{formatNumber(center.deviceCount)}</td>

                  <td>
                    <StatusBadge
                      label={
                        STATUS_LABELS[center.adminReviewStatus] ??
                        center.adminReviewStatus
                      }
                      tone={getTone(center.adminReviewStatus)}
                    />
                  </td>

                  <td>
                    <StatusBadge
                      label={
                        center.ownerApprovalStatus === "NOT_REQUIRED"
                          ? "نیازی نیست"
                          : center.ownerApprovalStatus === "PENDING"
                            ? "در انتظار"
                            : center.ownerApprovalStatus === "APPROVED"
                              ? "تأیید شده"
                              : center.ownerApprovalStatus === "REJECTED"
                                ? "رد شده"
                                : center.ownerApprovalStatus === "EXPIRED"
                                  ? "منقضی"
                                  : "لغو شده"
                      }
                      tone={getTone(center.ownerApprovalStatus)}
                    />
                  </td>

                  <td>{formatDateTime(center.createdAt)}</td>

                  <td>
                    <Link
                      href={`/admin/gamecenters/${center.id}`}
                      className={`btn btn-ghost ${styles.btnSm}`}
                    >
                      مشاهده
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pager
        basePath="/admin/gamecenters"
        params={{
          status,
          q: q || undefined,
        }}
        page={page}
        pages={pages}
      />
    </div>
  );
}
