import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getSession } from "@/lib/auth-server";
import { getWorkspaceForUser } from "@/lib/workspace";
import { OnboardingFlow } from "./OnboardingFlow";

export default async function OnboardingPage() {
  const session = await getSession();
  if (!session) {
    redirect("/sign-in?redirect=/onboarding");
  }

  // If they already have a workspace, skip onboarding and go straight to Studio.
  const existing = await getWorkspaceForUser(session.user.id);
  if (existing && existing.onboarded_at) {
    redirect("/studio");
  }

  return (
    <div className="min-h-screen w-full bg-background text-text-primary flex flex-col">
      <header className="border-b border-border-subtle bg-surface/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link
            href="/"
            aria-label="Brandwave home"
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-surface-container-low flex items-center justify-center shadow-[0_0_15px_rgba(208,188,255,0.3)]">
              <Image
                src="/stitch-mockups/02-brandwave-logo.svg"
                alt="Brandwave"
                width={28}
                height={28}
                priority
              />
            </div>
            <span className="text-base font-semibold tracking-tight">
              Brandwave
            </span>
          </Link>

          <div className="flex items-center gap-3 text-xs text-text-secondary">
            <span className="font-mono">{session.user.email}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-6 py-12">
        <OnboardingFlow defaultName={session.user.name ?? ""} />
      </main>
    </div>
  );
}
