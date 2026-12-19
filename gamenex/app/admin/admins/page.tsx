import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminCreateForm from "@/components/admin/AdminCreateForm";
import StatusBadge from "@/components/admin/StatusBadge";
import SubmitButton from "@/components/admin/SubmitButton";
import {
  setAdminStatusAction,
  updateAdminRoleAssignmentAction,
} from "@/lib/actions/admins";
import { formatDateTime } from "@/lib/format";
import styles from "@/components/admin/admin.module.css";

export default async function AdminsPage() {
  await requireAdmin("admins.manage");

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

  const activeCount = admins.filter((admin) => admin.status === "ACTIVE").length;
  const blockedCount = admins.length - activeCount;

  return (
    <div className={styles.page}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>مدیریت ادمین‌ها</h1>
          <p className={styles.pageDesc}>
            ساخت حساب مدیران، اختصاص نقش و مدیریت وضعیت دسترسی آن‌ها
          </p>
        </div>
      </div>

      <div className={styles.statGrid}>
        <div className={styles.stat}>
          <div>
            <div className={styles.statLabel}>کل ادمین‌ها</div>
            <div className={styles.statValue}>{admins.length}</div>
          </div>
        </div>

        <div className={styles.stat}>
          <div>
            <div className={styles.statLabel}>حساب‌های فعال</div>
            <div className={styles.statValue}>{activeCount}</div>
          </div>
        </div>

        <div className={styles.stat}>
          <div>
            <div className={styles.statLabel}>حساب‌های مسدود</div>
            <div className={styles.statValue}>{blockedCount}</div>
          </div>
        </div>
      </div>

      <AdminCreateForm roles={roles} />

      <section className={styles.page}>
        <div className={styles.pageHead}>
          <div>
            <h2 className={styles.panelTitle}>فهرست ادمین‌ها</h2>
            <p className={styles.pageDesc}>
              تغییر نقش یا مسدودسازی حساب مدیران
            </p>
          </div>
        </div>

        {admins.length === 0 ? (
          <div className={`${styles.panel} ${styles.empty}`}>
            هنوز حساب ادمینی ثبت نشده است.
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>مدیر</th>
                  <th>اطلاعات تماس</th>
                  <th>نقش</th>
                  <th>وضعیت</th>
                  <th>آخرین ورود</th>
                  <th>مدیریت</th>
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
                          <div className={styles.cellSub}>مالک سامانه</div>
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
                          <StatusBadge label="مالک سامانه" tone="info" />
                        ) : (
                          <span>
                            {admin.adminProfile?.role?.name ?? "بدون نقش"}
                          </span>
                        )}
                      </td>

                      <td>
                        <StatusBadge
                          label={status ? "فعال" : "مسدود"}
                          tone={status ? "ok" : "danger"}
                        />
                      </td>

                      <td>
                        {admin.lastLoginAt
                          ? formatDateTime(admin.lastLoginAt)
                          : "هنوز وارد نشده"}
                      </td>

                      <td>
                        {isOwner ? (
                          <span className={styles.cellSub}>
                            حساب مالک قابل تغییر نیست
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
                                  انتخاب نقش
                                </option>
                                {roles.map((role) => (
                                  <option key={role.id} value={role.id}>
                                    {role.name}
                                  </option>
                                ))}
                              </select>

                              <SubmitButton className="btn btn-ghost">
                                ذخیره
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
                                {status ? "مسدود کردن" : "فعال‌سازی"}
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