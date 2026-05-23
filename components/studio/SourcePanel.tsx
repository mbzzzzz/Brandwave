import { Icon } from "@/components/app/Icon";

type Source = {
  url: string;
  title: string;
  description: string;
};

export function SourcePanel({ source }: { source: Source }) {
  return (
    <section className="bg-surface-card rounded-xl border border-border-subtle p-6 flex flex-col gap-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />

      <div className="flex items-center gap-2 text-text-secondary font-mono text-xs relative z-10">
        <Icon name="link" className="text-base" />
        <input
          type="text"
          value={source.url}
          readOnly
          aria-label="Source URL"
          className="bg-transparent border-none outline-none flex-1 text-text-primary focus:ring-0 p-0"
        />
      </div>

      <div className="flex items-start gap-4 p-4 bg-surface rounded-lg border border-border-subtle relative z-10">
        <div className="w-20 h-20 rounded bg-surface-container-high flex-shrink-0 flex items-center justify-center overflow-hidden">
          <div className="w-full h-full bg-gradient-to-br from-primary/30 via-surface to-brand-tiktok/20" />
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold text-text-primary">
            {source.title}
          </h2>
          <p className="text-sm text-text-secondary line-clamp-2">
            {source.description}
          </p>
        </div>
      </div>
    </section>
  );
}
