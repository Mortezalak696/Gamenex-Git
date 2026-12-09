"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/lib/actions/auth";
import { initialAuthState, type AuthFormState } from "@/lib/auth-types";
import type { AuthDict } from "@/lib/i18n-auth";
import type { SignupAccountType } from "@/lib/constants";
import Field from "./Field";
import styles from "./auth.module.css";

type Props = {
  t: AuthDict;
  accountType: SignupAccountType;
};

export default function RegisterForm({ t, accountType }: Props) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    registerAction,
    initialAuthState
  );
  const errors = state.fieldErrors ?? {};
  const values = state.values ?? {};

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>
        {accountType === "GAMENET_OWNER"
          ? t.register.ownerTitle
          : t.register.playerTitle}
      </h1>
      <p className={styles.subtitle}>
        <Link href="/register">{t.register.changeType}</Link>
      </p>

      <form action={formAction} className={styles.form} noValidate>
        <input type="hidden" name="accountType" value={accountType} />

        {state.error && (
          <div className={styles.formError} role="alert">
            {state.error}
          </div>
        )}

        <div className={styles.row2}>
          <Field
            name="firstName"
            label={t.register.firstName}
            defaultValue={values.firstName}
            error={errors.firstName}
            autoComplete="given-name"
          />
          <Field
            name="lastName"
            label={t.register.lastName}
            defaultValue={values.lastName}
            error={errors.lastName}
            autoComplete="family-name"
          />
        </div>

        <Field
          name="phone"
          type="tel"
          label={t.register.phone}
          defaultValue={values.phone}
          error={errors.phone}
          autoComplete="tel"
          ltr
        />
        <Field
          name="email"
          type="email"
          label={t.register.email}
          defaultValue={values.email}
          error={errors.email}
          autoComplete="email"
          ltr
        />
        <Field
          name="password"
          type="password"
          label={t.register.password}
          hint={t.register.passwordHint}
          error={errors.password}
          autoComplete="new-password"
          ltr
        />
        <Field
          name="confirm"
          type="password"
          label={t.register.confirm}
          error={errors.confirm}
          autoComplete="new-password"
          ltr
        />

        <div>
          <label className={styles.check}>
            <input type="checkbox" name="terms" />
            {t.register.terms}
          </label>
          {errors.terms && (
            <span className={styles.error} role="alert">
              {errors.terms}
            </span>
          )}
        </div>

        <button
          type="submit"
          className={`btn btn-primary ${styles.submit}`}
          disabled={pending}
        >
          {pending ? t.register.submitting : t.register.submit}
        </button>
      </form>

      <p className={styles.foot}>
        {t.register.haveAccount} <Link href="/login">{t.register.login}</Link>
      </p>
    </div>
  );
}