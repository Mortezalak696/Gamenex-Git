
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import StatusBadge from "@/components/admin/StatusBadge";
import Pager from "@/components/admin/Pager";
import SubmitButton from "@/components/admin/SubmitButton";
import { setUserStatusAction } from "@/lib/actions/admin";
import { toEnglishDigits } from "@/lib/validation";
import {
  ACCOUNT_TYPE_LABEL,
  formatDate,
  formatDateTime,
  formatNumber,
  userStatus,
} from "@/lib/format";
import styles from "@/components/admin/admin.module.css";

const TYPES = ["GAMENET_OWNER", "PLAYER", "ADMIN"] as const;
const PAGE_SIZE = 20;

type Props = {
  searchParams: Promise<{ type?: string; q?: string; page?: string }>;
};

export default async function UsersPage({ searchParams }: Props) {
  const viewer = await requireAdmin("users.view");
  const canManageUsers = viewer.permissions.includes("users.block");
  const sp = await searchParams;

  const type = TYPES.find((t) => t === sp.type);
  const q = (sp.q ?? "").trim().slice(0, 60);
  const qDigits = toEnglishDigits(q);
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const where = {
    ...(type ? { accountType: type } : {}),
    ...(q
      ? {
          OR: [
            { firstName: { contains: q, mode: "insensitive" as const } },
            { lastName: { contains: q, mode: "insensitive" as const } },
            { email: { contains: qDigits.toLowerCase() } },
            { phone: { contains: qDigits } },
          ],
        }
      : {}),
  };

  const [total, users, grouped] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        phone: true,
        email: true,
        accountType: true,
        status: true,
        createdAt: true,
        lastLoginAt: true,
      },
    }),
    prisma.user.groupBy({ by: ["accountType"], _count: { _all: true } }),
  ]);

  const counts = new Map(grouped.map((g) => [g.accountType as string, g._count._all]));
  const all = grouped.reduce((sum, g) => sum + g._count._all, 0);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const tabHref = (value?: string) => {
    const query = new URLSearchParams();
    if (value) query.set("type", value);
    if (q) query.set("q", q);
    const qs = query.toString();
    return qs ? `/admin/users?${qs}` : "/admin/users";
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>کاربران</h1>
          <p className={styles.pageDesc}>مشاهده، جستجو و مدیریت وضعیت حساب‌ها</p>
        </div>
      </div>

      <div className={styles.tabs}>
        <Link href={tabHref()} className={`${styles.tab} ${!type ? styles.tabActive : ""}`}>
          همه <span className={styles.tabCount}>{formatNumber(all)}</span>
        </Link>
        {TYPES.map((t) => (
          <Link
            key={t}
            href={tabHref(t)}
            className={`${styles.tab} ${type === t ? styles.tabActive : ""}`}
          >
            {ACCOUNT_TYPE_LABEL[t]}
            <span className={styles.tabCount}>{formatNumber(counts.get(t) ?? 0)}</span>
          </Link>
        ))}
      </div>

      <form className={styles.search} action="/admin/users">
        {type && <input type="hidden" name="type" value={type} />}
        <input
          name="q"
          defaultValue={q}
          placeholder="جستجوی نام، موبایل یا ایمیل"
          className={`${styles.input} ${styles.searchInput}`}
        />
        <button type="submit" className="btn btn-ghost">
          جستجو
        </button>
      </form>

      {users.length === 0 ? (
        <div className={`${styles.panel} ${styles.empty}`}>کاربری پیدا نشد.</div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>کاربر</th>
                <th>نوع حساب</th>
                <th>تماس</th>
                <th>وضعیت</th>
                <th>تاریخ عضویت</th>
                <th>آخرین ورود</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const st = userStatus(u.status);
                const canAct =
                  canManageUsers &&
                  u.accountType !== "ADMIN" &&
                  u.id !== viewer.id;

                return (
                  <tr key={u.id}>
                    <td className={styles.cellMain}>
                      {u.firstName} {u.lastName}
                    </td>
                    <td>
                      <StatusBadge label={ACCOUNT_TYPE_LABEL[u.accountType]} tone="muted" />
                    </td>
                    <td>
                      <div className={styles.ltr}>{u.phone}</div>
                      <div className={`${styles.cellSub} ${styles.ltr}`}>{u.email}</div>
                    </td>
                    <td>
                      <StatusBadge label={st.label} tone={st.tone} />
                    </td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td>{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "—"}</td>
                    <td>
                      {canAct && (
                        <form action={setUserStatusAction} className={styles.inlineForm}>
                          <input type="hidden" name="userId" value={u.id} />
                          <input
                            type="hidden"
                            name="status"
                            value={u.status === "ACTIVE" ? "BLOCKED" : "ACTIVE"}
                          />
                          <SubmitButton
                            className={
                              u.status === "ACTIVE"
                                ? `btn ${styles.btnDanger} ${styles.btnSm}`
                                : `btn btn-ghost ${styles.btnSm}`
                            }
                          >
                            {u.status === "ACTIVE" ? "مسدود کردن" : "آزاد کردن"}
                          </SubmitButton>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pager
        basePath="/admin/users"
        params={{ type, q: q || undefined }}
        page={page}
        pages={pages}
      />
    </div>
  );
}
