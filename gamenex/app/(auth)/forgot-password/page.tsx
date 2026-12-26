import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { getPrefs } from "@/lib/prefs-server";
import { passwordResetDict } from "@/lib/i18n-password-reset";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export default async function ForgotPasswordPage() {
  const viewer = await getViewer();

  if (viewer) {
    redirect(viewer.accountType === "ADMIN" ? "/admin" : "/dashboard");
  }

  const { locale } = await getPrefs();

  return <ForgotPasswordForm t={passwordResetDict[locale].forgot} />;
}