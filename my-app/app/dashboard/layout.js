import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/app/_lib/auth";
import DashboardShell from "@/app/_components/DashboardShell";

export default async function DashboardLayout({ children }) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/signin");
  }

  return <DashboardShell initialUser={session.user}>{children}</DashboardShell>;
}
