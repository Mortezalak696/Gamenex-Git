import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { getPrefs } from "@/lib/prefs-server";
import { authDict } from "@/lib/i18n-auth";
import LoginForm from "@/components/auth/LoginForm";

export default async function LoginPage() {
  const viewer = await getViewer();
  if (viewer) {
    redirect(viewer.accountType === "ADMIN" ? "/admin" : "/dashboard");
  }
  const { locale } = await getPrefs();
  return <LoginForm t={authDict[locale]} />;
}