import { Icon } from "@/components/app/Icon";
import { Topbar } from "@/components/app/Topbar";

const sourceTabs = [
  { label: "URL" },
  { label: "Upload", active: true },
  { label: "Notion" },
];

const voices = [
  {
    name: "Marcus (Tech Host)",
    face: "face_6",
    tags: ["Deep", "Authoritative"],
    active: true,
  },
  {
    name: "Sarah (Calm Female)",
    face: "face_3",
    tags: ["Warm", "Paced"],
  },
  {
    name: "Leo (Energetic)",
    face: "face_5",
    tags: ["Fast", "Upbeat"],
  },
];

const distribution = [
  {
    name: "Spotify",
    icon: "podcasts",
    color: "#1DB954",
    enabled: true,
  },
  {
    name: "Apple Podcasts",
    icon: "ios",
    color: "#B150E2",
    enabled: true,
  },
  {
    name: "RSS Feed",
    icon: "rss_feed",
    color: "#F26522",
    enabled: false,
  },
];

// Played (brand-tiktok) bars, then primary (current/active), then surface-bright (unplayed)
const playedBars = [4, 8, 12, 6, 16, 10, 20, 14, 8, 4];
const activeBars = [12, 16, 8, 24, 12, 20, 6];
const unplayedBars = [
  14, 8, 16, 4, 10, 18, 12, 6, 20, 14, 8, 12, 4, 16, 10, 22, 8,
];

