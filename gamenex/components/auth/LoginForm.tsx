"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/lib/actions/auth";
import { initialAuthState, type AuthFormState } from "@/lib/auth-types";
import type { AuthDict } from "@/lib/i18n-auth";
import Field from "./Field";
import styles from "./auth.module.css";

export default function LoginForm({ t }: { t: AuthDict }) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    loginAction,
    initialAuthState
  );

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>{t.login.title}</h1>
      <p className={styles.subtitle}>{t.login.subtitle}</p>

      <form action={formAction} className={styles.form} noValidate>
        {state.error && (
          <div className={styles.formError} role="alert">
            {state.error}
          </div>
        )}

        <Field
          name="identifier"
          label={t.login.identifier}
          defaultValue={state.values?.identifier}
          autoComplete="username"
          ltr
        />

        <Field
          name="password"
          type="password"
          label={t.login.password}
          autoComplete="current-password"
          ltr
        />

        <button
          type="submit"
          className={`btn btn-primary ${styles.submit}`}
          disabled={pending}
        >
          {pending ? t.login.submitting : t.login.submit}
        </button>
      </form>

      <p className={styles.foot}>
        <Link href="/forgot-password">{t.login.forgotPassword}</Link>
      </p>

      <p className={styles.foot}>
        {t.login.noAccount} <Link href="/register">{t.login.register}</Link>
      </p>
    </div>
  );
}