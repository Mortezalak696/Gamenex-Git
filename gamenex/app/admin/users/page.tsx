
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import StatusBadge from "@/components/admin/StatusBadge";
import Pager from "@/components/admin/Pager";
import SubmitButton from "@/components/admin/SubmitButton";
import { setUserStatusAction } from "@/lib/actions/admin";
import { toEnglishDigits } from "@/lib/validation";
import {
  formatAdminDate,
  formatAdminDateTime,
  formatAdminNumber,
  getAdminLocale,
} from "@/lib/admin-i18n";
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
  const locale = await getAdminLocale();
  const isFa = locale === "fa";

  const labels = {
    title: isFa ? "کاربران" : "Users",
    description: isFa
      ? "مشاهده، جستجو و مدیریت وضعیت حساب‌ها"
      : "View, search and manage account statuses",
    all: isFa ? "همه" : "All",
    searchPlaceholder: isFa
      ? "جستجوی نام، موبایل یا ایمیل"
      : "Search name, phone or email",
    search: isFa ? "جستجو" : "Search",
    noUsers: isFa ? "کاربری پیدا نشد." : "No users found.",
    user: isFa ? "کاربر" : "User",
    accountType: isFa ? "نوع حساب" : "Account type",
    contact: isFa ? "اطلاعات تماس" : "Contact",
    status: isFa ? "وضعیت" : "Status",
    joinedAt: isFa ? "تاریخ عضویت" : "Joined at",
    lastLogin: isFa ? "آخرین ورود" : "Last login",
    block: isFa ? "مسدود کردن" : "Block",
    unblock: isFa ? "آزاد کردن" : "Unblock",
    active: isFa ? "فعال" : "Active",
    blocked: isFa ? "مسدود" : "Blocked",
    types: {
      GAMENET_OWNER: isFa ? "صاحب گیم‌نت" : "Gaming center owner",
      PLAYER: isFa ? "بازیکن" : "Player",
      ADMIN: isFa ? "مدیر" : "Administrator",
    },
  };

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
    <div className={styles.page} dir={isFa ? "rtl" : "ltr"}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>{labels.title}</h1>
          <p className={styles.pageDesc}>{labels.description}</p>
        </div>
      </div>

      <div className={styles.tabs}>
        <Link
          href={tabHref()}
          className={`${styles.tab} ${!type ? styles.tabActive : ""}`}
        >
          {labels.all}
          <span className={styles.tabCount}>
            {formatAdminNumber(all, locale)}
          </span>
        </Link>

        {TYPES.map((t) => (
          <Link
            key={t}
            href={tabHref(t)}
            className={`${styles.tab} ${type === t ? styles.tabActive : ""}`}
          >
            {labels.types[t]}
            <span className={styles.tabCount}>
              {formatAdminNumber(counts.get(t) ?? 0, locale)}
            </span>
          </Link>
        ))}
      </div>

      <form className={styles.search} action="/admin/users">
        {type && <input type="hidden" name="type" value={type} />}
        <input
          name="q"
          defaultValue={q}
          placeholder={labels.searchPlaceholder}
          className={`${styles.input} ${styles.searchInput}`}
        />
        <button type="submit" className="btn btn-ghost">
          {labels.search}
        </button>
      </form>

      {users.length === 0 ? (
        <div className={`${styles.panel} ${styles.empty}`}>
          {labels.noUsers}
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{labels.user}</th>
                <th>{labels.accountType}</th>
                <th>{labels.contact}</th>
                <th>{labels.status}</th>
                <th>{labels.joinedAt}</th>
                <th>{labels.lastLogin}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isActive = u.status === "ACTIVE";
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
                      <StatusBadge
                        label={
                          labels.types[
                            u.accountType as keyof typeof labels.types
                          ] ?? u.accountType
                        }
                        tone="muted"
                      />
                    </td>
                    <td>
                      <div className={styles.ltr}>{u.phone}</div>
                      <div className={`${styles.cellSub} ${styles.ltr}`}>
                        {u.email}
                      </div>
                    </td>
                    <td>
                      <StatusBadge
                        label={isActive ? labels.active : labels.blocked}
                        tone={isActive ? "ok" : "danger"}
                      />
                    </td>
                    <td>{formatAdminDate(u.createdAt, locale)}</td>
                    <td>
                      {u.lastLoginAt
                        ? formatAdminDateTime(u.lastLoginAt, locale)
                        : "—"}
                    </td>
                    <td>
                      {canAct && (
                        <form
                          action={setUserStatusAction}
                          className={styles.inlineForm}
                        >
                          <input
                            type="hidden"
                            name="userId"
                            value={u.id}
                          />
                          <input
                            type="hidden"
                            name="status"
                            value={isActive ? "BLOCKED" : "ACTIVE"}
                          />
                          <SubmitButton
                            className={
                              isActive
                                ? `btn ${styles.btnDanger} ${styles.btnSm}`
                                : `btn btn-ghost ${styles.btnSm}`
                            }
                          >
                            {isActive ? labels.block : labels.unblock}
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
