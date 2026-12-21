import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import StatusBadge from "@/components/admin/StatusBadge";
import ReviewActions from "@/components/admin/ReviewActions";
import styles from "./page.module.css";

type PageProps = {
  params: Promise<{ id: string }>;
};

const REVIEW_LABELS: Record<string, string> = {
  NOT_SUBMITTED: "ارسال نشده",
  PENDING: "در انتظار بررسی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
};

const OWNER_LABELS: Record<string, string> = {
  NOT_REQUIRED: "نیازی به تأیید ندارد",
  PENDING: "در انتظار تأیید مالک",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
  EXPIRED: "منقضی شده",
  CANCELED: "لغو شده",
};

const OPERATION_LABELS: Record<string, string> = {
  ACTIVE: "فعال",
  INACTIVE: "غیرفعال",
  SUSPENDED: "تعلیق شده",
};

function reviewTone(status: string) {
  if (status === "APPROVED") return "ok";
  if (status === "REJECTED") return "danger";
  if (status === "PENDING") return "info";
  return "muted";
}

function ownerTone(status: string) {
  if (status === "APPROVED" || status === "NOT_REQUIRED") return "ok";
  if (status === "REJECTED" || status === "EXPIRED") return "danger";
  if (status === "PENDING") return "info";
  return "muted";
}

function operationTone(status: string) {
  if (status === "ACTIVE") return "ok";
  if (status === "SUSPENDED") return "danger";
  return "muted";
}

function formatDate(value: Date | null | undefined) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(value);
}

function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("fa-IR").format(value);
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.infoRow}>
      <span className={styles.infoLabel}>{label}</span>
      <span className={styles.infoValue}>{children}</span>
    </div>
  );
}

