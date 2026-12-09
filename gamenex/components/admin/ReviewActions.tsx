"use client";

import { useActionState } from "react";
import {
  approveGameCenterAction,
  rejectGameCenterAction,
  setGameCenterStatusAction,
} from "@/lib/actions/admin";
import { initialAdminState, type AdminFormState } from "@/lib/admin-types";
import SubmitButton from "./SubmitButton";
import styles from "./admin.module.css";

type Props = { id: string; status: string };

export default function ReviewActions({ id, status }: Props) {
  const [state, rejectAction] = useActionState<AdminFormState, FormData>(
    rejectGameCenterAction,
    initialAdminState
  );

  const showApprove = status === "PENDING" || status === "REJECTED";
  const showReject = status === "PENDING";
  const showSuspend = ["APPROVED", "ACTIVE", "INACTIVE"].includes(status);
  const showUnsuspend = status === "SUSPENDED";

  if (!showApprove && !showReject && !showSuspend && !showUnsuspend) {
    return <p className={styles.empty}>عملیاتی برای این وضعیت وجود ندارد.</p>;
  }

  return (
    <div className={styles.form}>
      {state.error && <div className={`${styles.alert} ${styles.alertError}`}>{state.error}</div>}
      {state.ok && <div className={`${styles.alert} ${styles.alertOk}`}>{state.ok}</div>}

      <div className={styles.actions}>
        {showApprove && (
          <form action={approveGameCenterAction} className={styles.inlineForm}>
            <input type="hidden" name="id" value={id} />
            <SubmitButton className="btn btn-primary">تأیید گیم‌نت</SubmitButton>
          </form>
        )}
        {showSuspend && (
          <form action={setGameCenterStatusAction} className={styles.inlineForm}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="status" value="SUSPENDED" />
            <SubmitButton className={`btn ${styles.btnDanger}`}>تعلیق گیم‌نت</SubmitButton>
          </form>
        )}
        {showUnsuspend && (
          <form action={setGameCenterStatusAction} className={styles.inlineForm}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="status" value="APPROVED" />
            <SubmitButton className="btn btn-primary">رفع تعلیق</SubmitButton>
          </form>
        )}
      </div>

      {showReject && (
        <form action={rejectAction} className={styles.form}>
          <input type="hidden" name="id" value={id} />
          <div className={styles.field}>
            <label htmlFor="reason" className={styles.label}>
              دلیل رد (برای مالک ثبت می‌شود)
            </label>
            <textarea
              id="reason"
              name="reason"
              className={styles.textarea}
              required
              minLength={5}
              maxLength={500}
            />
          </div>
          <div>
            <SubmitButton className={`btn ${styles.btnDanger}`}>رد درخواست</SubmitButton>
          </div>
        </form>
      )}
    </div>
  );
}