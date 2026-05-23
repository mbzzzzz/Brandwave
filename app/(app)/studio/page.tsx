"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Topbar } from "@/components/app/Topbar";
import { Icon } from "@/components/app/Icon";
import { OutputCard } from "@/components/studio/OutputCard";
import { RightRail } from "@/components/studio/RightRail";
import { FloatingBar } from "@/components/studio/FloatingBar";

type PlatformResult<T> = { ok: true; data: T } | { ok: false; error: string };

type Outputs = {
  linkedin: PlatformResult<string>;
  instagram: PlatformResult<{ slides: string[]; caption: string }>;
  x: PlatformResult<string>;
  tiktok: PlatformResult<string>;
  meta: PlatformResult<{ headline: string; body: string }>;
  googleAds: PlatformResult<{
    headline1: string;
    headline2: string;
    description: string;
  }>;
};

type SourceInfo = { url: string; title: string; description: string };

type Brief = {
  framework: string;
  framework_rationale: string;
  hook_strategy: string;
  audience_insight: string;
  voice_descriptors: string[];
  key_proof_points: string[];
  per_platform_angles: {
    linkedin: string;
    instagram: string;
    x: string;
    tiktok: string;
    meta: string;
    googleAds: string;
  };
};

type GenerationStats = {
  total: {
    input_tokens: number;
    output_tokens: number;
    cache_creation_input_tokens: number;
    cache_read_input_tokens: number;
    estimated_cost_usd: number;
  };
  brief_usage: {
    input_tokens: number;
    output_tokens: number;
    cache_creation_input_tokens: number;
    cache_read_input_tokens: number;
    estimated_cost_usd: number;
  };
  uncached_baseline_cost_usd: number;
};

const DEFAULT_BRIEF_INPUTS = {
  goal: "Drive trial sign-ups",
  audience: "B2B SaaS founders (seed → Series A)",
  brandVoice: "Confident, technical, slight dry humor — never corporate",
};

const DEFAULT_SOURCE: SourceInfo = {
  url: "https://blog.northwind.co/saas-onboarding-tips",
  title: "5 ways we cut SaaS onboarding from 14 days to 2",
  description:
    "A deep dive into the UX patterns and technical choices that allowed us to streamline our customer journey and significantly improve activation rates.",
};

const sourceTabs = [
  { label: "URL", active: true },
  { label: "Upload" },
  { label: "Paste" },
  { label: "Notion" },
  { label: "Drive" },
];

export default function StudioPage() {
  const [url, setUrl] = useState(DEFAULT_SOURCE.url);
  const [source, setSource] = useState<SourceInfo>(DEFAULT_SOURCE);
  const [goal, setGoal] = useState(DEFAULT_BRIEF_INPUTS.goal);
  const [audience, setAudience] = useState(DEFAULT_BRIEF_INPUTS.audience);
  const [brandVoice, setBrandVoice] = useState(
    DEFAULT_BRIEF_INPUTS.brandVoice,
  );
  const [brief, setBrief] = useState<Brief | null>(null);
  const [outputs, setOutputs] = useState<Outputs | null>(null);
  const [stats, setStats] = useState<GenerationStats | null>(null);
  const [loading, setLoading] = useState(false);

  async function generate() {
    const trimmed = url.trim();
    if (!trimmed) {
      toast.error("Enter a source URL first");
      return;
    }
    setLoading(true);
    setOutputs(null);
    setBrief(null);
    setStats(null);
    const toastId = "generate-all";
    toast.loading("Analyzing source, drafting brief, generating variants…", {
      id: toastId,
      duration: 60_000,
    });
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: trimmed,
          goal,
          audience,
          brandVoice,
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.error ?? "Generation failed");
      }
      setSource(body.source);
      setBrief(body.brief ?? null);
      setOutputs(body.outputs);
      setStats(body.stats ?? null);
      const okCount = Object.values(body.outputs as Outputs).filter(
        (v) => v.ok,
      ).length;
      if (okCount === 6) {
        toast.success("All 6 variants generated", { id: toastId });
      } else {
        toast.success(
          `Generated ${okCount} of 6 variants (${6 - okCount} failed)`,
          { id: toastId },
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Generation failed";
      toast.error(msg, { id: toastId });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Topbar tabs={sourceTabs} onGenerateAll={generate} />

      <main className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col overflow-y-auto min-w-0 p-6 gap-6 pb-32">
          <SourcePanel
            url={url}
            onUrlChange={setUrl}
            source={source}
            loading={loading}
            onGenerate={generate}
          />

          <BriefConfigPanel
            goal={goal}
            audience={audience}
            brandVoice={brandVoice}
            onGoalChange={setGoal}
            onAudienceChange={setAudience}
            onBrandVoiceChange={setBrandVoice}
            disabled={loading}
          />

          {brief && <BriefDisplayPanel brief={brief} />}

          {stats && <CostPanel stats={stats} />}

          <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <LinkedInCard loading={loading} result={outputs?.linkedin} />
            <InstagramCard loading={loading} result={outputs?.instagram} />
            <XCard loading={loading} result={outputs?.x} />
            <TikTokCard loading={loading} result={outputs?.tiktok} />
            <MetaCard loading={loading} result={outputs?.meta} />
            <GoogleAdsCard loading={loading} result={outputs?.googleAds} />
          </section>
        </div>

        <RightRail />
      </main>

      <FloatingBar onGenerateAll={generate} />
    </>
  );
}

