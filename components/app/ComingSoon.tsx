import Link from "next/link";
import { Icon } from "./Icon";
import { Topbar } from "./Topbar";

export function ComingSoon({
  title,
  icon,
  description,
}: {
  title: string;
  icon: string;
  description: string;
}) {
  return (
    <>
      <Topbar title={title} />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md flex flex-col items-center gap-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-surface-container border border-border-subtle flex items-center justify-center text-text-secondary">
            <Icon name={icon} className="text-3xl" />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-sm text-text-secondary leading-relaxed">
              {description}
            </p>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider px-3 py-1 rounded-full border border-border-subtle bg-surface-container-low text-text-tertiary">
            Coming soon
          </span>
          <Link
            href="/studio"
            className="text-xs font-mono uppercase tracking-wider text-primary hover:text-text-primary transition-colors"
          >
            ← Back to Studio
          </Link>
        </div>
      </main>
    </>
  );
}
