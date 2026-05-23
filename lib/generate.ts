import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import { getAnthropic, MODEL } from "./anthropic";
import type { ExtractedSource } from "./extract";
import {
  type Brief,
  type BriefInputs,
  type BriefUsage,
  SYSTEM,
  sourceContext,
  generateBrief,
  renderBriefForPrompt,
} from "./brief";
import {
  PERSONAS,
  renderPersona,
  type PlatformKey,
} from "./personas";
import { renderFrameworkStructure } from "./frameworks";

export type InstagramOutput = { slides: string[]; caption: string };
export type MetaAdOutput = { headline: string; body: string };
export type GoogleAdsOutput = {
  headline1: string;
  headline2: string;
  description: string;
};

export type PlatformResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type UsageStats = {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens: number;
  cache_read_input_tokens: number;
  estimated_cost_usd: number;
};

export type Outputs = {
  linkedin: PlatformResult<string>;
  instagram: PlatformResult<InstagramOutput>;
  x: PlatformResult<string>;
  tiktok: PlatformResult<string>;
  meta: PlatformResult<MetaAdOutput>;
  googleAds: PlatformResult<GoogleAdsOutput>;
};

const PRICING = {
  input_per_mtok: 1.0,
  output_per_mtok: 5.0,
  cache_write_multiplier: 1.25,
  cache_read_multiplier: 0.1,
} as const;

type CallResult = { text: string; usage: UsageStats };

async function callPlatformClaude(opts: {
  source: ExtractedSource;
  brief: Brief;
  platform: PlatformKey;
  instruction: string;
  prefill?: string;
  maxTokens?: number;
}): Promise<CallResult> {
  const client = getAnthropic();

  const persona = PERSONAS[opts.platform];
  const briefSummary = renderBriefForPrompt(opts.brief, opts.platform);
  const frameworkStructure = renderFrameworkStructure(opts.brief.framework);

  // Variable portion gets composed AFTER the cached source. The brief's
  // platform angle differs per call, so it can't go inside the cached prefix
  // even if cached prefix sharing across platforms is appealing.
  const variableContent = [
    briefSummary,
    "",
    frameworkStructure,
    "",
    renderPersona(persona),
    "",
    "Your task for this generation:",
    opts.instruction,
    "",
    "Apply the framework structure above. Use one of the hook patterns listed for this platform. Avoid the anti-patterns at all costs. Preserve every proof point from the brief.",
  ].join("\n");

  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: [
        {
          type: "text",
          text: sourceContext(opts.source),
          cache_control: { type: "ephemeral" },
        },
        {
          type: "text",
          text: variableContent,
        },
      ],
    },
  ];

  if (opts.prefill) {
    messages.push({ role: "assistant", content: opts.prefill });
  }

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 1024,
    system: SYSTEM,
    messages,
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude returned no text content");
  }

  const u = response.usage;
  const cache_creation = u.cache_creation_input_tokens ?? 0;
  const cache_read = u.cache_read_input_tokens ?? 0;
  const cost =
    (u.input_tokens / 1_000_000) * PRICING.input_per_mtok +
    (cache_creation / 1_000_000) *
      PRICING.input_per_mtok *
      PRICING.cache_write_multiplier +
    (cache_read / 1_000_000) *
      PRICING.input_per_mtok *
      PRICING.cache_read_multiplier +
    (u.output_tokens / 1_000_000) * PRICING.output_per_mtok;

  return {
    text: (opts.prefill ?? "") + textBlock.text,
    usage: {
      input_tokens: u.input_tokens,
      output_tokens: u.output_tokens,
      cache_creation_input_tokens: cache_creation,
      cache_read_input_tokens: cache_read,
      estimated_cost_usd: cost,
    },
  };
}

function parseJson<T>(raw: string): T {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new Error(`No JSON object in response: ${raw.slice(0, 120)}`);
  }
  return JSON.parse(raw.slice(start, end + 1)) as T;
}

const TEXT_INSTRUCTIONS: Record<
  "linkedin" | "x" | "tiktok",
  { instruction: string; maxTokens: number }
> = {
  linkedin: {
    instruction: `Write the LinkedIn post. Output ONLY the post text, no preamble.`,
    maxTokens: 800,
  },
  x: {
    instruction: `Write the 5-tweet X thread. Output ONLY the thread, numbered "1/5" through "5/5", one blank line between tweets.`,
    maxTokens: 800,
  },
  tiktok: {
    instruction: `Write the TikTok script. Output ONLY the script with scene directions in brackets and voiceover lines in quotes.`,
    maxTokens: 800,
  },
};

const JSON_INSTRUCTIONS: Record<
  "instagram" | "meta" | "googleAds",
  { instruction: string; maxTokens: number }