// ---------- Source panel ----------

function SourcePanel({
  url,
  onUrlChange,
  source,
  loading,
  onGenerate,
}: {
  url: string;
  onUrlChange: (next: string) => void;
  source: SourceInfo;
  loading: boolean;
  onGenerate: () => void;
}) {
  return (
    <section className="bg-surface-card rounded-xl border border-border-subtle p-6 flex flex-col gap-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />

      <div className="flex items-center gap-2 text-text-secondary font-mono text-xs relative z-10">
        <Icon name="link" className="text-base" />
        <input
          type="url"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onGenerate();
            }
          }}
          placeholder="https://..."
          disabled={loading}
          aria-label="Source URL"
          className="bg-transparent border-none outline-none flex-1 text-text-primary focus:ring-0 p-0 placeholder:text-text-tertiary disabled:opacity-60"
        />
        <button
          type="button"
          onClick={onGenerate}
          disabled={loading}
          className="font-mono text-xs uppercase tracking-wider px-3 py-1.5 rounded border border-border-subtle bg-surface hover:bg-surface-container active:scale-95 text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {loading ? "…" : "Generate"}
        </button>
      </div>

      <div className="flex items-start gap-4 p-4 bg-surface rounded-lg border border-border-subtle relative z-10">
        <div className="w-20 h-20 rounded bg-surface-container-high flex-shrink-0 overflow-hidden">
          <div className="w-full h-full bg-gradient-to-br from-primary/30 via-surface to-brand-tiktok/20" />
        </div>
        <div className="flex flex-col gap-2 min-w-0 flex-1">
          <h2 className="text-xl font-semibold text-text-primary line-clamp-2">
            {source.title}
          </h2>
          <p className="text-sm text-text-secondary line-clamp-2">
            {source.description ||
              "Click Generate to fetch the page and produce 6 platform variants."}
          </p>
        </div>
      </div>
    </section>
  );
}

// ---------- Brief config (user inputs) ----------

function BriefConfigPanel({
  goal,
  audience,
  brandVoice,
  onGoalChange,
  onAudienceChange,
  onBrandVoiceChange,
  disabled,
}: {
  goal: string;
  audience: string;
  brandVoice: string;
  onGoalChange: (v: string) => void;
  onAudienceChange: (v: string) => void;
  onBrandVoiceChange: (v: string) => void;
  disabled: boolean;
}) {
  return (
    <section className="bg-surface-card rounded-xl border border-border-subtle p-6 flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Icon name="tune" className="text-base text-brand-tiktok" />
        <h2 className="font-mono text-xs uppercase tracking-wider text-text-secondary">
          Brief
        </h2>
        <span className="text-xs text-text-tertiary">
          — drives framework selection, hooks, and per-platform angles
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <BriefInput
          label="Goal"
          value={goal}
          onChange={onGoalChange}
          placeholder="e.g. drive trial sign-ups"
          disabled={disabled}
        />
        <BriefInput
          label="Audience"
          value={audience}
          onChange={onAudienceChange}
          placeholder="e.g. B2B SaaS founders"
          disabled={disabled}
        />
        <BriefInput
          label="Brand voice"
          value={brandVoice}
          onChange={onBrandVoiceChange}
          placeholder="e.g. confident, technical, dry humor"
          disabled={disabled}
        />
      </div>
    </section>
  );
}

