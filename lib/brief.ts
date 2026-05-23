import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import { getAnthropic, MODEL } from "./anthropic";
import type { ExtractedSource } from "./extract";
import { renderFrameworksMenu, FRAMEWORK_INDEX } from "./frameworks";

export type BriefInputs = {
  goal: string;
  audience: string;
  brandVoice: string;
};

export type Brief = {
  // Single framework chosen from FRAMEWORKS for this generation.
  framework: string;
  framework_rationale: string;

  // Psychology hooks chosen for this content (curiosity gap, contrarian,
  // specific number, social proof, pattern interrupt, etc.).
  hook_strategy: string;

  // What this audience actually cares about — feeds into platform generators.
  audience_insight: string;

  // 3 voice descriptors the platform generators apply consistently.
  voice_descriptors: string[];

  // Specific numbers, quotes, names from the source the generators MUST preserve.
  key_proof_points: string[];

  // Per-platform angle — how each platform should approach this content.
  per_platform_angles: {
    linkedin: string;
    instagram: string;
    x: string;
    tiktok: string;
    meta: string;
    googleAds: string;
  };
};

export type BriefUsage = {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens: number;
  cache_read_input_tokens: number;
  estimated_cost_usd: number;
};

const PRICING = {
  input_per_mtok: 1.0,
  output_per_mtok: 5.0,
  cache_write_multiplier: 1.25,
  cache_read_multiplier: 0.1,
} as const;

// Shared with generate.ts so platform calls hit the same cache key as the brief call.
export const SYSTEM = `You are Brandwave, a senior marketing strategist and copy director.
You analyze source material and decide HOW to position it for social platforms — picking the right marketing framework, identifying the psychology that will land with the audience, and giving each platform a specific angle.
You write with confidence. Never hedge. Pick one framework, not three.
Always preserve specific numbers, dates, statistics, and proper nouns from the source.`;

export function sourceContext(source: ExtractedSource): string {
  return [
    `Source URL: ${source.url}`,
    `Source title: ${source.title}`,
    source.description ? `Source description: ${source.description}` : "",
    "",
    "Source content:",
    source.text,
  ]
    .filter(Boolean)
    .join("\n");
}

function briefInstruction(inputs: BriefInputs): string {
  return `Brief inputs from the marketer:
- Goal: ${inputs.goal}
- Audience: ${inputs.audience}
- Brand voice: ${inputs.brandVoice}

Available marketing frameworks (choose exactly one):
${renderFrameworksMenu()}

Your job: read the source above, take the marketer's goal/audience/voice, and produce a content brief that downstream platform-specific writers will use.

Return ONLY valid JSON in this exact shape (no prose, no markdown):
{
  "framework": "ID of the chosen framework (e.g. PAS, AIDA, HSO, BAB, STORYBRAND, INSIGHT_LIST, CONTRARIAN)",
  "framework_rationale": "One sentence — why this framework fits this source + goal + audience",
  "hook_strategy": "One sentence describing the psychology hook strategy (e.g. 'Contrarian stat that demolishes a held belief, then specific transformation number as proof')",
  "audience_insight": "1-2 sentences on what this audience actually cares about and what would stop them scrolling",
  "voice_descriptors": ["adjective 1", "adjective 2", "adjective 3"],
  "key_proof_points": ["specific number / quote / proper noun 1", "...2", "...3", "...4"],
  "per_platform_angles": {
    "linkedin": "1 sentence on the angle for LinkedIn — what's the specific take?",
    "instagram": "1 sentence on the angle for Instagram carousel",
    "x": "1 sentence on the angle for X thread",
    "tiktok": "1 sentence on the angle for TikTok script",
    "meta": "1 sentence on the angle for a Meta ad",
    "googleAds": "1 sentence on the angle for Google Ads RSA"
  }
}

Be specific. Avoid generic strategy-speak ('communicate value', 'drive engagement'). Every field should be something a writer could act on.`;
}

export async function generateBrief(
  source: ExtractedSource,
  inputs: BriefInputs,
): Promise<{ brief: Brief; usage: BriefUsage }> {
  const client = getAnthropic();

  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: [
        // Stable prefix — caches for the 6 platform calls that follow.
        {
          type: "text",
          text: sourceContext(source),
          cache_control: { type: "ephemeral" },
        },
        // Variable per-generation — not cached.
        {
          type: "text",
          text: briefInstruction(inputs),
        },
      ],
    },
    // Force the model to start producing the JSON immediately.
    { role: "assistant", content: "{" },
  ];

  const response = await client.messages.create({
    model: MODEL,
    // Brief output is structured JSON with ~10 fields including 6 per-platform
    // angles. Rich audiences/sources push this past 1024 — 2048 gives headroom
    // without making truncation impossible for misbehaving sources.
    max_tokens: 2048,
    system: SYSTEM,
    messages,
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Brief: Claude returned no text");
  }
  const raw = "{" + textBlock.text;

  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new Error(`Brief: no JSON in response: ${raw.slice(0, 150)}`);
  }
  const parsed = JSON.parse(raw.slice(start, end + 1));
  const brief: Brief = {
    framework: String(parsed.framework ?? "AIDA"),
    framework_rationale: String(parsed.framework_rationale ?? ""),
    hook_strategy: String(parsed.hook_strategy ?? ""),
    audience_insight: String(parsed.audience_insight ?? ""),
    voice_descriptors: Array.isArray(parsed.voice_descriptors)
      ? parsed.voice_descriptors.map(String).slice(0, 3)
      : [],
    key_proof_points: Array.isArray(parsed.key_proof_points)
      ? parsed.key_proof_points.map(String).slice(0, 6)
      : [],
    per_platform_angles: {
      linkedin: String(parsed.per_platform_angles?.linkedin ?? ""),
      instagram: String(parsed.per_platform_angles?.instagram ?? ""),
      x: String(parsed.per_platform_angles?.x ?? ""),
      tiktok: String(parsed.per_platform_angles?.tiktok ?? ""),
      meta: String(parsed.per_platform_angles?.meta ?? ""),
      googleAds: String(parsed.per_platform_angles?.googleAds ?? ""),
    },
  };

  // Fall back to AIDA if the brief named a framework we don't have.
  if (!FRAMEWORK_INDEX[brief.framework]) {
    brief.framework = "AIDA";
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
    brief,
    usage: {
      input_tokens: u.input_tokens,
      output_tokens: u.output_tokens,
      cache_creation_input_tokens: cache_creation,
      cache_read_input_tokens: cache_read,
      estimated_cost_usd: cost,
    },
  };
}

export function renderBriefForPrompt(brief: Brief, platform: keyof Brief["per_platform_angles"]): string {
  return [
    "Strategic brief for this generation:",
    `- Marketing framework: ${brief.framework} — ${brief.framework_rationale}`,
    `- Hook strategy: ${brief.hook_strategy}`,
    `- Audience insight: ${brief.audience_insight}`,
    `- Brand voice descriptors: ${brief.voice_descriptors.join(", ")}`,
    "- Proof points you MUST work in:",
    ...brief.key_proof_points.map((p) => `   * ${p}`),
    `- Angle for THIS platform: ${brief.per_platform_angles[platform]}`,
  ].join("\n");
}
