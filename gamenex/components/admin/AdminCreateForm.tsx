"use client";

import { useActionState } from "react";
import { createAdminAccountAction } from "@/lib/actions/admins";
import { initialAdminState } from "@/lib/admin-types";
import SubmitButton from "@/components/admin/SubmitButton";
import styles from "@/components/admin/admin.module.css";

type RoleOption = {
  id: string;
  name: string;
};

export default function AdminCreateForm({
  roles,
}: {
  roles: RoleOption[];
}) {
  const [state, action] = useActionState(
    createAdminAccountAction,
    initialAdminState
  );

  return (
    <section className={styles.panel}>
      <div className={styles.panelHead}>
        <h2 className={styles.panelTitle}>ساخت حساب ادمین جدید</h2>
      </div>

      {state.error && (
        <div className={`${styles.alert} ${styles.alertError}`}>
          {state.error}
        </div>
      )}

      {state.ok && (
        <div className={`${styles.alert} ${styles.alertOk}`}>
          {state.ok}
        </div>
      )}

      <form action={action} className={styles.form}>
        <div className={styles.grid2}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="admin-firstName">
              نام
            </label>
            <input
              id="admin-firstName"
              name="firstName"
              defaultValue={state.values?.firstName ?? ""}
              className={styles.input}
              required
              maxLength={50}
              autoComplete="given-name"
            />
            {state.fieldErrors?.firstName && (
              <span className={styles.cellSub}>
                {state.fieldErrors.firstName}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="admin-lastName">
              نام خانوادگی
            </label>
            <input
              id="admin-lastName"
              name="lastName"
              defaultValue={state.values?.lastName ?? ""}
              className={styles.input}
              required
              maxLength={50}
              autoComplete="family-name"
            />
            {state.fieldErrors?.lastName && (
              <span className={styles.cellSub}>
                {state.fieldErrors.lastName}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="admin-phone">
              شماره موبایل
            </label>
            <input
              id="admin-phone"
              name="phone"
              type="tel"
              dir="ltr"
              defaultValue={state.values?.phone ?? ""}
              className={styles.input}
              required
              autoComplete="tel"
            />
            {state.fieldErrors?.phone && (
              <span className={styles.cellSub}>
                {state.fieldErrors.phone}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="admin-email">
              ایمیل
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              dir="ltr"
              defaultValue={state.values?.email ?? ""}
              className={styles.input}
              required
              autoComplete="email"
            />
            {state.fieldErrors?.email && (
              <span className={styles.cellSub}>
                {state.fieldErrors.email}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="admin-password">
              رمز عبور اولیه
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              className={styles.input}
              required
              minLength={8}
              maxLength={100}
              autoComplete="new-password"
            />
            {state.fieldErrors?.password && (
              <span className={styles.cellSub}>
                {state.fieldErrors.password}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="admin-confirm">
              تکرار رمز عبور
            </label>
            <input
              id="admin-confirm"
              name="confirm"
              type="password"
              className={styles.input}
              required
              autoComplete="new-password"
            />
            {state.fieldErrors?.confirm && (
              <span className={styles.cellSub}>
                {state.fieldErrors.confirm}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="admin-role">
              نقش ادمین
            </label>
            <select
              id="admin-role"
              name="roleId"
              defaultValue={state.values?.roleId ?? ""}
              className={styles.select}
              required
            >
              <option value="">انتخاب نقش</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
            {state.fieldErrors?.roleId && (
              <span className={styles.cellSub}>
                {state.fieldErrors.roleId}
              </span>
            )}
          </div>
        </div>

        <div className={styles.actions}>
          <SubmitButton className="btn btn-primary">
            ساخت حساب ادمین
          </SubmitButton>
        </div>
      </form>
    </section>
  );
}