function BriefInput({
  label,
  value,
  onChange,
  placeholder,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-mono text-[10px] uppercase tracking-wider text-text-tertiary">
        {label}
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="bg-surface rounded-lg border border-border-subtle px-3 py-2 text-sm text-text-primary outline-none focus:border-primary/50 disabled:opacity-60 placeholder:text-text-tertiary transition-colors"
      />
    </label>
  );
}

// ---------- Brief display (after generation) ----------

function BriefDisplayPanel({ brief }: { brief: Brief }) {
  return (
    <section className="bg-surface-card rounded-xl border border-border-subtle p-6 flex flex-col gap-5 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-brand-tiktok/5 via-transparent to-primary/5 pointer-events-none" />

      <div className="flex items-center gap-2 relative z-10">
        <Icon
          name="psychology"
          filled
          className="text-base text-brand-tiktok"
        />
        <h2 className="font-mono text-xs uppercase tracking-wider text-text-secondary">
          Strategic brief
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 relative z-10">
        <BriefField label="Framework">
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="font-mono text-xs px-2 py-1 rounded bg-primary/15 text-primary border border-primary/30">
              {brief.framework}
            </span>
            <span className="text-sm text-text-secondary">
              {brief.framework_rationale}
            </span>
          </div>
        </BriefField>

        <BriefField label="Hook strategy">
          <p className="text-sm text-text-primary">{brief.hook_strategy}</p>
        </BriefField>

        <BriefField label="Audience insight">
          <p className="text-sm text-text-primary">
            {brief.audience_insight}
          </p>
        </BriefField>

        <BriefField label="Voice">
          <div className="flex gap-2 flex-wrap">
            {brief.voice_descriptors.map((v) => (
              <span
                key={v}
                className="font-mono text-xs px-2 py-1 rounded bg-surface border border-border-subtle text-text-primary"
              >
                {v}
              </span>
            ))}
          </div>
        </BriefField>
      </div>

      {brief.key_proof_points.length > 0 && (
        <div className="relative z-10">
          <BriefField label="Proof points the writers must use">
            <ul className="flex flex-col gap-1">
              {brief.key_proof_points.map((p, i) => (
                <li
                  key={i}
                  className="text-sm text-text-primary flex items-baseline gap-2"
                >
                  <span className="text-brand-tiktok">·</span>
                  {p}
                </li>
              ))}
            </ul>
          </BriefField>
        </div>
      )}

      <div className="relative z-10">
        <BriefField label="Per-platform angles">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {(
              [
                ["LinkedIn", brief.per_platform_angles.linkedin],
                ["Instagram", brief.per_platform_angles.instagram],
                ["X", brief.per_platform_angles.x],
                ["TikTok", brief.per_platform_angles.tiktok],
                ["Meta", brief.per_platform_angles.meta],
                ["Google Ads", brief.per_platform_angles.googleAds],
              ] as const
            ).map(([name, angle]) => (
              <div
                key={name}
                className="bg-surface rounded-lg border border-border-subtle p-3 flex flex-col gap-1"
              >
                <span className="font-mono text-[10px] uppercase tracking-wider text-text-tertiary">
                  {name}
                </span>
                <span className="text-xs text-text-primary leading-relaxed">
                  {angle}
                </span>
              </div>
            ))}
          </div>
        </BriefField>
      </div>
    </section>
  );
}

function BriefField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-mono text-[10px] uppercase tracking-wider text-text-tertiary">
        {label}
      </span>
      {children}
    </div>
  );
}

// ---------- Cost panel ----------

function CostPanel({ stats }: { stats: GenerationStats }) {
  const cost = stats.total.estimated_cost_usd;
  const baseline = stats.uncached_baseline_cost_usd;
  const savings = baseline - cost;
  const savingsPct = baseline > 0 ? Math.round((savings / baseline) * 100) : 0;
  const cacheHits = stats.total.cache_read_input_tokens;
  const cacheWrites = stats.total.cache_creation_input_tokens;

  function money(n: number) {
    return `$${n.toFixed(4)}`;
  }

  function tokens(n: number) {
    return n.toLocaleString();
  }

  return (
    <section className="bg-surface-card rounded-xl border border-border-subtle p-4 flex items-center gap-4 flex-wrap">
      <div className="flex items-center gap-2 text-text-secondary font-mono text-xs uppercase tracking-wider">
        <Icon name="bolt" className="text-base text-brand-tiktok" />
        <span>This run</span>
      </div>

      <Metric label="Cost" value={money(cost)} accent="primary" />
      <Metric
        label="Saved by cache"
        value={`${money(savings)} (${savingsPct}%)`}
        accent="tiktok"
      />
      <Metric label="Cache reads" value={tokens(cacheHits) + " tok"} />
      <Metric label="Cache writes" value={tokens(cacheWrites) + " tok"} />
      <Metric label="Output" value={tokens(stats.total.output_tokens) + " tok"} />
    </section>
  );
}

