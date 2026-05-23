import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-server";
import { getWorkspaceForUser } from "@/lib/workspace";
import { listGenerationsForWorkspace } from "@/lib/generations";
import { Topbar } from "@/components/app/Topbar";
import { Icon } from "@/components/app/Icon";

const PLATFORM_COLOR: Record<string, string> = {
  PAS: "text-tertiary",
  AIDA: "text-primary",
  HSO: "text-brand-tiktok",
  BAB: "text-brand-instagram",
  STORYBRAND: "text-primary",
  INSIGHT_LIST: "text-brand-linkedin",
  CONTRARIAN: "text-brand-tiktok",
};

function formatCost(usd: string | null | undefined): string {
  if (!usd) return "$0.0000";
  const n = parseFloat(usd);
  return `$${n.toFixed(4)}`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffH = diffMs / (1000 * 60 * 60);
  if (diffH < 1) return `${Math.max(1, Math.floor(diffMs / 60000))}m ago`;
  if (diffH < 24) return `${Math.floor(diffH)}h ago`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return `${diffD}d ago`;
  return d.toLocaleDateString();
}

export default async function LibraryPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in?redirect=/library");

  const workspace = await getWorkspaceForUser(session.user.id);
  if (!workspace) redirect("/onboarding");

  const generations = await listGenerationsForWorkspace(workspace.id, 100);

  return (
    <>
      <Topbar title="Library" />

      <main className="flex-1 flex flex-col overflow-y-auto p-6 pb-32">
        <div className="max-w-5xl w-full mx-auto flex flex-col gap-6">
          <header className="flex flex-col gap-2">
            <h2 className="text-3xl font-semibold tracking-tight">
              Your generations
            </h2>
            <p className="text-sm text-text-secondary">
              Every Generate-All run is saved here. Click into one to re-open or
              copy individual outputs.
            </p>
          </header>

          {generations.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className="flex flex-col gap-3">
              {generations.map((g) => (
                <li
                  key={g.id}
                  className="bg-surface-card rounded-xl border border-border-subtle p-5 flex flex-col gap-3 hover:border-outline-variant transition-colors"
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex flex-col gap-1 min-w-0 flex-1">
                      <h3 className="text-base font-semibold text-text-primary line-clamp-1">
                        {g.source_title || g.source_url}
                      </h3>
                      <a
                        href={g.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs text-text-tertiary hover:text-text-secondary truncate"
                      >
                        {g.source_url}
                      </a>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-text-tertiary font-mono whitespace-nowrap">
                      <StatusPill status={g.status} />
                      <span>{formatCost(g.cost_usd)}</span>
                      <span>{formatDate(g.created_at)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                    {g.framework && (
                      <span className="flex items-center gap-2">
                        <Icon name="psychology" className="text-sm text-text-tertiary" />
                        <span
                          className={`font-mono uppercase tracking-wider ${
                            PLATFORM_COLOR[g.framework] ?? "text-text-primary"
                          }`}
                        >
                          {g.framework}
                        </span>
                      </span>
                    )}
                    {g.goal && (
                      <span className="flex items-center gap-2 text-text-secondary">
                        <Icon name="flag" className="text-sm text-text-tertiary" />
                        <span className="line-clamp-1">{g.goal}</span>
                      </span>
                    )}
                    {g.audience && (
                      <span className="flex items-center gap-2 text-text-secondary">
                        <Icon name="groups" className="text-sm text-text-tertiary" />
                        <span className="line-clamp-1">{g.audience}</span>
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </>
  );
}

function StatusPill({ status }: { status: string }) {
  const color =
    status === "completed"
      ? "text-emerald-400 bg-emerald-500/10"
      : status === "partial"
        ? "text-amber-400 bg-amber-500/10"
        : "text-red-400 bg-red-500/10";
  return (
    <span
      className={`px-2 py-0.5 rounded font-mono text-[10px] uppercase tracking-wider ${color}`}
    >
      {status}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="bg-surface-card rounded-xl border border-border-subtle p-12 flex flex-col items-center gap-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-surface-container border border-border-subtle flex items-center justify-center text-text-secondary">
        <Icon name="folder_copy" className="text-3xl" />
      </div>
      <div className="flex flex-col gap-2 max-w-md">
        <h3 className="text-lg font-semibold tracking-tight">
          No generations yet
        </h3>
        <p className="text-sm text-text-secondary">
          Head to the Studio, paste a blog URL, and click Generate. Every run
          gets saved here automatically.
        </p>
      </div>
      <a
        href="/studio"
        className="font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-lg bg-gradient-to-r from-primary to-brand-tiktok text-surface-card font-bold hover:opacity-90 active:scale-95 transition-all"
      >
        Open Studio
      </a>
    </div>
  );
}
