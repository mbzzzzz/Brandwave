"use client";

import { toast } from "sonner";
import { Icon } from "@/components/app/Icon";

export type OutputAction = {
  icon: string;
  label: string;
  intent?: "copy" | "edit" | "download" | "regenerate" | "schedule";
};

export type OutputCardProps = {
  platform: string;
  platformIcon: string;
  platformIconColor?: string;
  model: { name: string; dotColor?: string };
  children: React.ReactNode;
  copyText?: string;
  actions?: OutputAction[];
};

const DEFAULT_ACTIONS: OutputAction[] = [
  { icon: "content_copy", label: "Copy",  intent: "copy" },
  { icon: "edit",         label: "Edit",  intent: "edit" },
];

export function OutputCard({
  platform,
  platformIcon,
  platformIconColor = "text-text-primary",
  model,
  children,
  copyText,
  actions = DEFAULT_ACTIONS,
}: OutputCardProps) {
  function handleAction(action: OutputAction) {
    switch (action.intent) {
      case "copy":
        if (copyText) {
          navigator.clipboard
            .writeText(copyText)
            .then(() => toast.success(`Copied ${platform} to clipboard`))
            .catch(() => toast.error("Could not access clipboard"));
        } else {
          toast.success(`Copied ${platform}`);
        }
        return;
      case "regenerate":
        toast.loading(`Regenerating ${platform}…`, {
          id: `regen-${platform}`,
          duration: 1200,
        });
        setTimeout(() => {
          toast.success(`${platform} regenerated`, {
            id: `regen-${platform}`,
          });
        }, 1200);
        return;
      case "schedule":
        toast(`${platform} scheduled for Thursday`);
        return;
      case "download":
        toast.success(`${platform} download started`);
        return;
      case "edit":
        toast(`${platform} editor — coming soon`);
        return;
      default:
        toast(`${action.label} — coming soon`);
    }
  }

  return (
    <article className="bg-surface-card rounded-xl border border-border-subtle p-6 flex flex-col gap-4 hover:border-outline-variant transition-colors group">
      <div className="flex justify-between items-start gap-3">
        <div className="flex items-center gap-2">
          <Icon name={platformIcon} className={platformIconColor} />
          <span className="font-mono text-xs uppercase tracking-wider text-text-secondary">
            {platform}
          </span>
        </div>
        <span className="bg-surface-container px-2 py-1 rounded font-mono text-xs text-text-tertiary flex items-center gap-1 border border-border-subtle whitespace-nowrap">
          <span
            className={`w-2 h-2 rounded-full inline-block ${
              model.dotColor ?? "bg-primary"
            }`}
          />
          {model.name}
        </span>
      </div>

      <div className="flex-1 flex flex-col">{children}</div>

      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            aria-label={a.label}
            title={a.label}
            onClick={() => handleAction(a)}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-surface hover:bg-surface-container active:scale-95 text-text-secondary hover:text-text-primary transition-all border border-border-subtle"
          >
            <Icon name={a.icon} className="text-sm" />
          </button>
        ))}
      </div>
    </article>
  );
}
