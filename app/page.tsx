import Image from "next/image";

type Screen = {
  slug: string;
  title: string;
  href: string;
  thumbnail: string;
  description: string;
  status: "mockup" | "ported";
};

const screens: Screen[] = [
  {
    slug: "content-studio",
    title: "Content Studio",
    href: "/studio",
    thumbnail: "/stitch-mockups/thumbnails/03-content-studio.png",
    description:
      "Paste a blog post, generate platform-tailored variants across LinkedIn, Instagram, X, TikTok, Meta Ads, and Google Ads.",
    status: "ported",
  },
  {
    slug: "calendar",
    title: "Content Calendar",
    href: "/calendar",
    thumbnail: "/stitch-mockups/thumbnails/04-content-calendar.png",
    description:
      "Schedule and drag-and-drop posts across every connected channel from a unified calendar view.",
    status: "ported",
  },
  {
    slug: "connections",
    title: "Platform Connections",
    href: "/connections",
    thumbnail: "/stitch-mockups/thumbnails/05-platform-connections.png",
    description:
      "Connect LinkedIn, Instagram, X, TikTok, YouTube, Meta Ads, Spotify, Apple Podcasts, and RSS.",
    status: "ported",
  },
  {
    slug: "podcast",
    title: "Podcast Builder",
    href: "/podcast",
    thumbnail: "/stitch-mockups/thumbnails/06-podcast-builder.png",
    description:
      "Turn source material into AI-narrated episodes with voice picker, script editor, and distribution.",
    status: "ported",
  },
  {
    slug: "voice",
    title: "Brand Voice Trainer",
    href: "/voice",
    thumbnail: "/stitch-mockups/thumbnails/07-brand-voice-trainer.png",
    description:
      "Train the agent on your site + past posts so generated content sounds indistinguishable from your team.",
    status: "ported",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen w-full">
      <header className="border-b border-border-subtle bg-surface-card/50 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl overflow-hidden bg-surface-container-low flex items-center justify-center shadow-[0_0_24px_rgba(208,188,255,0.25)]">
            <Image
              src="/stitch-mockups/02-brandwave-logo.svg"
              alt="Brandwave"
              width={32}
              height={32}
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight">
              Brandwave
            </span>
            <span className="text-xs text-text-secondary font-mono">
              AI Content Studio · design preview
            </span>
          </div>
          <div className="ml-auto flex items-center gap-3 text-xs text-text-secondary">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border-subtle bg-surface-container-low">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              {screens.length} screens ·{" "}
              {screens.filter((s) => s.status === "ported").length} ported
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <section className="mb-12 max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight mb-3">
            Design preview
          </h1>
          <p className="text-text-secondary leading-relaxed">
            These are the live Stitch mockups, dropped in as static HTML. Open
            any screen to see the full design. As we port each one into proper
            React, the link here will route to a real Next.js page.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {screens.map((screen) => (
            <a
              key={screen.slug}
              href={screen.href}
              className="group flex flex-col gap-4 p-4 rounded-2xl border border-border-subtle bg-surface-card hover:border-primary/40 hover:bg-surface-container transition-all duration-200"
            >
              <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-surface-container-lowest border border-border-subtle">
                <Image
                  src={screen.thumbnail}
                  alt={`${screen.title} mockup`}
                  fill
                  sizes="(max-width: 768px) 100vw, 600px"
                  className="object-cover object-top group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-semibold tracking-tight">
                    {screen.title}
                  </h2>
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border border-border-subtle text-text-secondary">
                    {screen.status}
                  </span>
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {screen.description}
                </p>
              </div>
            </a>
          ))}
        </section>

        <footer className="mt-16 pt-6 border-t border-border-subtle text-xs text-text-tertiary font-mono">
          Stitch project · 18245457433308458656 · run{" "}
          <code className="text-text-secondary">node design/fetch-stitch.mjs</code>{" "}
          to refresh
        </footer>
      </main>
    </div>
  );
}
