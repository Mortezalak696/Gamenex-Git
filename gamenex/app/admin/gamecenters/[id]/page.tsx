
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import StatusBadge from "@/components/admin/StatusBadge";
import ReviewActions from "@/components/admin/ReviewActions";
import {
  formatAdminDateTime,
  formatAdminNumber,
  getAdminLocale,
  getAdminMessages,
} from "@/lib/admin-i18n";
import styles from "./page.module.css";

type PageProps = {
  params: Promise<{ id: string }>;
};

function reviewTone(status: string) {
  if (status === "APPROVED") return "ok" as const;
  if (status === "REJECTED") return "danger" as const;
  if (status === "PENDING") return "info" as const;
  return "muted" as const;
}

function ownerTone(status: string) {
  if (status === "APPROVED" || status === "NOT_REQUIRED") return "ok" as const;
  if (status === "REJECTED" || status === "EXPIRED") return "danger" as const;
  if (status === "PENDING") return "info" as const;
  return "muted" as const;
}

function operationTone(status: string) {
  if (status === "ACTIVE") return "ok" as const;
  if (status === "SUSPENDED") return "danger" as const;
  return "muted" as const;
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

  const locale = await getAdminLocale();
  const t = getAdminMessages(locale);
  const isEnglish = locale === "en";

  const labels = isEnglish
    ? {
        management: "Gaming center management",
        publicId: "Public ID:",
        requestStatus: "Request status",
        requestStatusDescription: "Review and operational status of this gaming center",
        adminReview: "Admin review",
        legalOwnerApproval: "Legal owner approval",
        operationalStatus: "Operational status",
        submitterRole: "Submitter role",
        createdAt: "Registration date",
        adminReviewedAt: "Last admin review",
        ownerApprovalUpdatedAt: "Last owner approval update",
        adminRejectionReason: "Admin rejection reason:",
        ownerRejectionReason: "Legal owner rejection reason:",
        details: "Gaming center information",
        phone: "Phone number",
        province: "Province",
        city: "City",
        address: "Address",
        type: "Gaming center type",
        deviceCount: "Number of devices",
        description: "Description",
        legalOwner: "Legal owner",
        ownerType: "Owner type",
        individual: "Individual",
        company: "Company",
        companyName: "Company name",
        registrationNumber: "Registration number",
        representativeName: "Representative name",
        ownerName: "Full name",
        ownerPhone: "Owner phone",
        ownerEmail: "Owner email",
        ownerNotRegistered: "Legal owner information has not been registered.",
        submitter: "Request submitter",
        name: "Name",
        email: "Email",
        accountType: "Account type",
        subscriptions: "Subscriptions",
        noSubscriptions: "No subscriptions have been registered for this gaming center.",
        managementHistory: "Management history",
        unknownUser: "Unknown user",
        noHistory: "No management history has been recorded.",
        active: "Active",
        inactive: "Inactive",
        suspended: "Suspended",
        notSubmitted: "Not submitted",
        pending: "Pending review",
        pendingPayment: "Awaiting payment",
        approved: "Approved",
        rejected: "Rejected",
        notRequired: "Approval not required",
        ownerPending: "Awaiting owner approval",
        expired: "Expired",
        canceled: "Canceled",
        legalOwnerRole: "Legal owner",
        managerRole: "Manager",
        tenantRole: "Tenant",
      }
    : {
        management: "مدیریت گیم‌نت",
        publicId: "شناسه عمومی:",
        requestStatus: "وضعیت درخواست",
        requestStatusDescription: "وضعیت بررسی و فعالیت این مجموعه",
        adminReview: "بررسی مدیر",
        legalOwnerApproval: "تأیید مالک قانونی",
        operationalStatus: "وضعیت عملیاتی",
        submitterRole: "نقش ثبت‌کننده",
        createdAt: "تاریخ ثبت",
        adminReviewedAt: "آخرین بررسی مدیر",
        ownerApprovalUpdatedAt: "آخرین تغییر تأیید مالک",
        adminRejectionReason: "دلیل رد مدیر:",
        ownerRejectionReason: "دلیل رد مالک قانونی:",
        details: "اطلاعات مجموعه",
        phone: "شماره تماس",
        province: "استان",
        city: "شهر",
        address: "نشانی",
        type: "نوع مجموعه",
        deviceCount: "تعداد دستگاه",
        description: "توضیحات",
        legalOwner: "مالک قانونی",
        ownerType: "نوع مالک",
        individual: "شخص حقیقی",
        company: "شخص حقوقی",
        companyName: "نام شرکت",
        registrationNumber: "شماره ثبت",
        representativeName: "نام نماینده",
        ownerName: "نام و نام خانوادگی",
        ownerPhone: "شماره تماس مالک",
        ownerEmail: "ایمیل مالک",
        ownerNotRegistered: "اطلاعات مالک قانونی ثبت نشده است.",
        submitter: "ثبت‌کننده درخواست",
        name: "نام",
        email: "ایمیل",
        accountType: "نوع حساب",
        subscriptions: "اشتراک‌ها",
        noSubscriptions: "اشتراکی برای این مجموعه ثبت نشده است.",
        managementHistory: "سوابق مدیریتی",
        unknownUser: "کاربر نامشخص",
        noHistory: "سابقه مدیریتی ثبت نشده است.",
        active: "فعال",
        inactive: "غیرفعال",
        suspended: "تعلیق شده",
        notSubmitted: "ارسال نشده",
        pending: "در انتظار بررسی",
        pendingPayment: "در انتظار پرداخت",
        approved: "تأیید شده",
        rejected: "رد شده",
        notRequired: "نیازی به تأیید ندارد",
        ownerPending: "در انتظار تأیید مالک",
        expired: "منقضی شده",
        canceled: "لغو شده",
        legalOwnerRole: "مالک قانونی",
        managerRole: "مدیر",
        tenantRole: "مستأجر",
      };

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
        include: {
          plan: true,
        },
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

  const reviewLabels: Record<string, string> = {
    NOT_SUBMITTED: labels.notSubmitted,
    PENDING: labels.pending,
    APPROVED: labels.approved,
    REJECTED: labels.rejected,
  };

  const ownerLabels: Record<string, string> = {
    NOT_REQUIRED: labels.notRequired,
    PENDING: labels.ownerPending,
    APPROVED: labels.approved,
    REJECTED: labels.rejected,
    EXPIRED: labels.expired,
    CANCELED: labels.canceled,
  };

  const operationLabels: Record<string, string> = {
    ACTIVE: labels.active,
    INACTIVE: labels.inactive,
    SUSPENDED: labels.suspended,
  };

  const submitterRoleLabels: Record<string, string> = {
    LEGAL_OWNER: labels.legalOwnerRole,
    MANAGER: labels.managerRole,
    TENANT: labels.tenantRole,
  };

  const subscriptionStatusLabels: Record<string, string> = {
    ACTIVE: labels.active,
    INACTIVE: labels.inactive,
    EXPIRED: labels.expired,
    CANCELED: labels.canceled,
    PENDING: labels.pending,
    PENDING_PAYMENT: labels.pendingPayment,
  };

  const formatDate = (value: Date | null | undefined) =>
    value ? formatAdminDateTime(value, locale) : "—";

  const formatNumber = (value: number | null | undefined) =>
    value === null || value === undefined
      ? "—"
      : formatAdminNumber(value, locale);

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <div>
          <span className={styles.eyebrow}>{labels.management}</span>
          <h1 className={styles.pageTitle}>{center.name}</h1>
          <p className={styles.pageDesc}>
            {labels.publicId}
            <span className={styles.ltr}>{center.publicId}</span>
          </p>
        </div>
      </header>

      <section className={styles.panel}>
        <div className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>{labels.requestStatus}</h2>
            <p className={styles.panelDesc}>
              {labels.requestStatusDescription}
            </p>
          </div>
        </div>

        <div className={styles.statusGrid}>
          <div className={styles.statusItem}>
            <span className={styles.infoLabel}>{labels.adminReview}</span>
            <StatusBadge
              label={
                reviewLabels[center.adminReviewStatus] ||
                center.adminReviewStatus
              }
              tone={reviewTone(center.adminReviewStatus)}
            />
          </div>

          <div className={styles.statusItem}>
            <span className={styles.infoLabel}>
              {labels.legalOwnerApproval}
            </span>
            <StatusBadge
              label={
                ownerLabels[center.ownerApprovalStatus] ||
                center.ownerApprovalStatus
              }
              tone={ownerTone(center.ownerApprovalStatus)}
            />
          </div>

          <div className={styles.statusItem}>
            <span className={styles.infoLabel}>
              {labels.operationalStatus}
            </span>
            <StatusBadge
              label={
                operationLabels[center.operationalStatus] ||
                center.operationalStatus
              }
              tone={operationTone(center.operationalStatus)}
            />
          </div>
        </div>

        <div className={styles.metaGrid}>
          <InfoRow label={labels.submitterRole}>
            {submitterRoleLabels[center.submitterRole] ||
              center.submitterRole}
          </InfoRow>
          <InfoRow label={labels.createdAt}>
            {formatDate(center.createdAt)}
          </InfoRow>
          <InfoRow label={labels.adminReviewedAt}>
            {formatDate(center.adminReviewedAt)}
          </InfoRow>
          <InfoRow label={labels.ownerApprovalUpdatedAt}>
            {formatDate(center.ownerApprovalUpdatedAt)}
          </InfoRow>
        </div>

        {center.adminRejectionReason && (
          <p className={styles.alertError}>
            {labels.adminRejectionReason} {center.adminRejectionReason}
          </p>
        )}

        {latestApproval?.rejectionReason && (
          <p className={styles.alertError}>
            {labels.ownerRejectionReason} {latestApproval.rejectionReason}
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
            <h2 className={styles.panelTitle}>{labels.details}</h2>
          </div>

          <div className={styles.infoList}>
            <InfoRow label={labels.name}>{center.name}</InfoRow>
            <InfoRow label={labels.phone}>{center.phone}</InfoRow>
            <InfoRow label={labels.province}>{center.province}</InfoRow>
            <InfoRow label={labels.city}>{center.city}</InfoRow>
            <InfoRow label={labels.address}>{center.address}</InfoRow>
            <InfoRow label={labels.type}>{center.type}</InfoRow>
            <InfoRow label={labels.deviceCount}>
              {formatNumber(center.deviceCount)}
            </InfoRow>
            <InfoRow label={labels.description}>
              {center.description || "—"}
            </InfoRow>
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>{labels.legalOwner}</h2>
          </div>

          {legalOwner ? (
            <div className={styles.infoList}>
              <InfoRow label={labels.ownerType}>
                {legalOwner.type === "COMPANY"
                  ? labels.company
                  : labels.individual}
              </InfoRow>

              {legalOwner.type === "COMPANY" ? (
                <>
                  <InfoRow label={labels.companyName}>
                    {legalOwner.companyName || "—"}
                  </InfoRow>
                  <InfoRow label={labels.registrationNumber}>
                    {legalOwner.companyRegistrationNumber || "—"}
                  </InfoRow>
                  <InfoRow label={labels.representativeName}>
                    {[
                      legalOwner.representativeFirstName,
                      legalOwner.representativeLastName,
                    ]
                      .filter(Boolean)
                      .join(" ") || "—"}
                  </InfoRow>
                </>
              ) : (
                <InfoRow label={labels.ownerName}>{ownerName}</InfoRow>
              )}

              <InfoRow label={labels.ownerPhone}>
                {legalOwner.phone || "—"}
              </InfoRow>
              <InfoRow label={labels.ownerEmail}>
                {legalOwner.email || "—"}
              </InfoRow>
            </div>
          ) : (
            <p className={styles.empty}>{labels.ownerNotRegistered}</p>
          )}
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>{labels.submitter}</h2>
          </div>

          <div className={styles.infoList}>
            <InfoRow label={labels.name}>
              {center.createdBy.firstName} {center.createdBy.lastName}
            </InfoRow>
            <InfoRow label={labels.phone}>
              {center.createdBy.phone}
            </InfoRow>
            <InfoRow label={labels.email}>
              {center.createdBy.email || "—"}
            </InfoRow>
            <InfoRow label={labels.accountType}>
              {t.accountTypes[
                center.createdBy.accountType as keyof typeof t.accountTypes
              ] || center.createdBy.accountType}
            </InfoRow>
          </div>
        </section>

        {canViewSubscriptions && (
          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <h2 className={styles.panelTitle}>{labels.subscriptions}</h2>
            </div>

            {center.subscriptions.length ? (
              <div className={styles.recordList}>
                {center.subscriptions.map((subscription) => (
                  <div className={styles.recordItem} key={subscription.id}>
                    <div className={styles.recordMain}>
                      <strong>{subscription.plan.name}</strong>
                      <span className={styles.recordSub}>
                        {formatDate(subscription.createdAt)}
                      </span>
                    </div>
                    <span className={styles.recordStatus}>
                      {subscriptionStatusLabels[subscription.status] ||
                        subscription.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.empty}>{labels.noSubscriptions}</p>
            )}
          </section>
        )}
      </div>

      {canViewAudit && (
        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>{labels.managementHistory}</h2>
          </div>

          {center.auditLogs.length ? (
            <div className={styles.recordList}>
              {center.auditLogs.map((log) => (
                <div className={styles.recordItem} key={log.id}>
                  <div className={styles.recordMain}>
                    <strong>
                      {t.auditActions[
                        log.action as keyof typeof t.auditActions
                      ] || log.action}
                    </strong>
                    <span className={styles.recordSub}>
                      {log.actor
                        ? `${log.actor.firstName} ${log.actor.lastName}`
                        : labels.unknownUser}
                    </span>
                  </div>
                  <span className={styles.recordSub}>
                    {formatDate(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.empty}>{labels.noHistory}</p>
          )}
        </section>
      )}
    </div>
  );
}
