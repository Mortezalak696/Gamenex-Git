"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction } from "@/lib/actions/password-reset";
import { initialAuthState, type AuthFormState } from "@/lib/auth-types";
import { passwordResetDict } from "@/lib/i18n-password-reset";
import Field from "./Field";
import styles from "./auth.module.css";

type ForgotCopy = typeof passwordResetDict.fa.forgot;

export default function ForgotPasswordForm({ t }: { t: ForgotCopy }) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    forgotPasswordAction,
    initialAuthState
  );

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>{t.title}</h1>
      <p className={styles.subtitle}>{t.subtitle}</p>

      {state.success ? (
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

          <Field
            name="email"
            type="email"
            label={t.email}
            defaultValue={state.values?.email}
            error={state.fieldErrors?.email}
            autoComplete="email"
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