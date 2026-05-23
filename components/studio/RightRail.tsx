import { Icon } from "@/components/app/Icon";

type ModelRow = { task: string; icon: string; model: string; cost: string };
type DayDot = { day: string; tone: "primary" | "tiktok" | "idle" };

const models: ModelRow[] = [
  { task: "Text",  icon: "notes",  model: "Claude", cost: "$0.004" },
  { task: "Image", icon: "image",  model: "Imagen", cost: "$0.02"  },
  { task: "Video", icon: "movie",  model: "Veo",    cost: "$0.15"  },
];

const schedule: DayDot[] = [
  { day: "Mon", tone: "idle" },
  { day: "Tue", tone: "idle" },
  { day: "Wed", tone: "tiktok" },
  { day: "Thu", tone: "primary" },
  { day: "Fri", tone: "idle" },
  { day: "Sat", tone: "idle" },
  { day: "Sun", tone: "idle" },
];

function RailHeader({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <h3 className="font-mono text-xs text-text-secondary uppercase tracking-wider flex items-center gap-2">
      <Icon name={icon} className="text-sm" />
      {children}
    </h3>
  );
}

export function RightRail() {
  return (
    <aside className="w-80 border-l border-border-subtle bg-surface-card p-6 flex-col gap-8 overflow-y-auto hidden lg:flex flex-shrink-0">
      <section className="flex flex-col gap-3">
        <RailHeader icon="record_voice_over">Brand Voice</RailHeader>
        <div className="bg-surface rounded-xl border border-border-subtle p-4 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <p className="text-base text-text-primary italic relative z-10">
            &ldquo;Confident, technical, slight dry humor — never corporate&rdquo;
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <RailHeader icon="router">Model Routing</RailHeader>
        <div className="flex flex-col gap-2">
          {models.map((m) => (
            <div
              key={m.task}
              className="flex items-center justify-between bg-surface p-3 rounded-lg border border-border-subtle"
            >
              <div className="flex items-center gap-2">
                <Icon name={m.icon} className="text-text-tertiary text-sm" />
                <span className="text-sm text-text-primary">{m.task}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-text-secondary">
                  {m.model}
                </span>
                <span className="font-mono text-xs text-text-tertiary bg-surface-container px-1.5 py-0.5 rounded">
                  {m.cost}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <RailHeader icon="calendar_month">Quick Schedule</RailHeader>
        <div className="bg-surface rounded-xl border border-border-subtle p-4 flex justify-between items-center">
          {schedule.map((d) => {
            const isPrimary = d.tone === "primary";
            const isTiktok = d.tone === "tiktok";
            const isIdle = d.tone === "idle";
            return (
              <div
                key={d.day}
                className={`flex flex-col items-center gap-2 ${
                  isIdle ? "opacity-50" : ""
                }`}
              >
                <span
                  className={`font-mono text-[10px] uppercase ${
                    isPrimary
                      ? "text-primary font-bold"
                      : isTiktok
                      ? "text-brand-tiktok font-bold"
                      : "text-text-tertiary"
                  }`}
                >
                  {d.day}
                </span>
                <div
                  className={`w-2 h-2 rounded-full ${
                    isPrimary
                      ? "bg-primary shadow-[0_0_8px_rgba(208,188,255,0.6)]"
                      : isTiktok
                      ? "bg-brand-tiktok shadow-[0_0_8px_rgba(0,242,234,0.6)]"
                      : "bg-surface-container-high border border-border-subtle"
                  }`}
                />
              </div>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
