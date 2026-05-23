import { redirect } from "next/navigation";
import { Sidebar } from "@/components/app/Sidebar";
import { getSession } from "@/lib/auth-server";
import { getWorkspaceForUser } from "@/lib/workspace";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/sign-in");
  }

  const workspace = await getWorkspaceForUser(session.user.id);
  if (!workspace || !workspace.onboarded_at) {
    redirect("/onboarding");
  }

  return (
    <div className="flex min-h-screen w-full bg-background text-text-primary">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 relative">{children}</div>
    </div>
  );
}
