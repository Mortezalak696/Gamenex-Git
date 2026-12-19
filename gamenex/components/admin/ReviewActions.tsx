
"use client";

import { useActionState } from "react";
import {
  approveGameCenterAction,
  rejectGameCenterAction,
  setGameCenterStatusAction,
} from "@/lib/actions/admin";
import { initialAdminState } from "@/lib/admin-types";
import SubmitButton from "@/components/admin/SubmitButton";

type Props = {
  id: string;
  adminReviewStatus: string;
  ownerApprovalStatus: string;
  operationalStatus: string;
  canReview: boolean;
  canSuspend: boolean;
};

export default function ReviewActions({
  id,
  adminReviewStatus,
  ownerApprovalStatus,
  operationalStatus,
  canReview,
  canSuspend,
}: Props) {
  const [rejectState, rejectAction] = useActionState(
    rejectGameCenterAction,
    initialAdminState
  );

  const ownerApproved =
    ownerApprovalStatus === "NOT_REQUIRED" ||
    ownerApprovalStatus === "APPROVED";

  const canDecide =
    canReview &&
    adminReviewStatus === "PENDING" &&
    ownerApproved;

  const showSuspend =
    canSuspend &&
    adminReviewStatus === "APPROVED" &&
    operationalStatus !== "SUSPENDED";

  const showUnsuspend =
    canSuspend &&
    adminReviewStatus === "APPROVED" &&
    operationalStatus === "SUSPENDED";

  return (
    <section className="panel">
      <h2>اقدامات مدیریتی</h2>

      {adminReviewStatus === "PENDING" && !ownerApproved && (
        <p className="alert">
          درخواست در انتظار تأیید مالک قانونی است. پس از تأیید مالک، امکان بررسی
          توسط مدیر فراهم می‌شود.
        </p>
      )}

      {adminReviewStatus === "PENDING" && canDecide && (
        <div className="actions">
          <form action={approveGameCenterAction}>
            <input type="hidden" name="id" value={id} />
            <SubmitButton>تأیید درخواست</SubmitButton>
          </form>
        </div>
      )}

      {canDecide && (
        <form action={rejectAction} className="form">
          <input type="hidden" name="id" value={id} />

          <div className="field">
            <label className="label" htmlFor="rejectionReason">
              دلیل رد درخواست
            </label>
            <textarea
              className="textarea"
              id="rejectionReason"
              name="reason"
              minLength={5}
              maxLength={500}
              required
              placeholder="دلیل رد درخواست را بنویسید"
            />
          </div>

          {rejectState.error && (
            <p className="alert alertError">{rejectState.error}</p>
          )}

          {rejectState.ok && (
            <p className="alert alertOk">{rejectState.ok}</p>
          )}

          <div className="actions">
            <SubmitButton className="btnDanger">رد درخواست</SubmitButton>
          </div>
        </form>
      )}

      {adminReviewStatus === "REJECTED" && (
        <p className="empty">
          این درخواست رد شده است. متقاضی باید نسخه اصلاح‌شده را دوباره ارسال کند.
        </p>
      )}

      {adminReviewStatus === "APPROVED" && (
        <div className="actions">
          {showSuspend && (
            <form action={setGameCenterStatusAction}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="status" value="SUSPENDED" />
              <SubmitButton className="btnDanger">تعلیق مجموعه</SubmitButton>
            </form>
          )}

          {showUnsuspend && (
            <form action={setGameCenterStatusAction}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="status" value="INACTIVE" />
              <SubmitButton>رفع تعلیق</SubmitButton>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
