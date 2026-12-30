
"use client";

import { useActionState, useEffect, useState } from "react";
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

type Locale = "fa" | "en";

function readLocale(): Locale {
  const match = document.cookie.match(/(?:^|;\s*)gx-admin-locale=(fa|en)/);
  return match?.[1] === "en" ? "en" : "fa";
}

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

  const [locale, setLocale] = useState<Locale>("fa");

  useEffect(() => {
    const syncLocale = () => setLocale(readLocale());

    syncLocale();
    window.addEventListener("gx-admin-locale-change", syncLocale);

    return () => {
      window.removeEventListener("gx-admin-locale-change", syncLocale);
    };
  }, []);

  const isEn = locale === "en";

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
    operationalStatus === "ACTIVE";

  const showUnsuspend =
    canSuspend &&
    adminReviewStatus === "APPROVED" &&
    operationalStatus === "SUSPENDED";

  return (
    <section className="panel">
      <h2>{isEn ? "Administrative Actions" : "اقدامات مدیریتی"}</h2>

      {adminReviewStatus === "PENDING" && !ownerApproved && (
        <p className="alert">
          {isEn
            ? "This request is waiting for legal owner approval. Admin review will be available after the owner's approval."
            : "درخواست در انتظار تأیید مالک قانونی است. پس از تأیید مالک، امکان بررسی توسط مدیر فراهم می‌شود."}
        </p>
      )}

      {adminReviewStatus === "PENDING" && canDecide && (
        <div className="actions">
          <form action={approveGameCenterAction}>
            <input type="hidden" name="id" value={id} />
            <SubmitButton>
              {isEn ? "Approve Request" : "تأیید درخواست"}
            </SubmitButton>
          </form>
        </div>
      )}

      {canDecide && (
        <form action={rejectAction} className="form">
          <input type="hidden" name="id" value={id} />

          <div className="field">
            <label className="label" htmlFor="rejectionReason">
              {isEn ? "Rejection Reason" : "دلیل رد درخواست"}
            </label>

            <textarea
              className="textarea"
              id="rejectionReason"
              name="reason"
              minLength={5}
              maxLength={500}
              required
              placeholder={
                isEn
                  ? "Enter the reason for rejecting this request"
                  : "دلیل رد درخواست را بنویسید"
              }
            />
          </div>

          {rejectState.error && (
            <p className="alert alertError">{rejectState.error}</p>
          )}

          {rejectState.ok && (
            <p className="alert alertOk">{rejectState.ok}</p>
          )}

          <div className="actions">
            <SubmitButton className="btnDanger">
              {isEn ? "Reject Request" : "رد درخواست"}
            </SubmitButton>
          </div>
        </form>
      )}

      {adminReviewStatus === "REJECTED" && (
        <p className="empty">
          {isEn
            ? "This request has been rejected. The applicant must submit a revised version."
            : "این درخواست رد شده است. متقاضی باید نسخه اصلاح‌شده را دوباره ارسال کند."}
        </p>
      )}

      {adminReviewStatus === "APPROVED" && (
        <div className="actions">
          {showSuspend && (
            <form action={setGameCenterStatusAction}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="status" value="SUSPENDED" />
              <SubmitButton className="btnDanger">
                {isEn ? "Suspend Center" : "تعلیق مجموعه"}
              </SubmitButton>
            </form>
          )}

          {showUnsuspend && (
            <form action={setGameCenterStatusAction}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="status" value="ACTIVE" />
              <SubmitButton>
                {isEn ? "Unsuspend Center" : "رفع تعلیق"}
              </SubmitButton>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