> = {
  instagram: {
    instruction: `Write the Instagram carousel. Return ONLY valid JSON in this exact shape (no prose, no markdown):
{
  "slides": ["Slide 1 title — under 30 chars", "Slide 2 title — under 30 chars", "Slide 3 title — under 30 chars"],
  "caption": "Caption under 200 chars, ending with 3-5 relevant hashtags"
}`,
    maxTokens: 500,
  },
  meta: {
    instruction: `Write the Meta ad. Return ONLY valid JSON in this exact shape (no prose, no markdown):
{
  "headline": "Under 40 chars",
  "body": "Under 90 chars"
}`,
    maxTokens: 300,
  },
  googleAds: {
    instruction: `Write the Google Ads RSA. Return ONLY valid JSON in this exact shape (no prose, no markdown):
{
  "headline1": "Under 30 chars",
  "headline2": "Under 30 chars",
  "description": "Under 90 chars"
}`,
    maxTokens: 300,
  },
};

async function generateText(
  source: ExtractedSource,
  brief: Brief,
  platform: "linkedin" | "x" | "tiktok",
) {
  const { instruction, maxTokens } = TEXT_INSTRUCTIONS[platform];
  const { text, usage } = await callPlatformClaude({
    source,
    brief,
    platform,
    instruction,
    maxTokens,
  });
  return { data: text.trim(), usage };
}

async function generateJson<T>(
  source: ExtractedSource,
  brief: Brief,
  platform: "instagram" | "meta" | "googleAds",
) {
  const { instruction, maxTokens } = JSON_INSTRUCTIONS[platform];
  const { text, usage } = await callPlatformClaude({
    source,
    brief,
    platform,
    instruction,
    prefill: "{",
    maxTokens,
  });
  return { data: parseJson<T>(text), usage };
}

export type GenerationStats = {
  total: UsageStats;
  brief_usage: BriefUsage;
  uncached_baseline_cost_usd: number;
};

export type GenerationBundle = {
  outputs: Outputs;
  brief: Brief;
  stats: GenerationStats;
};

export async function generateAll(
  source: ExtractedSource,
  inputs: BriefInputs,
): Promise<GenerationBundle> {
  // Step 1: brief. Also writes the source cache that the 6 platform calls below
  // will read.
  const { brief, usage: briefUsage } = await generateBrief(source, inputs);

  // Step 2: fan out 6 platform calls in parallel. All share the cached source.
  const results = await Promise.allSettled([
    generateText(source, brief, "linkedin"),
    generateJson<InstagramOutput>(source, brief, "instagram"),
    generateText(source, brief, "x"),
    generateText(source, brief, "tiktok"),
    generateJson<MetaAdOutput>(source, brief, "meta"),
    generateJson<GoogleAdsOutput>(source, brief, "googleAds"),
  ]);

  const [linkedin, instagram, x, tiktok, meta, googleAds] = results;

  const total: UsageStats = {
    input_tokens: briefUsage.input_tokens,
    output_tokens: briefUsage.output_tokens,
    cache_creation_input_tokens: briefUsage.cache_creation_input_tokens,
    cache_read_input_tokens: briefUsage.cache_read_input_tokens,
    estimated_cost_usd: briefUsage.estimated_cost_usd,
  };

  function accumulate<T>(
    r: PromiseSettledResult<{ data: T; usage: UsageStats }>,
  ): PlatformResult<T> {
    if (r.status === "fulfilled") {
      total.input_tokens += r.value.usage.input_tokens;
      total.output_tokens += r.value.usage.output_tokens;
      total.cache_creation_input_tokens +=
        r.value.usage.cache_creation_input_tokens;
      total.cache_read_input_tokens += r.value.usage.cache_read_input_tokens;
      total.estimated_cost_usd += r.value.usage.estimated_cost_usd;
      return { ok: true, data: r.value.data };
    }
    const err = r.reason;
    const message =
      err instanceof Error
        ? err.message
        : typeof err === "string"
          ? err
          : "Generation failed";
    return { ok: false, error: message };
  }

  const outputs: Outputs = {
    linkedin: accumulate(linkedin),
    instagram: accumulate(instagram),
    x: accumulate(x),
    tiktok: accumulate(tiktok),
    meta: accumulate(meta),
    googleAds: accumulate(googleAds),
  };

  const cached_token_total =
    total.cache_creation_input_tokens + total.cache_read_input_tokens;
  const uncached_baseline_cost_usd =
    ((total.input_tokens + cached_token_total) / 1_000_000) *
      PRICING.input_per_mtok +
    (total.output_tokens / 1_000_000) * PRICING.output_per_mtok;

  return {
    outputs,
    brief,
    stats: {
      total,
      brief_usage: briefUsage,
      uncached_baseline_cost_usd,
    },
  };
}
