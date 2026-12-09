
import { redirect } from "next/navigation";
import Link from "next/link";
import { requireViewer } from "@/lib/auth";
import GameCenterForm from "@/components/dashboard/GameCenterForm";
import styles from "@/components/shared/SimplePage.module.css";

export default async function NewGameCenterPage() {
  const viewer = await requireViewer();

  if (viewer.accountType !== "GAMENET_OWNER") {
    redirect("/dashboard");
  }

  return (
    <main className={styles.page} dir="rtl">
      <div className={styles.bar}>
        <Link href="/dashboard">بازگشت به داشبورد</Link>
      </div>

      <GameCenterForm
        defaultOwnerName={`${viewer.firstName} ${viewer.lastName}`}
        defaultPhone={viewer.phone}
      />
    </main>
  );
}
