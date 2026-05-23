import { Icon } from "@/components/app/Icon";
import { Topbar } from "@/components/app/Topbar";

type PostStatus = "Scheduled" | "Draft" | "Ready" | "Published";

type CalendarPost = {
  time: string;
  title: string;
  status: PostStatus;
  accent: string; // border-l-2 color class
  dot: string; // dot bg color class
  statusClass?: string; // optional override for status label color
};

type CalendarDay = {
  day: number;
  muted?: boolean;
  isToday?: boolean;
  post?: CalendarPost;
};

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const days: CalendarDay[] = [
  // Row 1 — trailing September
  { day: 24, muted: true },
  { day: 25, muted: true },
  { day: 26, muted: true },
  { day: 27, muted: true },
  { day: 28, muted: true },
  { day: 29, muted: true },
  { day: 30, muted: true },
  // Row 2 — Oct 1-7
  { day: 1 },
  {
    day: 2,
    post: {
      time: "10:00 AM",
      title: "Q3 Launch Announcement strategy...",
      status: "Scheduled",
      accent: "border-brand-linkedin hover:border-brand-linkedin/50",
      dot: "bg-brand-linkedin",
    },
  },
  { day: 3 },
  {
    day: 4,
    post: {
      time: "1:30 PM",
      title: "Feature teardown thread: new AI models",
      status: "Draft",
      accent: "border-[#E7E9EA] hover:border-[#E7E9EA]/50",
      dot: "bg-[#E7E9EA]",
    },
  },
  { day: 5 },
  {
    day: 6,
    isToday: true,
    post: {
      time: "4:00 PM",
      title: "Behind the scenes: Studio setup tour",
      status: "Ready",
      accent: "border-brand-instagram hover:border-brand-instagram/50",
      dot: "bg-brand-instagram",
      statusClass: "text-brand-tiktok",
    },
  },
  { day: 7 },
  // Row 3 — Oct 8-14
  { day: 8 },
  { day: 9 },
  {
    day: 10,
    post: {
      time: "6:00 PM",
      title: "Trending audio sync with new UI reveal",
      status: "Published",
      accent: "border-brand-tiktok hover:border-brand-tiktok/50",
      dot: "bg-brand-tiktok",
    },
  },
  { day: 11 },
  { day: 12 },
  { day: 13 },
  { day: 14 },
  // Row 4 — Oct 15-21
  { day: 15 },
  { day: 16 },
  { day: 17 },
  { day: 18 },
  { day: 19 },
  { day: 20 },
  { day: 21 },
  // Row 5 — Oct 22-28
  { day: 22 },
  { day: 23 },
  { day: 24 },
  { day: 25 },
  { day: 26 },
  { day: 27 },
  { day: 28 },
  // Row 6 — Oct 29-31 + leading Nov
  { day: 29 },
  { day: 30 },
  { day: 31 },
  { day: 1, muted: true },
  { day: 2, muted: true },
  { day: 3, muted: true },
  { day: 4, muted: true },
];

export default function CalendarPage() {
  return (
    <>
      <Topbar title="Calendar" />

      <main className="flex-1 overflow-auto p-4 md:p-6 pb-24 md:pb-6 relative z-10">
        {/* Month header + filters */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold text-text-primary">
              October 2023
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                className="p-1 text-text-secondary hover:text-text-primary rounded hover:bg-surface-container transition-colors"
              >
                <Icon name="chevron_left" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                className="p-1 text-text-secondary hover:text-text-primary rounded hover:bg-surface-container transition-colors"
              >
                <Icon name="chevron_right" />
              </button>
            </div>
            <div className="flex items-center gap-3 ml-2">
              <button
                type="button"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border-subtle bg-surface-container-low hover:bg-surface-container transition-colors text-sm text-text-secondary"
              >
                <Icon name="filter_list" className="text-[16px]" />
                All Platforms
                <Icon name="expand_more" className="text-[16px]" />
              </button>
              <button
                type="button"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border-subtle bg-surface-container-low hover:bg-surface-container transition-colors text-sm text-text-secondary"
              >
                Status: All
                <Icon name="expand_more" className="text-[16px]" />
              </button>
            </div>
          </div>
          <button
            type="button"
            className="font-mono text-xs uppercase tracking-wider text-text-secondary px-3 py-1.5 border border-border-subtle rounded-md hover:bg-surface-container transition-colors"
          >
            Today
          </button>
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-px bg-border-subtle rounded-xl overflow-hidden border border-border-subtle">
          {/* Day-of-week headers */}
          {weekdays.map((wd) => (
            <div
              key={wd}
              className="bg-surface-card p-3 text-center border-b border-border-subtle"
            >
              <span className="font-mono text-xs uppercase tracking-wider text-text-secondary">
                {wd}
              </span>
            </div>
          ))}

          {/* Day cells */}
          {days.map((d, i) => {
            const base =
              "bg-surface-card p-2 min-h-[120px] relative transition-colors";
            const interactive = d.muted
              ? "opacity-50"
              : "group hover:bg-surface-container-low";
            const todayClass = d.isToday
              ? "ring-1 ring-inset ring-brand-tiktok bg-surface-container-lowest"
              : "";

            return (
              <div
                key={`${d.day}-${i}`}
                className={`${base} ${interactive} ${todayClass}`}
              >
                <span
                  className={`text-sm font-medium ${
                    d.muted
                      ? "text-text-secondary"
                      : d.isToday
                        ? "text-brand-tiktok"
                        : "text-text-primary"
                  }`}
                >
                  {d.day}
                </span>

                {d.isToday && (
                  <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-brand-tiktok" />
                )}

                {d.post && (
                  <div
                    className={`mt-2 bg-surface-container rounded-md border-l-2 ${d.post.accent} p-2 cursor-grab active:cursor-grabbing transition-all group/card`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${d.post.dot}`}
                        />
                        <span className="font-mono text-[10px] text-text-secondary leading-none">
                          {d.post.time}
                        </span>
                      </div>
                      <Icon
                        name="drag_indicator"
                        className="text-[14px] text-text-tertiary opacity-0 group-hover/card:opacity-100 transition-opacity cursor-grab"
                      />
                    </div>
                    <p className="text-sm text-text-primary line-clamp-2 leading-tight">
                      {d.post.title}
                    </p>
                    <div className="mt-2 inline-flex items-center px-1.5 py-0.5 rounded-sm bg-surface-container-high border border-border-subtle">
                      <span
                        className={`font-mono text-[9px] uppercase tracking-wider ${
                          d.post.statusClass ?? "text-text-secondary"
                        }`}
                      >
                        {d.post.status}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
