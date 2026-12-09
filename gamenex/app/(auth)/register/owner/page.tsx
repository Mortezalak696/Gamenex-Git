import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { getPrefs } from "@/lib/prefs-server";
import { authDict } from "@/lib/i18n-auth";
import RegisterForm from "@/components/auth/RegisterForm";

export default async function RegisterOwnerPage() {
  const viewer = await getViewer();
  if (viewer) {
    redirect(viewer.accountType === "ADMIN" ? "/admin" : "/dashboard");
  }
  const { locale } = await getPrefs();
  return <RegisterForm t={authDict[locale]} accountType="GAMENET_OWNER" />;
}