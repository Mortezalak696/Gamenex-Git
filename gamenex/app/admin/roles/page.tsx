
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ASSIGNABLE_PERMISSIONS,
  PERMISSIONS,
  type Permission,
} from "@/lib/permissions";
import {
  createAdminRoleAction,
  updateAdminRoleAction,
  deleteAdminRoleAction,
} from "@/lib/actions/admin-roles";
import SubmitButton from "@/components/admin/SubmitButton";
import styles from "@/components/admin/admin.module.css";

const permissionGroups = ASSIGNABLE_PERMISSIONS.reduce<
  Record<string, Permission[]>
>((groups, permission) => {
  const group = PERMISSIONS[permission].group;
  if (!groups[group]) groups[group] = [];
  groups[group].push(permission);
  return groups;
}, {});

function PermissionFields({
  selected = [],
  name = "permissions",
}: {
  selected?: string[];
  name?: string;
}) {
  return (
    <div className={styles.form}>
      {Object.entries(permissionGroups).map(([group, permissions]) => (
        <div key={group} className={styles.field}>
          <strong className={styles.label}>{group}</strong>
          {permissions.map((permission) => (
            <label key={permission} className={styles.label}>
              <input
                type="checkbox"
                name={name}
                value={permission}
                defaultChecked={selected.includes(permission)}
              />{" "}
              {PERMISSIONS[permission].label}
            </label>
          ))}
        </div>
      ))}
    </div>
  );
}

export default async function AdminRolesPage() {
  await requireAdmin("admins.manage");

  const roles = await prisma.adminRole.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      _count: {
        select: { admins: true },
      },
    },
  });

  return (
    <div className={styles.page}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>مدیریت نقش‌ها</h1>
          <p className={styles.pageDesc}>
            ساخت نقش و تعیین سطح دسترسی مدیران سامانه
          </p>
        </div>
      </div>

      <section className={styles.panel}>
        <div className={styles.panelHead}>
          <h2 className={styles.panelTitle}>ساخت نقش جدید</h2>
        </div>

        <form action={createAdminRoleAction} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="new-role-name">
              نام نقش
            </label>
            <input
              id="new-role-name"
              name="name"
              className={styles.input}
              minLength={2}
              maxLength={50}
              required
              placeholder="مثلاً مدیر پشتیبانی"
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="new-role-description">
              توضیحات
            </label>
            <textarea
              id="new-role-description"
              name="description"
              className={styles.textarea}
              maxLength={200}
              placeholder="توضیح کوتاهی درباره مسئولیت این نقش"
            />
          </div>

          <div className={styles.field}>
            <strong className={styles.label}>دسترسی‌ها</strong>
            <PermissionFields />
          </div>

          <div className={styles.actions}>
            <SubmitButton className="btn">
              ایجاد نقش
            </SubmitButton>
          </div>
        </form>
      </section>

      <div className={styles.pageHead}>
        <h2 className={styles.panelTitle}>
          نقش‌های ثبت‌شده ({roles.length})
        </h2>
      </div>

      {roles.length === 0 ? (
        <div className={`${styles.panel} ${styles.empty}`}>
          هنوز نقشی ثبت نشده است.
        </div>
      ) : (
        roles.map((role) => (
          <section key={role.id} className={styles.panel}>
            <div className={styles.panelHead}>
              <div>
                <h3 className={styles.panelTitle}>{role.name}</h3>
                <p className={styles.pageDesc}>
                  {role.description || "بدون توضیحات"}
                </p>
                <p className={styles.cellSub}>
                  {role._count.admins} مدیر دارای این نقش
                  {role.isSystem ? " · نقش سیستمی" : ""}
                </p>
              </div>
            </div>

            {role.isSystem ? (
              <div className={styles.alert}>
                این نقش سیستمی است و امکان ویرایش یا حذف آن وجود ندارد.
              </div>
            ) : (
              <details>
                <summary style={{ cursor: "pointer", marginBottom: "1rem" }}>
                  ویرایش نقش و دسترسی‌ها
                </summary>

                <form action={updateAdminRoleAction} className={styles.form}>
                  <input type="hidden" name="id" value={role.id} />

                  <div className={styles.field}>
                    <label className={styles.label}>
                      نام نقش
                    </label>
                    <input
                      name="name"
                      className={styles.input}
                      defaultValue={role.name}
                      minLength={2}
                      maxLength={50}
                      required
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>
                      توضیحات
                    </label>
                    <textarea
                      name="description"
                      className={styles.textarea}
                      defaultValue={role.description ?? ""}
                      maxLength={200}
                    />
                  </div>

                  <div className={styles.field}>
                    <strong className={styles.label}>دسترسی‌ها</strong>
                    <PermissionFields selected={role.permissions} />
                  </div>

                  <div className={styles.actions}>
                    <SubmitButton className="btn">
                      ذخیره تغییرات
                    </SubmitButton>
                  </div>
                </form>

                <div style={{ marginTop: "1rem" }}>
                  {role._count.admins === 0 ? (
                    <form action={deleteAdminRoleAction}>
                      <input type="hidden" name="id" value={role.id} />
                      <SubmitButton
                        className={`btn ${styles.btnDanger} ${styles.btnSm}`}
                      >
                        حذف نقش
                      </SubmitButton>
                    </form>
                  ) : (
                    <p className={styles.cellSub}>
                      برای حذف این نقش ابتدا باید مدیران اختصاص‌یافته به آن را
                      به نقش دیگری منتقل کنی.
                    </p>
                  )}
                </div>
              </details>
            )}
          </section>
        ))
      )}
    </div>
  );
}
