
import Link from "next/link";
import { redirect } from "next/navigation";
import Logo from "@/components/site/Logo";
import { requireViewer } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { prisma } from "@/lib/prisma";
import { getPrefs } from "@/lib/prefs-server";
import { authDict } from "@/lib/i18n-auth";
import { formatDateTime, formatNumber } from "@/lib/format";
import StatusBadge from "@/components/admin/StatusBadge";
import styles from "@/components/shared/SimplePage.module.css";
import cards from "@/components/dashboard/GameCenterCards.module.css";

const ADMIN_REVIEW_LABELS: Record<string, string> = {
  NOT_SUBMITTED: "ارسال نشده",
  PENDING: "در انتظار بررسی مدیر",
  APPROVED: "تأیید مدیر",
  REJECTED: "رد شده توسط مدیر",
};

const OWNER_APPROVAL_LABELS: Record<string, string> = {
  NOT_REQUIRED: "نیازی به تأیید مالک نیست",
  PENDING: "در انتظار تأیید مالک قانونی",
  APPROVED: "تأیید مالک قانونی",
  REJECTED: "رد شده توسط مالک قانونی",
  EXPIRED: "مهلت تأیید تمام شده",
  CANCELED: "درخواست تأیید لغو شده",
};

const OPERATIONAL_LABELS: Record<string, string> = {
  ACTIVE: "فعال",
  INACTIVE: "غیرفعال",
  SUSPENDED: "تعلیق شده",
};

function getTone(status: string) {
  if (
    status === "APPROVED" ||
    status === "ACTIVE" ||
    status === "NOT_REQUIRED"
  ) {
    return "ok" as const;
  }

  if (
    status === "REJECTED" ||
    status === "SUSPENDED" ||
    status === "CANCELED" ||
    status === "EXPIRED"
  ) {
    return "danger" as const;
  }

  if (status === "PENDING") {
    return "info" as const;
  }

  return "muted" as const;
}

export default async function DashboardPage() {
  const viewer = await requireViewer();

  if (viewer.accountType === "ADMIN") {
    redirect("/admin");
  }

  const { locale } = await getPrefs();
  const t = authDict[locale].dashboard;

  const centers =
    viewer.accountType === "GAMENET_OWNER"
      ? await prisma.gameCenter.findMany({
          where: { panelOwnerId: viewer.id },
          orderBy: { createdAt: "desc" },
          include: {
            subscriptions: {
              orderBy: { createdAt: "desc" },
              take: 1,
              include: { plan: true },
            },
            ownershipHistory: {
              where: { endedAt: null },
              take: 1,
              include: {
                legalOwner: {
                  select: {
                    type: true,
                    firstName: true,
                    lastName: true,
                    companyName: true,
                  },
                },
              },
            },
          },
        })
      : [];

  return (
    <div className={styles.page}>
      <div className={styles.bar}>
        <Link href="/" aria-label="Gamer Club">
          <Logo />
        </Link>

        <form action={logoutAction}>
          <button type="submit" className="btn btn-ghost">
            {t.logout}
          </button>
        </form>
      </div>

      <div className={styles.card}>
        <h1>
          {t.welcome} {viewer.firstName}
        </h1>

        <p className={styles.muted}>
          {t.accountType}: {t.types[viewer.accountType]}
        </p>

        {viewer.accountType === "PLAYER" && (
          <p className={styles.muted}>{t.playerNote}</p>
        )}

        {viewer.accountType === "GAMENET_OWNER" && (
          <>
            <h2>گیمنت‌های من</h2>

            {centers.length === 0 ? (
              <div className={cards.empty}>
                هنوز گیمنتی ثبت نکرده‌اید.
              </div>
            ) : (
              <div className={cards.list}>
                {centers.map((center) => {
                  const latestSubscription = center.subscriptions[0];
                  const currentOwnership = center.ownershipHistory[0];
                  const legalOwner = currentOwnership?.legalOwner;

                  return (
                    <article key={center.id} className={cards.card}>
                      <div className={cards.cardHead}>
                        <h3 className={cards.name}>{center.name}</h3>
                        <StatusBadge
                          label={
                            OPERATIONAL_LABELS[center.operationalStatus] ??
                            center.operationalStatus
                          }
                          tone={getTone(center.operationalStatus)}
                        />
                      </div>

                      <div className={cards.meta}>
                        <span>
                          {center.province}، {center.city}
                        </span>
                        <span>
                          {formatNumber(center.deviceCount)} دستگاه
                        </span>
                        <span>
                          ثبت: {formatDateTime(center.createdAt)}
                        </span>
                      </div>

                      <div className={cards.meta}>
                        <span>
                          بررسی مدیر:{" "}
                          {ADMIN_REVIEW_LABELS[center.adminReviewStatus] ??
                            center.adminReviewStatus}
                        </span>
                      </div>

                      <div className={cards.meta}>
                        <span>
                          تأیید مالک:{" "}
                          {OWNER_APPROVAL_LABELS[center.ownerApprovalStatus] ??
                            center.ownerApprovalStatus}
                        </span>
                      </div>

                      {legalOwner && (
                        <p className={styles.muted}>
                          مالک قانونی:{" "}
                          {legalOwner.type === "COMPANY"
                            ? legalOwner.companyName
                            : `${legalOwner.firstName ?? ""} ${legalOwner.lastName ?? ""}`}
                        </p>
                      )}

                      {center.adminRejectionReason && (
                        <p className={cards.reason}>
                          دلیل رد توسط مدیر: {center.adminRejectionReason}
                        </p>
                      )}

                      {latestSubscription && (
                        <p className={styles.muted}>
                          اشتراک: {latestSubscription.plan.name}
                        </p>
                      )}

                      <div className={cards.actions}>
                        <Link
                          href={`/dashboard/gamecenter/${center.id}`}
                          className="btn btn-primary"
                        >
                          ورود به مدیریت گیمنت
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className={cards.actions}>
              <Link
                href="/dashboard/gamecenter/new"
                className="btn btn-primary"
              >
                ثبت گیمنت جدید
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
