"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Icon } from "@/components/app/Icon";

type Step = 1 | 2 | 3 | 4;

const VOICE_PRESETS = [
  "Confident, technical, slight dry humor — never corporate",
  "Warm, encouraging, story-driven — like a smart friend",
  "Sharp, contrarian, willing to be wrong — Patrick McKenzie energy",
  "Punchy, visual-first, scroll-stopping — built for the feed",
];

const AUDIENCE_PRESETS = [
  "B2B SaaS founders (seed → Series A)",
  "DTC e-commerce operators, $500K–$5M ARR",
  "Senior engineers + technical leads",
  "Marketing leads at growth-stage startups",
];

const GOAL_PRESETS = [
  "Drive trial sign-ups",
  "Build credibility with my audience",
  "Get more inbound leads",
  "Position me as a thought leader",
];

export function OnboardingFlow({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [brandName, setBrandName] = useState(
    defaultName ? `${defaultName.split(" ")[0]}'s Brand` : "",
  );
  const [brandVoice, setBrandVoice] = useState("");
  const [audience, setAudience] = useState("");
  const [goal, setGoal] = useState("");
  const [busy, setBusy] = useState(false);

  function next() {
    if (step === 1 && !brandName.trim()) {
      toast.error("Give your brand a name");
      return;
    }
    if (step === 2 && !brandVoice.trim()) {
      toast.error("Pick a brand voice (or write your own)");
      return;
    }
    if (step === 3 && !audience.trim()) {
      toast.error("Describe your audience");
      return;
    }
    setStep((s) => (Math.min(s + 1, 4) as Step));
  }

  function back() {
    setStep((s) => (Math.max(s - 1, 1) as Step));
  }

  async function finish() {
    if (busy) return;
    if (!goal.trim()) {
      toast.error("Pick a goal");
      return;
    }
    setBusy(true);
    const toastId = toast.loading("Creating your workspace…");
    try {
      const res = await fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: brandName.trim(),
          brandVoice: brandVoice.trim(),
          defaultAudience: audience.trim(),
          defaultGoal: goal.trim(),
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error ?? "Failed to create workspace");
      toast.success("Workspace ready — let's generate your first content", {
        id: toastId,
      });
      router.push("/studio");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed", {
        id: toastId,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-xl flex flex-col gap-8">
      <StepDots current={step} />

      {step === 1 && (
        <StepCard
          icon="storefront"
          eyebrow={`Step ${step} of 4`}
          title="Name your brand"
          subtitle="This is the workspace you'll generate content for. You can change it later."
        >
          <input
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="e.g. Northwind Co."
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && next()}
            className="w-full bg-surface rounded-lg border border-border-subtle px-4 py-3 text-base text-text-primary outline-none focus:border-primary/50 placeholder:text-text-tertiary transition-colors"
          />
        </StepCard>
      )}

      {step === 2 && (
        <StepCard
          icon="record_voice_over"
          eyebrow={`Step ${step} of 4`}
          title="Define your brand voice"
          subtitle="Three adjectives plus what you avoid. Pick a preset or write your own — the brief generator will use it on every piece of content."
        >
          <div className="flex flex-col gap-2">
            {VOICE_PRESETS.map((preset) => (
              <PresetButton
                key={preset}
                active={brandVoice === preset}
                onClick={() => setBrandVoice(preset)}
              >
                {preset}
              </PresetButton>
            ))}
            <textarea
              value={brandVoice}
              onChange={(e) => setBrandVoice(e.target.value)}
              placeholder="…or write your own (e.g. 'Playful, irreverent, never apologetic — like Wendy's')"
              rows={2}
              className="w-full bg-surface rounded-lg border border-border-subtle px-4 py-3 text-sm text-text-primary outline-none focus:border-primary/50 placeholder:text-text-tertiary transition-colors resize-none"
            />
          </div>
        </StepCard>
      )}

      {step === 3 && (
        <StepCard
          icon="groups"
          eyebrow={`Step ${step} of 4`}
          title="Who's your audience?"
          subtitle="Be specific. 'B2B founders' is OK. 'B2B SaaS founders, seed to Series A, in fintech' is better."
        >
          <div className="flex flex-col gap-2">
            {AUDIENCE_PRESETS.map((preset) => (
              <PresetButton
                key={preset}
                active={audience === preset}
                onClick={() => setAudience(preset)}
              >
                {preset}
              </PresetButton>
            ))}
            <textarea
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="…or write your own"
              rows={2}
              className="w-full bg-surface rounded-lg border border-border-subtle px-4 py-3 text-sm text-text-primary outline-none focus:border-primary/50 placeholder:text-text-tertiary transition-colors resize-none"
            />
          </div>
        </StepCard>
      )}

      {step === 4 && (
        <StepCard
          icon="flag"
          eyebrow={`Step ${step} of 4`}
          title="What's the goal?"
          subtitle="What should this content achieve? The brief picks the marketing framework based on this."
        >
          <div className="flex flex-col gap-2">
            {GOAL_PRESETS.map((preset) => (
              <PresetButton
                key={preset}
                active={goal === preset}
                onClick={() => setGoal(preset)}
              >
                {preset}
              </PresetButton>
            ))}
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="…or write your own"
              rows={2}
              className="w-full bg-surface rounded-lg border border-border-subtle px-4 py-3 text-sm text-text-primary outline-none focus:border-primary/50 placeholder:text-text-tertiary transition-colors resize-none"
            />
          </div>
        </StepCard>
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={back}
          disabled={step === 1 || busy}
          className="font-mono text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          ← Back
        </button>

        {step < 4 ? (
          <button
            type="button"
            onClick={next}
            className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 rounded-lg bg-surface-container border border-border-subtle hover:bg-surface-container-high text-text-primary transition-colors"
          >
            Continue →
          </button>
        ) : (
          <button
            type="button"
            onClick={finish}
            disabled={busy}
            className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 rounded-lg bg-gradient-to-r from-primary to-brand-tiktok text-surface-card font-bold hover:opacity-90 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-wait"
          >
            {busy ? "Creating workspace…" : "Finish & open Studio"}
          </button>
        )}
      </div>
    </div>
  );
}

function StepDots({ current }: { current: Step }) {
  return (
    <div className="flex items-center gap-2">
      {[1, 2, 3, 4].map((n) => (
        <span
          key={n}
          className={`h-1 rounded-full transition-all ${
            n === current
              ? "bg-brand-tiktok w-12"
              : n < current
                ? "bg-primary w-8"
                : "bg-surface-container w-8"
          }`}
        />
      ))}
    </div>
  );
}

function StepCard({
  icon,
  eyebrow,
  title,
  subtitle,
  children,
}: {
  icon: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-surface-card rounded-xl border border-border-subtle p-8 flex flex-col gap-6">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-surface-container border border-border-subtle flex items-center justify-center flex-shrink-0">
          <Icon name={icon} className="text-xl text-brand-tiktok" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-wider text-text-tertiary">
            {eyebrow}
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
            {title}
          </h1>
          <p className="text-sm text-text-secondary leading-relaxed mt-1">
            {subtitle}
          </p>
        </div>
      </div>

      <div>{children}</div>
    </div>
  );
}

function PresetButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left px-4 py-2.5 rounded-lg border text-sm transition-all ${
        active
          ? "border-primary/50 bg-primary/10 text-text-primary"
          : "border-border-subtle bg-surface text-text-secondary hover:text-text-primary hover:bg-surface-container"
      }`}
    >
      {children}
    </button>
  );
}
