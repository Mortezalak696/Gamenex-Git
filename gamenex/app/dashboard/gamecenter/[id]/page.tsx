
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireViewer } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatNumber } from "@/lib/format";
import styles from "./page.module.css";

type PageProps = {
  params: Promise<{ id: string }>;
};

const reviewLabels: Record<string, string> = {
  NOT_SUBMITTED: "ارسال نشده",
  PENDING: "در انتظار بررسی مدیر",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
};

const ownerLabels: Record<string, string> = {
  NOT_REQUIRED: "نیازی به تأیید مالک نیست",
  PENDING: "در انتظار تأیید مالک قانونی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده توسط مالک قانونی",
  EXPIRED: "مهلت تأیید تمام شده",
  CANCELED: "لغو شده",
};

const operationalLabels: Record<string, string> = {
  ACTIVE: "فعال",
  INACTIVE: "غیرفعال",
  SUSPENDED: "تعلیق شده",
};

export default async function GameCenterDashboardPage({
  params,
}: PageProps) {
  const viewer = await requireViewer();

  if (viewer.accountType !== "GAMENET_OWNER") {
    redirect("/dashboard");
  }

  const { id } = await params;
  const now = new Date();

  const center = await prisma.gameCenter.findFirst({
    where: {
      id,
      panelOwnerId: viewer.id,
    },
    include: {
      subscriptions: {
        where: {
          status: "ACTIVE",
          AND: [
            {
              OR: [
                { startsAt: null },
                { startsAt: { lte: now } },
              ],
            },
            {
              OR: [
                { endsAt: null },
                { endsAt: { gt: now } },
              ],
            },
          ],
        },
        orderBy: { createdAt: "desc" },
        take: 1,
        include: { plan: true },
      },
    },
  });

  if (!center) notFound();

  const subscription = center.subscriptions[0];

  const approved =
    center.adminReviewStatus === "APPROVED" &&
    ["NOT_REQUIRED", "APPROVED"].includes(
      center.ownerApprovalStatus
    );

  const canManage =
    approved &&
    center.operationalStatus === "ACTIVE" &&
    Boolean(subscription);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <Link href="/dashboard" className={styles.back}>
            بازگشت به داشبورد
          </Link>
          <h1>مدیریت گیمنت</h1>
          <p>پنل مدیریت مجموعه در گیمیر کلاب</p>
        </div>

        <form action={logoutAction}>
          <button type="submit" className={styles.logout}>
            خروج از حساب
          </button>
        </form>
      </header>

      <section className={styles.hero}>
        <div>
          <span className={styles.eyebrow}>مجموعه انتخاب‌شده</span>
          <h2>{center.name}</h2>
          <p>
            {center.province}، {center.city}
          </p>
        </div>

        <span
          className={`${styles.status} ${
            canManage ? styles.success : styles.pending
          }`}
        >
          {operationalLabels[center.operationalStatus] ??
            center.operationalStatus}
        </span>
      </section>

      <section className={styles.grid}>
        <article className={styles.card}>
          <span>وضعیت بررسی مدیر</span>
          <strong>
            {reviewLabels[center.adminReviewStatus] ??
              center.adminReviewStatus}
          </strong>
        </article>

        <article className={styles.card}>
          <span>تأیید مالک قانونی</span>
          <strong>
            {ownerLabels[center.ownerApprovalStatus] ??
              center.ownerApprovalStatus}
          </strong>
        </article>

        <article className={styles.card}>
          <span>تعداد دستگاه‌ها</span>
          <strong>{formatNumber(center.deviceCount)}</strong>
        </article>

        <article className={styles.card}>
          <span>اشتراک فعلی</span>
          <strong>
            {subscription
              ? subscription.plan.name
              : "اشتراک فعال ندارید"}
          </strong>
          {subscription?.endsAt && (
            <small>
              پایان اشتراک: {formatDate(subscription.endsAt)}
            </small>
          )}
        </article>
      </section>

      {!canManage ? (
        <section className={styles.notice}>
          <h3>پنل مدیریت هنوز فعال نیست</h3>
          <p>
            برای دسترسی به امکانات مدیریتی، ابتدا باید تأیید مالک
            قانونی (در صورت نیاز)، تأیید مدیر گیمیر کلاب، فعال بودن
            مجموعه و اشتراک معتبر برقرار باشد.
          </p>
          {!approved && (
            <p>
              وضعیت بررسی:{" "}
              {reviewLabels[center.adminReviewStatus] ??
                center.adminReviewStatus}
            </p>
          )}
          {approved && !subscription && (
            <p>برای استفاده از پنل، اشتراک معتبر لازم است.</p>
          )}
          {approved &&
            subscription &&
            center.operationalStatus !== "ACTIVE" && (
              <p>
                وضعیت عملیاتی مجموعه باید توسط سامانه فعال شده باشد.
              </p>
            )}
        </section>
      ) : (
        <section className={styles.welcome}>
          <h3>به پنل مدیریت {center.name} خوش آمدید</h3>
          <p>
            مجموعه شما فعال است. در مراحل بعدی امکانات مدیریت
            پروفایل، تجهیزات، بازی‌ها، مسابقات و گزارش‌ها را به این
            پنل اضافه می‌کنیم.
          </p>
        </section>
      )}

      <footer className={styles.footer}>
        <span>شناسه عمومی مجموعه: {center.publicId}</span>
        <span>تاریخ ثبت: {formatDate(center.createdAt)}</span>
      </footer>
    </main>
  );
}
