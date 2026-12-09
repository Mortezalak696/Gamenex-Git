
"use client";
import { createGameCenterAction } from "@/lib/actions/gamecenter";
import {
  initialGameCenterState,
} from "@/lib/gamecenter-types";

import { useActionState } from "react";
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

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>ثبت گیم‌نت جدید</h1>
      <p className={styles.subtitle}>
        اطلاعات مجموعه را وارد کنید تا درخواست شما بررسی شود.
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
          name="ownerName"
          label="نام مالک یا مسئول"
          defaultValue={values.ownerName ?? defaultOwnerName}
          error={errors.ownerName}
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
            <span className={styles.error}>
              {errors.description}
            </span>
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
