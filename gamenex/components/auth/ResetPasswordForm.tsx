"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPasswordAction } from "@/lib/actions/password-reset";
import { initialAuthState, type AuthFormState } from "@/lib/auth-types";
import { passwordResetDict } from "@/lib/i18n-password-reset";
import Field from "./Field";
import styles from "./auth.module.css";

type ResetCopy = typeof passwordResetDict.fa.reset;

export default function ResetPasswordForm({
  t,
  token,
}: {
  t: ResetCopy;
  token: string;
}) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    resetPasswordAction,
    initialAuthState
  );

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>{t.title}</h1>
      <p className={styles.subtitle}>{t.subtitle}</p>

      {!token ? (
        <>
          <div className={styles.formError} role="alert">
            {t.invalidToken}
          </div>
          <p className={styles.foot}>
            <Link href="/login">{t.backToLogin}</Link>
          </p>
        </>
      ) : state.success ? (
        <>
          <p role="status">{state.success}</p>
          <p className={styles.foot}>
            <Link href="/login">{t.backToLogin}</Link>
          </p>
        </>
      ) : (
        <form action={formAction} className={styles.form} noValidate>
          {state.error && (
            <div className={styles.formError} role="alert">
              {state.error}
            </div>
          )}

          <input type="hidden" name="token" value={token} />

          <Field
            name="password"
            type="password"
            label={t.password}
            error={state.fieldErrors?.password}
            hint={t.hint}
            autoComplete="new-password"
            ltr
          />

          <Field
            name="confirm"
            type="password"
            label={t.confirm}
            error={state.fieldErrors?.confirm}
            autoComplete="new-password"
            ltr
          />

          <button
            type="submit"
            className={`btn btn-primary ${styles.submit}`}
            disabled={pending}
          >
            {pending ? t.submitting : t.submit}
          </button>

          <p className={styles.foot}>
            <Link href="/login">{t.backToLogin}</Link>
          </p>
        </form>
      )}
    </div>
  );
}