function Metric({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "primary" | "tiktok";
}) {
  const valueClass =
    accent === "primary"
      ? "text-primary"
      : accent === "tiktok"
        ? "text-brand-tiktok"
        : "text-text-primary";
  return (
    <div className="flex items-baseline gap-2">
      <span className="font-mono text-[10px] uppercase tracking-wider text-text-tertiary">
        {label}
      </span>
      <span className={`font-mono text-sm ${valueClass}`}>{value}</span>
    </div>
  );
}

// ---------- Card-state helpers ----------

function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="flex-1 flex flex-col gap-2 animate-pulse">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-3 rounded bg-surface-container-high"
          style={{ width: `${100 - i * 12}%` }}
        />
      ))}
    </div>
  );
}

function ErrorState({ error }: { error: string }) {
  return (
    <div className="flex-1 flex items-start gap-2 text-sm text-text-secondary p-3 rounded-lg border border-border-subtle bg-surface">
      <Icon name="error" className="text-base text-error" />
      <span className="line-clamp-3">{error}</span>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 flex items-center text-sm text-text-tertiary italic">
      {children}
    </div>
  );
}

const HAIKU_MODEL = { name: "Claude Haiku 4.5" };

// ---------- Per-platform cards ----------

function LinkedInCard({
  loading,
  result,
}: {
  loading: boolean;
  result: PlatformResult<string> | undefined;
}) {
  return (
    <OutputCard
      platform="LinkedIn Post"
      platformIcon="work"
      platformIconColor="text-brand-linkedin"
      model={HAIKU_MODEL}
      copyText={result?.ok ? result.data : undefined}
    >
      {!result && loading && <Skeleton lines={6} />}
      {!result && !loading && (
        <Empty>Generate to create a LinkedIn post.</Empty>
      )}
      {result?.ok === false && <ErrorState error={result.error} />}
      {result?.ok && (
        <p className="text-base text-text-primary flex-1 whitespace-pre-wrap">
          {result.data}
        </p>
      )}
    </OutputCard>
  );
}

function InstagramCard({
  loading,
  result,
}: {
  loading: boolean;
  result:
    | PlatformResult<{ slides: string[]; caption: string }>
    | undefined;
}) {
  const copyText = result?.ok
    ? `${result.data.slides.map((s, i) => `Slide ${i + 1}: ${s}`).join("\n")}\n\nCaption: ${result.data.caption}`
    : undefined;

  return (
    <OutputCard
      platform="Instagram Carousel"
      platformIcon="photo_camera"
      platformIconColor="text-brand-instagram"
      model={{ name: "Claude Haiku 4.5", dotColor: "bg-brand-tiktok" }}
      copyText={copyText}
      actions={[
        { icon: "content_copy", label: "Copy", intent: "copy" },
        { icon: "refresh", label: "Regenerate", intent: "regenerate" },
      ]}
    >
      {!result && loading && <Skeleton lines={4} />}
      {!result && !loading && (
        <Empty>Generate to create a 3-slide Instagram carousel.</Empty>
      )}
      {result?.ok === false && <ErrorState error={result.error} />}
      {result?.ok && (
        <div className="flex flex-col gap-3 flex-1">
          <div className="grid grid-cols-3 gap-2">
            {result.data.slides.map((label, i) => (
              <div
                key={i}
                className="bg-surface rounded-lg aspect-square border border-border-subtle overflow-hidden relative flex items-end p-2"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-surface to-brand-tiktok/10" />
                <span className="relative z-10 text-[10px] font-mono text-text-secondary line-clamp-3">
                  {label}
                </span>
              </div>
            ))}
          </div>
          <p className="text-sm text-text-secondary">{result.data.caption}</p>
        </div>
      )}
    </OutputCard>
  );
}

