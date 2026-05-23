"use client";

import { toast } from "sonner";
import { Icon } from "./Icon";

type Tab = { label: string; active?: boolean };

export function Topbar({
  title = "Brandwave",
  tabs = [],
  onGenerateAll,
}: {
  title?: string;
  tabs?: Tab[];
  onGenerateAll?: () => void;
}) {
  function handleGenerateAll() {
    if (onGenerateAll) {
      onGenerateAll();
      return;
    }
    toast.loading("Generating all variants…", {
      id: "generate-all",
      duration: 1500,
    });
    setTimeout(() => {
      toast.success("6 variants generated", { id: "generate-all" });
    }, 1500);
  }

  return (
    <header className="flex justify-between items-center h-16 px-6 pl-16 md:pl-6 bg-surface/80 backdrop-blur-md border-b border-border-subtle flex-shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-6 min-w-0">
        <h1 className="text-xl font-bold tracking-tight truncate">{title}</h1>
        {tabs.length > 0 && (
          <nav className="hidden md:flex gap-6 items-center">
            {tabs.map((t) => (
              <button
                key={t.label}
                type="button"
                onClick={() =>
                  t.active
                    ? undefined
                    : toast(`${t.label} source — coming soon`)
                }
                className={`pb-1 font-mono text-xs uppercase tracking-wider transition-colors duration-200 ${
                  t.active
                    ? "text-brand-tiktok border-b-2 border-brand-tiktok"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        )}
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Notifications"
          onClick={() => toast("No new notifications")}
          className="hidden md:flex items-center justify-center w-10 h-10 rounded-full text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors"
        >
          <Icon name="notifications" />
        </button>
        <button
          type="button"
          aria-label="Account"
          onClick={() => toast("Account menu — coming soon")}
          className="hidden md:flex items-center justify-center w-10 h-10 rounded-full text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors"
        >
          <Icon name="account_circle" />
        </button>
        <button
          type="button"
          onClick={handleGenerateAll}
          className="bg-gradient-to-r from-primary to-brand-tiktok text-surface-card font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-lg font-bold hover:opacity-90 active:scale-95 transition-all"
        >
          Generate all
        </button>
      </div>
    </header>
  );
}
