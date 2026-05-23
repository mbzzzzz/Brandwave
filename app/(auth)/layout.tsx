import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full grid lg:grid-cols-2 bg-background">
      <main className="flex flex-col items-center justify-center px-6 py-12 relative">
        <Link
          href="/"
          aria-label="Brandwave home"
          className="absolute top-6 left-6 flex items-center gap-3"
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
          <span className="text-base font-semibold tracking-tight text-text-primary">
            Brandwave
          </span>
        </Link>

        <div className="w-full max-w-sm">{children}</div>
      </main>

      <aside className="hidden lg:flex flex-col justify-between p-12 bg-surface-card border-l border-border-subtle relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-brand-tiktok/10 pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-2">
          <span className="font-mono text-xs uppercase tracking-wider text-text-secondary">
            Brandwave
          </span>
          <h2 className="text-3xl font-semibold tracking-tight text-text-primary leading-tight">
            One source.
            <br />
            Six platforms.
            <br />
            In your brand voice.
          </h2>
        </div>

        <div className="relative z-10 flex flex-col gap-6 text-sm text-text-secondary leading-relaxed">
          <p>
            Paste a blog post, set your goal and audience, and Brandwave picks a
            marketing framework, drafts a strategic brief, and writes
            platform-tailored content using Claude.
          </p>
          <ul className="flex flex-col gap-2 text-xs font-mono text-text-tertiary">
            <li className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-brand-tiktok" />
              Strategic brief picks the framework (PAS, AIDA, Contrarian, …)
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-brand-tiktok" />
              Per-platform personas: LinkedIn / IG / X / TikTok / Meta / Google
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-brand-tiktok" />
              Prompt caching → ~60% cheaper than naive prompting
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