function XCard({
  loading,
  result,
}: {
  loading: boolean;
  result: PlatformResult<string> | undefined;
}) {
  return (
    <OutputCard
      platform="X Thread"
      platformIcon="chat"
      model={HAIKU_MODEL}
      copyText={result?.ok ? result.data : undefined}
    >
      {!result && loading && <Skeleton lines={6} />}
      {!result && !loading && (
        <Empty>Generate to create a 5-tweet thread.</Empty>
      )}
      {result?.ok === false && <ErrorState error={result.error} />}
      {result?.ok && (
        <p className="text-sm text-text-primary flex-1 whitespace-pre-wrap">
          {result.data}
        </p>
      )}
    </OutputCard>
  );
}

function TikTokCard({
  loading,
  result,
}: {
  loading: boolean;
  result: PlatformResult<string> | undefined;
}) {
  return (
    <OutputCard
      platform="TikTok Script"
      platformIcon="play_circle"
      model={{ name: "Claude Haiku 4.5", dotColor: "bg-tertiary" }}
      copyText={result?.ok ? result.data : undefined}
    >
      {!result && loading && <Skeleton lines={7} />}
      {!result && !loading && (
        <Empty>Generate to create a TikTok script.</Empty>
      )}
      {result?.ok === false && <ErrorState error={result.error} />}
      {result?.ok && (
        <div className="flex-1 bg-surface rounded-lg p-4 border border-border-subtle text-sm text-text-primary font-mono whitespace-pre-wrap">
          {result.data}
        </div>
      )}
    </OutputCard>
  );
}

function MetaCard({
  loading,
  result,
}: {
  loading: boolean;
  result: PlatformResult<{ headline: string; body: string }> | undefined;
}) {
  const copyText = result?.ok
    ? `Headline: ${result.data.headline}\nBody: ${result.data.body}`
    : undefined;

  return (
    <OutputCard
      platform="Meta Ad"
      platformIcon="campaign"
      platformIconColor="text-brand-linkedin"
      model={HAIKU_MODEL}
      copyText={copyText}
      actions={[
        { icon: "content_copy", label: "Copy", intent: "copy" },
        { icon: "refresh", label: "Regenerate", intent: "regenerate" },
      ]}
    >
      {!result && loading && <Skeleton lines={3} />}
      {!result && !loading && <Empty>Generate to create a Meta ad.</Empty>}
      {result?.ok === false && <ErrorState error={result.error} />}
      {result?.ok && (
        <div className="flex gap-4 flex-1">
          <div className="w-24 h-24 rounded-lg bg-surface border border-border-subtle overflow-hidden flex-shrink-0 relative">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-tiktok/30 via-surface to-primary/20" />
          </div>
          <div className="flex flex-col gap-2 justify-center">
            <h3 className="text-base font-semibold text-text-primary">
              {result.data.headline}
            </h3>
            <p className="text-sm text-text-secondary">{result.data.body}</p>
          </div>
        </div>
      )}
    </OutputCard>
  );
}

function GoogleAdsCard({
  loading,
  result,
}: {
  loading: boolean;
  result:
    | PlatformResult<{
        headline1: string;
        headline2: string;
        description: string;
      }>
    | undefined;
}) {
  const copyText = result?.ok
    ? `Headline 1: ${result.data.headline1}\nHeadline 2: ${result.data.headline2}\nDescription: ${result.data.description}`
    : undefined;

  return (
    <OutputCard
      platform="Google Ads RSA"
      platformIcon="search"
      model={HAIKU_MODEL}
      copyText={copyText}
    >
      {!result && loading && <Skeleton lines={4} />}
      {!result && !loading && (
        <Empty>Generate to create a Google Ads RSA.</Empty>
      )}
      {result?.ok === false && <ErrorState error={result.error} />}
      {result?.ok && (
        <div className="flex flex-col gap-3 flex-1">
          {[
            { label: "Headline 1", text: result.data.headline1, accent: true },
            { label: "Headline 2", text: result.data.headline2, accent: true },
            {
              label: "Description",
              text: result.data.description,
              accent: false,
            },
          ].map((row) => (
            <div
              key={row.label}
              className="bg-surface rounded p-3 border border-border-subtle flex flex-col gap-1"
            >
              <span className="text-[10px] text-text-tertiary uppercase font-mono tracking-wider">
                {row.label}
              </span>
              <span
                className={`text-sm ${row.accent ? "text-secondary" : "text-text-primary"}`}
              >
                {row.text}
              </span>
            </div>
          ))}
        </div>
      )}
    </OutputCard>
  );
}
