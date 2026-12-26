import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { getPrefs } from "@/lib/prefs-server";
import { passwordResetDict } from "@/lib/i18n-password-reset";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

type ResetPasswordPageProps = {
  searchParams: Promise<{
    token?: string | string[];
  }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const viewer = await getViewer();

  if (viewer) {
    redirect(viewer.accountType === "ADMIN" ? "/admin" : "/dashboard");
  }

  const { locale } = await getPrefs();
  const params = await searchParams;

  const token = typeof params.token === "string" ? params.token : "";

  return (
    <ResetPasswordForm
      t={passwordResetDict[locale].reset}
      token={token}
    />
  );
}