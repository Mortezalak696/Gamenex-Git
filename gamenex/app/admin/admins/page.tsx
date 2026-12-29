
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminCreateForm from "@/components/admin/AdminCreateForm";
import StatusBadge from "@/components/admin/StatusBadge";
import SubmitButton from "@/components/admin/SubmitButton";
import {
  setAdminStatusAction,
  updateAdminRoleAssignmentAction,
} from "@/lib/actions/admins";
import {
  formatAdminDateTime,
  formatAdminNumber,
  getAdminLocale,
} from "@/lib/admin-i18n";
import styles from "@/components/admin/admin.module.css";

export default async function AdminsPage() {
  await requireAdmin("admins.manage");

  const locale = await getAdminLocale();
  const isFa = locale === "fa";

  const labels = {
    title: isFa ? "مدیریت مدیران" : "Administrator management",
    description: isFa
      ? "ساخت حساب مدیران، اختصاص نقش و مدیریت وضعیت دسترسی آن‌ها"
      : "Create administrator accounts, assign roles and manage access",
    total: isFa ? "کل مدیران" : "Total administrators",
    activeAccounts: isFa ? "حساب‌های فعال" : "Active accounts",
    blockedAccounts: isFa ? "حساب‌های مسدود" : "Blocked accounts",
    listTitle: isFa ? "فهرست مدیران" : "Administrator list",
    listDescription: isFa
      ? "تغییر نقش یا مسدودسازی حساب مدیران"
      : "Change administrator roles or block their accounts",
    empty: isFa
      ? "هنوز حساب مدیری ثبت نشده است."
      : "No administrator accounts have been registered yet.",
    admin: isFa ? "مدیر" : "Administrator",
    contact: isFa ? "اطلاعات تماس" : "Contact",
    role: isFa ? "نقش" : "Role",
    status: isFa ? "وضعیت" : "Status",
    lastLogin: isFa ? "آخرین ورود" : "Last login",
    management: isFa ? "مدیریت" : "Management",
    systemOwner: isFa ? "مالک سامانه" : "System owner",
    noRole: isFa ? "بدون نقش" : "No role",
    active: isFa ? "فعال" : "Active",
    blocked: isFa ? "مسدود" : "Blocked",
    neverLoggedIn: isFa ? "هنوز وارد نشده" : "Never logged in",
    ownerCannotChange: isFa
      ? "حساب مالک قابل تغییر نیست"
      : "The owner account cannot be modified",
    selectRole: isFa ? "انتخاب نقش" : "Select role",
    save: isFa ? "ذخیره" : "Save",
    block: isFa ? "مسدود کردن" : "Block",
    activate: isFa ? "فعال‌سازی" : "Activate",
  };

  const [admins, roles] = await Promise.all([
    prisma.user.findMany({
      where: {
        accountType: "ADMIN",
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        phone: true,
        email: true,
        status: true,
        createdAt: true,
        lastLoginAt: true,
        adminProfile: {
          select: {
            isOwner: true,
            role: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    }),
    prisma.adminRole.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
      },
    }),
  ]);

  const activeCount = admins.filter(
    (admin) => admin.status === "ACTIVE"
  ).length;
  const blockedCount = admins.length - activeCount;

  return (
    <div className={styles.page} dir={isFa ? "rtl" : "ltr"}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>{labels.title}</h1>
          <p className={styles.pageDesc}>{labels.description}</p>
        </div>
      </div>

      <div className={styles.statGrid}>
        <div className={styles.stat}>
          <div>
            <div className={styles.statLabel}>{labels.total}</div>
            <div className={styles.statValue}>
              {formatAdminNumber(admins.length, locale)}
            </div>
          </div>
        </div>

        <div className={styles.stat}>
          <div>
            <div className={styles.statLabel}>{labels.activeAccounts}</div>
            <div className={styles.statValue}>
              {formatAdminNumber(activeCount, locale)}
            </div>
          </div>
        </div>

        <div className={styles.stat}>
          <div>
            <div className={styles.statLabel}>{labels.blockedAccounts}</div>
            <div className={styles.statValue}>
              {formatAdminNumber(blockedCount, locale)}
            </div>
          </div>
        </div>
      </div>

      <AdminCreateForm roles={roles} />

      <section className={styles.page}>
        <div className={styles.pageHead}>
          <div>
            <h2 className={styles.panelTitle}>{labels.listTitle}</h2>
            <p className={styles.pageDesc}>{labels.listDescription}</p>
          </div>
        </div>

        {admins.length === 0 ? (
          <div className={`${styles.panel} ${styles.empty}`}>
            {labels.empty}
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{labels.admin}</th>
                  <th>{labels.contact}</th>
                  <th>{labels.role}</th>
                  <th>{labels.status}</th>
                  <th>{labels.lastLogin}</th>
                  <th>{labels.management}</th>
                </tr>
              </thead>

              <tbody>
                {admins.map((admin) => {
                  const isOwner = admin.adminProfile?.isOwner ?? false;
                  const status = admin.status === "ACTIVE";

                  return (
                    <tr key={admin.id}>
                      <td>
                        <div className={styles.cellMain}>
                          {admin.firstName} {admin.lastName}
                        </div>
                        {isOwner && (
                          <div className={styles.cellSub}>
                            {labels.systemOwner}
                          </div>
                        )}
                      </td>

                      <td>
                        <div className={styles.ltr}>{admin.phone}</div>
                        <div className={`${styles.cellSub} ${styles.ltr}`}>
                          {admin.email}
                        </div>
                      </td>

                      <td>
                        {isOwner ? (
                          <StatusBadge
                            label={labels.systemOwner}
                            tone="info"
                          />
                        ) : (
                          <span>
                            {admin.adminProfile?.role?.name ?? labels.noRole}
                          </span>
                        )}
                      </td>

                      <td>
                        <StatusBadge
                          label={status ? labels.active : labels.blocked}
                          tone={status ? "ok" : "danger"}
                        />
                      </td>

                      <td>
                        {admin.lastLoginAt
                          ? formatAdminDateTime(admin.lastLoginAt, locale)
                          : labels.neverLoggedIn}
                      </td>

                      <td>
                        {isOwner ? (
                          <span className={styles.cellSub}>
                            {labels.ownerCannotChange}
                          </span>
                        ) : (
                          <div className={styles.form}>
                            <form
                              action={updateAdminRoleAssignmentAction}
                              className={styles.inlineForm}
                            >
                              <input
                                type="hidden"
                                name="userId"
                                value={admin.id}
                              />

                              <select
                                name="roleId"
                                defaultValue={admin.adminProfile?.role?.id ?? ""}
                                className={styles.select}
                                required
                              >
                                <option value="" disabled>
                                  {labels.selectRole}
                                </option>
                                {roles.map((role) => (
                                  <option key={role.id} value={role.id}>
                                    {role.name}
                                  </option>
                                ))}
                              </select>

                              <SubmitButton className="btn btn-ghost">
                                {labels.save}
                              </SubmitButton>
                            </form>

                            <form
                              action={setAdminStatusAction}
                              className={styles.inlineForm}
                            >
                              <input
                                type="hidden"
                                name="userId"
                                value={admin.id}
                              />
                              <input
                                type="hidden"
                                name="status"
                                value={status ? "BLOCKED" : "ACTIVE"}
                              />

                              <SubmitButton
                                className={
                                  status
                                    ? `btn ${styles.btnDanger} ${styles.btnSm}`
                                    : `btn btn-ghost ${styles.btnSm}`
                                }
                              >
                                {status ? labels.block : labels.activate}
                              </SubmitButton>
                            </form>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