export default function PodcastPage() {
  return (
    <>
      <Topbar title="Podcast Builder" tabs={sourceTabs} />

      <main className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-6 w-full max-w-[1440px] mx-auto p-6 pb-32">
          {/* Top Row: Source & Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Source Input */}
            <div className="lg:col-span-2 bg-surface-card rounded-xl border border-border-subtle p-6 flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
                  <Icon name="link" className="text-primary" />
                  Source Content
                </h2>
                <span className="font-mono text-xs uppercase tracking-wider text-brand-tiktok bg-brand-tiktok/10 px-2 py-1 rounded-md border border-brand-tiktok/20">
                  Parsed Successfully
                </span>
              </div>
              <div className="flex gap-2 w-full">
                <div className="flex-1 bg-surface border border-border-subtle rounded-lg flex items-center px-4 py-3 transition-all focus-within:border-secondary focus-within:shadow-[0_0_0_1px_var(--color-secondary,#4cd7f6)]">
                  <Icon
                    name="public"
                    className="text-text-secondary mr-3 text-[18px]"
                  />
                  <input
                    className="bg-transparent border-none outline-none w-full text-text-primary text-sm"
                    readOnly
                    type="text"
                    defaultValue="https://blog.brandwave.ai/future-of-ai-voices"
                  />
                </div>
                <button
                  type="button"
                  className="bg-surface-container hover:bg-surface-container-high border border-border-subtle rounded-lg px-4 py-2 text-text-primary font-mono text-xs uppercase tracking-wider transition-colors flex items-center gap-2"
                >
                  <Icon name="refresh" className="text-[16px]" /> Re-sync
                </button>
              </div>
            </div>

            {/* Distribution Checklist */}
            <div className="bg-surface-card rounded-xl border border-border-subtle p-6 flex flex-col gap-4">
              <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
                <Icon name="publish" className="text-primary" />
                Distribution
              </h2>
              <div className="flex flex-col gap-3 mt-2">
                {distribution.map((d) => (
                  <div
                    key={d.name}
                    className="flex items-center justify-between cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-md flex items-center justify-center border"
                        style={{
                          backgroundColor: `${d.color}1a`,
                          borderColor: `${d.color}33`,
                        }}
                      >
                        <Icon
                          name={d.icon}
                          className="text-[18px]"
                        />
                      </div>
                      <span className="text-text-primary text-sm group-hover:text-white transition-colors">
                        {d.name}
                      </span>
                    </div>
                    <div
                      className={`relative inline-flex items-center w-10 h-5 rounded-full transition-colors ${
                        d.enabled
                          ? "bg-brand-tiktok"
                          : "bg-surface-container border border-border-subtle"
                      }`}
                      aria-hidden
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                          d.enabled ? "translate-x-5" : "translate-x-0.5"
                        }`}
                        style={{
                          boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Middle Row: Editor & Voice */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[400px]">
            {/* Script Editor */}
            <div className="lg:col-span-2 bg-surface-card rounded-xl border border-border-subtle flex flex-col overflow-hidden relative">
              {/* Editor Header */}
              <div className="px-6 py-4 border-b border-border-subtle flex justify-between items-center bg-surface-card/50">
                <div className="flex items-center gap-3">
                  <h3 className="text-base font-semibold text-text-primary flex items-center gap-2">
                    <Icon
                      name="edit_document"
                      className="text-secondary text-[20px]"
                    />
                    Script Draft
                  </h3>
                  <span className="font-mono text-xs uppercase tracking-wider text-text-secondary bg-surface-container px-2 py-0.5 rounded border border-border-subtle">
                    ~4 mins
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    title="Regenerate"
                    className="p-1.5 text-text-secondary hover:text-white hover:bg-surface-container rounded-md transition-colors"
                  >
                    <Icon name="cycle" className="text-[18px]" />
                  </button>
                  <button
                    type="button"
                    title="Format"
                    className="p-1.5 text-text-secondary hover:text-white hover:bg-surface-container rounded-md transition-colors"
                  >
                    <Icon
                      name="format_align_left"
                      className="text-[18px]"
                    />
                  </button>
                </div>
              </div>

              {/* Editor Body */}
              <div className="flex-1 p-6 overflow-y-auto bg-surface-container-lowest/50 relative">
                <div className="absolute right-6 top-6 bg-primary/10 border border-primary/20 text-primary font-mono text-xs uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  AI Assisting
                </div>
                <div className="text-base text-on-surface leading-relaxed max-w-2xl mx-auto space-y-6">
                  <p>
                    <span className="text-brand-tiktok font-bold">
                      [Intro Music Fades In]
                    </span>
                  </p>
                  <p>
                    <strong className="text-white">Host:</strong> Welcome back
                    to another episode of Brandwave Insights. Today,
                    we&apos;re diving deep into the future of synthetic media,
                    specifically looking at how AI voice generation is
                    reshaping content creation at scale.
                  </p>
                  <p>
                    If you&apos;ve read our latest blog post, you know we
                    touched on the uncanny valley. But we&apos;re moving past
                    that now.
                  </p>
                  <div className="p-4 border-l-2 border-secondary bg-secondary/5 rounded-r-lg relative group">
                    <button
                      type="button"
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-text-secondary hover:text-white bg-surface-container p-1 rounded"
                    >
                      <Icon name="edit" className="text-[16px]" />
                    </button>
                    <p>
                      <strong className="text-secondary">
                        AI Suggestion (Transition):
                      </strong>{" "}
                      The models aren&apos;t just mimicking tone anymore; they
                      are understanding context. They know when to pause,
                      when to breathe, and when to emphasize a critical
                      point.
                    </p>
                  </div>
                  <p>
                    <strong className="text-white">Host:</strong> Let&apos;s
                    look at the data. Content teams using generative audio
                    are seeing a 40% reduction in production time while
                    maintaining audience engagement metrics parity with
                    human-read pieces.
                  </p>
                  <p>
                    <span className="text-brand-tiktok font-bold">
                      [Sound Effect: Subtle Whoosh]
                    </span>
                  </p>
                  <p>
                    <strong className="text-white">Host:</strong> So, how do
                    you implement this without losing your brand&apos;s
                    unique soul? It comes down to voice cloning and precise
                    parameter tuning...
                  </p>
                </div>
              </div>
            </div>

            {/* Voice Picker */}
            <div className="bg-surface-card rounded-xl border border-border-subtle p-6 flex flex-col gap-4">
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
                  <Icon name="record_voice_over" className="text-primary" />
                  Voice Profile
                </h2>
                <button
                  type="button"
                  className="text-brand-tiktok text-sm font-medium hover:underline"
                >
                  Manage
                </button>
              </div>

              <div className="flex flex-col gap-3">
                {voices.map((v) => (
                  <div
                    key={v.name}
                    className={`group rounded-lg p-3 flex items-center gap-4 cursor-pointer transition-colors relative overflow-hidden border ${
                      v.active
                        ? "bg-primary/10 border-primary/30 hover:bg-primary/20"
                        : "bg-surface-container-low border-border-subtle hover:bg-surface-container"
                    }`}
                  >
                    {v.active && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                    )}
                    <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center border border-border-subtle relative">
                      <Icon
                        name={v.face}
                        className={
                          v.active ? "text-text-primary" : "text-text-secondary"
                        }
                      />
                      {v.active && (
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-primary rounded-full border-2 border-surface-card flex items-center justify-center">
                          <Icon
                            name="check"
                            filled
                            className="text-white text-[10px]"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div
                        className={`font-medium text-sm ${
                          v.active ? "text-white" : "text-text-secondary"
                        }`}
                      >
                        {v.name}
                      </div>
                      <div className="text-text-secondary text-xs flex gap-2 mt-1">
                        {v.tags.map((t) => (
                          <span
                            key={t}
                            className={`bg-surface px-1.5 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider ${
                              v.active ? "" : "border border-border-subtle"
                            }`}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Play ${v.name}`}
                      className={`w-8 h-8 rounded-full bg-surface-card border border-border-subtle flex items-center justify-center transition-colors z-10 ${
                        v.active
                          ? "text-text-primary hover:text-brand-tiktok"
                          : "text-text-secondary hover:text-brand-tiktok"
                      }`}
                    >
                      <Icon
                        name="play_arrow"
                        filled
                        className="text-[18px]"
                      />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="mt-2 w-full py-2 border border-dashed border-border-subtle rounded-lg text-text-secondary hover:text-white hover:border-text-secondary transition-colors text-sm flex items-center justify-center gap-2"
              >
                <Icon name="add" className="text-[18px]" /> Clone New Voice
              </button>
            </div>
          </div>

          {/* Bottom Preview: Audio Waveform */}
          <div className="bg-surface-card rounded-xl border border-border-subtle p-6 flex flex-col gap-6 relative overflow-hidden">
            {/* decorative background blur */}
            <div className="absolute -top-20 -left-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex justify-between items-center z-10 relative">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  aria-label="Play"
                  className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-transform shadow-lg shadow-primary/20"
                >
                  <Icon
                    name="play_arrow"
                    filled
                    className="text-[28px]"
                  />
                </button>
                <div className="flex flex-col">
                  <span className="text-base font-semibold text-white">
                    Finalizing Audio Render...
                  </span>
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-text-secondary">
                    <span className="text-brand-tiktok">01:24</span>
                    <span>/</span>
                    <span>04:12</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  className="px-4 py-2 rounded-md bg-surface-container border border-border-subtle text-text-primary hover:bg-surface-container-high transition-colors text-sm flex items-center gap-2"
                >
                  <Icon name="download" className="text-[18px]" /> Export
                </button>
                <button
                  type="button"
                  className="px-4 py-2 rounded-md bg-surface-container border border-border-subtle text-text-primary hover:bg-surface-container-high transition-colors text-sm flex items-center gap-2"
                >
                  <Icon name="share" className="text-[18px]" /> Share
                </button>
              </div>
            </div>

            {/* Waveform Visualization */}
            <div className="h-24 w-full flex items-center justify-center gap-1 z-10 mt-4 relative">
              {/* Progress Line */}
              <div className="absolute left-[30%] top-0 bottom-0 w-px bg-brand-tiktok shadow-[0_0_8px_#00F2EA] z-20" />

              <div className="flex items-end gap-1 w-full h-full opacity-60">
                {playedBars.map((h, i) => (
                  <div
                    key={`p-${i}`}
                    className="w-1.5 bg-brand-tiktok rounded-full"
                    style={{ height: `${h * 4}px` }}
                  />
                ))}
                {activeBars.map((h, i) => (
                  <div
                    key={`a-${i}`}
                    className="w-1.5 bg-primary rounded-full"
                    style={{ height: `${h * 4}px` }}
                  />
                ))}
                {unplayedBars.map((h, i) => (
                  <div
                    key={`u-${i}`}
                    className="w-1.5 bg-surface-container-high rounded-full"
                    style={{ height: `${h * 4}px` }}
                  />
                ))}

                {/* Fade out edge */}
                <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-r from-transparent to-surface-card z-20 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
