
"use client";

import { useEffect, useState, useActionState } from "react";
import { createGameCenterAction } from "@/lib/actions/gamecenter";
import { initialGameCenterState } from "@/lib/gamecenter-types";
import Field from "@/components/auth/Field";
import styles from "@/components/auth/auth.module.css";

type Props = {
  defaultOwnerName: string;
  defaultPhone: string;
};

export default function GameCenterForm({
  defaultOwnerName,
  defaultPhone,
}: Props) {
  const [state, action, pending] = useActionState(
    createGameCenterAction,
    initialGameCenterState
  );

  const errors = state.fieldErrors ?? {};
  const values = state.values ?? {};

  const [submitterRole, setSubmitterRole] = useState(
    values.submitterRole ?? "LEGAL_OWNER"
  );

  const [legalOwnerType, setLegalOwnerType] = useState(
    values.legalOwnerType ?? "INDIVIDUAL"
  );

  const nameParts = defaultOwnerName.trim().split(/\s+/);
  const defaultFirstName = nameParts[0] ?? "";
  const defaultLastName = nameParts.slice(1).join(" ");

  useEffect(() => {
    if (values.submitterRole) {
      setSubmitterRole(values.submitterRole);
    }

    if (values.legalOwnerType) {
      setLegalOwnerType(values.legalOwnerType);
    }
  }, [values.submitterRole, values.legalOwnerType]);

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>ثبت گیم‌نت جدید</h1>
      <p className={styles.subtitle}>
        اطلاعات مجموعه و مالک قانونی را وارد کنید تا درخواست ثبت شود.
      </p>

      <form action={action} className={styles.form}>
        {state.error && (
          <div className={styles.formError} role="alert">
            {state.error}
          </div>
        )}

        <Field
          name="name"
          label="نام گیم‌نت"
          defaultValue={values.name}
          error={errors.name}
        />

        <Field
          name="phone"
          label="شماره تماس گیم‌نت"
          type="tel"
          defaultValue={values.phone ?? defaultPhone}
          error={errors.phone}
          ltr
        />

        <div className={styles.row2}>
          <Field
            name="province"
            label="استان"
            defaultValue={values.province}
            error={errors.province}
          />

          <Field
            name="city"
            label="شهر"
            defaultValue={values.city}
            error={errors.city}
          />
        </div>

        <Field
          name="address"
          label="آدرس کامل"
          defaultValue={values.address}
          error={errors.address}
        />

        <div className={styles.row2}>
          <Field
            name="type"
            label="نوع مجموعه"
            defaultValue={values.type ?? "گیم‌نت"}
            error={errors.type}
          />

          <Field
            name="deviceCount"
            label="تعداد دستگاه‌های بازی"
            defaultValue={values.deviceCount}
            error={errors.deviceCount}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="submitterRole" className={styles.label}>
            نقش شما در این گیم‌نت
          </label>
          <select
            id="submitterRole"
            name="submitterRole"
            className={styles.input}
            value={submitterRole}
            onChange={(event) => setSubmitterRole(event.target.value)}
            required
          >
            <option value="LEGAL_OWNER">مالک قانونی</option>
            <option value="MANAGER">مدیر دارای اختیار قانونی</option>
            <option value="TENANT">مستأجر دارای اختیار قانونی</option>
          </select>
          {errors.submitterRole && (
            <span className={styles.error}>{errors.submitterRole}</span>
          )}
          <span className={styles.hint}>
            اگر مالک قانونی نیستید، تأیید مالک برای ادامه بررسی درخواست لازم است.
          </span>
        </div>

        <div className={styles.field}>
          <label htmlFor="legalOwnerType" className={styles.label}>
            نوع مالک قانونی گیم‌نت
          </label>
          <select
            id="legalOwnerType"
            name="legalOwnerType"
            className={styles.input}
            value={legalOwnerType}
            onChange={(event) => setLegalOwnerType(event.target.value)}
            required
          >
            <option value="INDIVIDUAL">شخص حقیقی</option>
            <option value="COMPANY">شرکت یا شخص حقوقی</option>
          </select>
          {errors.legalOwnerType && (
            <span className={styles.error}>{errors.legalOwnerType}</span>
          )}
        </div>

        {legalOwnerType === "INDIVIDUAL" && (
          <>
            <h3>اطلاعات مالک قانونی</h3>

            <div className={styles.row2}>
              <Field
                name="ownerFirstName"
                label="نام مالک"
                defaultValue={
                  values.ownerFirstName ??
                  (submitterRole === "LEGAL_OWNER" ? defaultFirstName : "")
                }
                error={errors.ownerFirstName}
              />

              <Field
                name="ownerLastName"
                label="نام خانوادگی مالک"
                defaultValue={
                  values.ownerLastName ??
                  (submitterRole === "LEGAL_OWNER" ? defaultLastName : "")
                }
                error={errors.ownerLastName}
              />
            </div>

            <Field
              name="ownerPhone"
              label="شماره تماس مالک قانونی"
              type="tel"
              defaultValue={
                values.ownerPhone ??
                (submitterRole === "LEGAL_OWNER" ? defaultPhone : "")
              }
              error={errors.ownerPhone}
              ltr
            />
          </>
        )}

        {legalOwnerType === "COMPANY" && (
          <>
            <h3>اطلاعات شرکت و نماینده قانونی</h3>

            <Field
              name="companyName"
              label="نام کامل شرکت"
              defaultValue={values.companyName}
              error={errors.companyName}
            />

            <Field
              name="companyRegistrationNumber"
              label="شماره ثبت شرکت"
              defaultValue={values.companyRegistrationNumber}
              error={errors.companyRegistrationNumber}
            />

            <div className={styles.row2}>
              <Field
                name="representativeFirstName"
                label="نام نماینده شرکت"
                defaultValue={values.representativeFirstName}
                error={errors.representativeFirstName}
              />

              <Field
                name="representativeLastName"
                label="نام خانوادگی نماینده"
                defaultValue={values.representativeLastName}
                error={errors.representativeLastName}
              />
            </div>

            <Field
              name="ownerPhone"
              label="شماره تماس مالک یا نماینده قانونی"
              type="tel"
              defaultValue={values.ownerPhone}
              error={errors.ownerPhone}
              ltr
            />
          </>
        )}

        <Field
          name="ownerEmail"
          label="ایمیل مالک قانونی (اختیاری)"
          type="email"
          defaultValue={values.ownerEmail}
          error={errors.ownerEmail}
          ltr
        />

        <div className={styles.field}>
          <label htmlFor="description" className={styles.label}>
            توضیحات تکمیلی
          </label>
          <textarea
            id="description"
            name="description"
            defaultValue={values.description}
            maxLength={1000}
            rows={4}
            className={styles.input}
          />
          {errors.description && (
            <span className={styles.error}>{errors.description}</span>
          )}
        </div>

        <button
          type="submit"
          className={`btn btn-primary ${styles.submit}`}
          disabled={pending}
        >
          {pending ? "در حال ثبت..." : "ارسال درخواست بررسی"}
        </button>
      </form>
    </div>
  );
}