export default async function GameCenterDetailsPage({ params }: PageProps) {
  const viewer = await requireAdmin("gamecenters.view");
  const { id } = await params;

  const center = await prisma.gameCenter.findUnique({
    where: { id },
    include: {
      createdBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          phone: true,
          email: true,
          accountType: true,
        },
      },
      ownershipHistory: {
        where: { endedAt: null },
        take: 1,
        include: {
          legalOwner: true,
        },
      },
      ownerApprovals: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: {
          legalOwner: true,
        },
      },
      subscriptions: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
      auditLogs: {
        orderBy: { createdAt: "desc" },
        take: 20,
        include: {
          actor: {
            select: {
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
        },
      },
    },
  });

  if (!center) notFound();

  const legalOwner = center.ownershipHistory[0]?.legalOwner;
  const latestApproval = center.ownerApprovals[0];

  const canReview = viewer.permissions.includes("gamecenters.review");
  const canSuspend = viewer.permissions.includes("gamecenters.suspend");
  const canViewAudit = viewer.permissions.includes("audit.view");
  const canViewSubscriptions = viewer.permissions.includes("subscriptions.view");

  const ownerName =
    legalOwner?.type === "COMPANY"
      ? legalOwner.companyName || "—"
      : [legalOwner?.firstName, legalOwner?.lastName]
          .filter(Boolean)
          .join(" ") || "—";

  const auditLabels: Record<string, string> = {
    "gamecenter.approve": "تأیید درخواست مجموعه",
    "gamecenter.reject": "رد درخواست مجموعه",
    "gamecenter.suspend": "تعلیق مجموعه",
    "gamecenter.unsuspend": "رفع تعلیق مجموعه",
  };

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <div>
          <span className={styles.eyebrow}>مدیریت گیم‌نت</span>
          <h1 className={styles.pageTitle}>{center.name}</h1>
          <p className={styles.pageDesc}>
            شناسه عمومی:
            <span className={styles.ltr}>{center.publicId}</span>
          </p>
        </div>
      </header>

      <section className={styles.panel}>
        <div className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>وضعیت درخواست</h2>
            <p className={styles.panelDesc}>
              وضعیت بررسی و فعالیت این مجموعه
            </p>
          </div>
        </div>

        <div className={styles.statusGrid}>
          <div className={styles.statusItem}>
            <span className={styles.infoLabel}>بررسی مدیر</span>
            <StatusBadge
              label={
                REVIEW_LABELS[center.adminReviewStatus] ||
                center.adminReviewStatus
              }
              tone={reviewTone(center.adminReviewStatus)}
            />
          </div>

          <div className={styles.statusItem}>
            <span className={styles.infoLabel}>تأیید مالک قانونی</span>
            <StatusBadge
              label={
                OWNER_LABELS[center.ownerApprovalStatus] ||
                center.ownerApprovalStatus
              }
              tone={ownerTone(center.ownerApprovalStatus)}
            />
          </div>

          <div className={styles.statusItem}>
            <span className={styles.infoLabel}>وضعیت عملیاتی</span>
            <StatusBadge
              label={
                OPERATION_LABELS[center.operationalStatus] ||
                center.operationalStatus
              }
              tone={operationTone(center.operationalStatus)}
            />
          </div>
        </div>

        <div className={styles.metaGrid}>
          <InfoRow label="نقش ثبت‌کننده">{center.submitterRole}</InfoRow>
          <InfoRow label="تاریخ ثبت">{formatDate(center.createdAt)}</InfoRow>
          <InfoRow label="آخرین بررسی مدیر">
            {formatDate(center.adminReviewedAt)}
          </InfoRow>
          <InfoRow label="آخرین تغییر تأیید مالک">
            {formatDate(center.ownerApprovalUpdatedAt)}
          </InfoRow>
        </div>

        {center.adminRejectionReason && (
          <p className={styles.alertError}>
            دلیل رد مدیر: {center.adminRejectionReason}
          </p>
        )}

        {latestApproval?.rejectionReason && (
          <p className={styles.alertError}>
            دلیل رد مالک قانونی: {latestApproval.rejectionReason}
          </p>
        )}
      </section>

      <div className={styles.reviewActions}>
        <ReviewActions
          id={center.id}
          adminReviewStatus={center.adminReviewStatus}
          ownerApprovalStatus={center.ownerApprovalStatus}
          operationalStatus={center.operationalStatus}
          canReview={canReview}
          canSuspend={canSuspend}
        />
      </div>

      <div className={styles.detailsGrid}>
        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>اطلاعات مجموعه</h2>
          </div>

          <div className={styles.infoList}>
            <InfoRow label="نام مجموعه">{center.name}</InfoRow>
            <InfoRow label="شماره تماس">{center.phone}</InfoRow>
            <InfoRow label="استان">{center.province}</InfoRow>
            <InfoRow label="شهر">{center.city}</InfoRow>
            <InfoRow label="نشانی">{center.address}</InfoRow>
            <InfoRow label="نوع مجموعه">{center.type}</InfoRow>
            <InfoRow label="تعداد دستگاه">
              {formatNumber(center.deviceCount)}
            </InfoRow>
            <InfoRow label="توضیحات">
              {center.description || "—"}
            </InfoRow>
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>مالک قانونی</h2>
          </div>

          {legalOwner ? (
            <div className={styles.infoList}>
              <InfoRow label="نوع مالک">
                {legalOwner.type === "COMPANY"
                  ? "شخص حقوقی"
                  : "شخص حقیقی"}
              </InfoRow>

              {legalOwner.type === "COMPANY" ? (
                <>
                  <InfoRow label="نام شرکت">
                    {legalOwner.companyName || "—"}
                  </InfoRow>
                  <InfoRow label="شماره ثبت">
                    {legalOwner.companyRegistrationNumber || "—"}
                  </InfoRow>
                  <InfoRow label="نام نماینده">
                    {[
                      legalOwner.representativeFirstName,
                      legalOwner.representativeLastName,
                    ]
                      .filter(Boolean)
                      .join(" ") || "—"}
                  </InfoRow>
                </>
              ) : (
                <InfoRow label="نام و نام خانوادگی">
                  {ownerName}
                </InfoRow>
              )}

              <InfoRow label="شماره تماس مالک">
                {legalOwner.phone || "—"}
              </InfoRow>
              <InfoRow label="ایمیل مالک">
                {legalOwner.email || "—"}
              </InfoRow>
            </div>
          ) : (
            <p className={styles.empty}>
              اطلاعات مالک قانونی ثبت نشده است.
            </p>
          )}
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>ثبت‌کننده درخواست</h2>
          </div>

          <div className={styles.infoList}>
            <InfoRow label="نام">
              {center.createdBy.firstName} {center.createdBy.lastName}
            </InfoRow>
            <InfoRow label="شماره تماس">
              {center.createdBy.phone}
            </InfoRow>
            <InfoRow label="ایمیل">
              {center.createdBy.email || "—"}
            </InfoRow>
            <InfoRow label="نوع حساب">
              {center.createdBy.accountType}
            </InfoRow>
          </div>
        </section>

        {canViewSubscriptions && (
          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <h2 className={styles.panelTitle}>اشتراک‌ها</h2>
            </div>

            {center.subscriptions.length ? (
              <div className={styles.recordList}>
                {center.subscriptions.map((subscription) => (
                  <div className={styles.recordItem} key={subscription.id}>
                    <div className={styles.recordMain}>
                      <strong>{subscription.planId}</strong>
                      <span className={styles.recordSub}>
                        {formatDate(subscription.createdAt)}
                      </span>
                    </div>
                    <span className={styles.recordStatus}>
                      {subscription.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.empty}>
                اشتراکی برای این مجموعه ثبت نشده است.
              </p>
            )}
          </section>
        )}
      </div>

      {canViewAudit && (
        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>سوابق مدیریتی</h2>
          </div>

          {center.auditLogs.length ? (
            <div className={styles.recordList}>
              {center.auditLogs.map((log) => (
                <div className={styles.recordItem} key={log.id}>
                  <div className={styles.recordMain}>
                    <strong>
                      {auditLabels[log.action] || log.action}
                    </strong>
                    <span className={styles.recordSub}>
                      {log.actor
                        ? `${log.actor.firstName} ${log.actor.lastName}`
                        : "کاربر نامشخص"}
                    </span>
                  </div>
                  <span className={styles.recordSub}>
                    {formatDate(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.empty}>
              سابقه مدیریتی ثبت نشده است.
            </p>
          )}
        </section>
      )}
    </div>
  );
}