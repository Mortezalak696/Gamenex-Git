import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";

export async function requireOwner() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (!viewer.isOwner) redirect(viewer.accountType === "ADMIN" ? "/" : "/dashboard");
  return viewer;
}