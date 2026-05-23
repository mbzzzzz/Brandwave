import "server-only";
import { db } from "./db";
import type { ExtractedSource } from "./extract";
import type {
  GenerationBundle,
  Outputs,
  PlatformResult,
} from "./generate";

export type ListedGeneration = {
  id: string;
  source_url: string;
  source_title: string;
  goal: string;
  audience: string;
  brand_voice: string;
  status: string;
  cost_usd: string;
  framework: string | null;
  hook_strategy: string | null;
  created_at: string;
};

export async function persistGeneration(opts: {
  workspaceId: string;
  userId: string;
  source: ExtractedSource;
  inputs: { goal: string; audience: string; brandVoice: string };
  bundle: GenerationBundle;
  durationMs: number;
}): Promise<{ generationId: string } | null> {
  const sql = db();
  const { workspaceId, userId, source, inputs, bundle, durationMs } = opts;
  const { brief, outputs, stats } = bundle;

  const okCount = Object.values(outputs).filter((v) => v.ok).length;
  const status =
    okCount === 6 ? "completed" : okCount === 0 ? "failed" : "partial";

  try {
    const genRows = (await sql`
      INSERT INTO generations (
        workspace_id, user_id, source_url, source_title, source_description,
        source_text, goal, audience, brand_voice, status,
        cost_usd, uncached_baseline_usd, duration_ms
      )
      VALUES (
        ${workspaceId}, ${userId}, ${source.url}, ${source.title}, ${source.description},
        ${source.text}, ${inputs.goal}, ${inputs.audience}, ${inputs.brandVoice}, ${status},
        ${stats.total.estimated_cost_usd}, ${stats.uncached_baseline_cost_usd}, ${durationMs}
      )
      RETURNING id
    `) as unknown as Array<{ id: string }>;
    const generationId = genRows[0].id;

    // Brief (1:1)
    await sql`
      INSERT INTO briefs (
        generation_id, framework, framework_rationale, hook_strategy,
        audience_insight, voice_descriptors, key_proof_points, per_platform_angles,
        tokens_input, tokens_output, tokens_cache_write, tokens_cache_read, cost_usd
      )
      VALUES (
        ${generationId}, ${brief.framework}, ${brief.framework_rationale}, ${brief.hook_strategy},
        ${brief.audience_insight}, ${brief.voice_descriptors}, ${brief.key_proof_points},
        ${JSON.stringify(brief.per_platform_angles)}::jsonb,
        ${stats.brief_usage.input_tokens}, ${stats.brief_usage.output_tokens},
        ${stats.brief_usage.cache_creation_input_tokens}, ${stats.brief_usage.cache_read_input_tokens},
        ${stats.brief_usage.estimated_cost_usd}
      )
    `;

    // Platform outputs (one row per platform — store content as jsonb)
    const platformKeys: Array<keyof Outputs> = [
      "linkedin",
      "instagram",
      "x",
      "tiktok",
      "meta",
      "googleAds",
    ];
    for (const key of platformKeys) {
      const r = outputs[key] as PlatformResult<unknown>;
      const platformStatus = r.ok ? "ok" : "error";
      const content = r.ok ? JSON.stringify(r.data) : null;
      const errMsg = r.ok ? null : r.error;
      await sql`
        INSERT INTO platform_outputs (
          generation_id, platform, status, content, error_message
        )
        VALUES (
          ${generationId}, ${key}, ${platformStatus},
          ${content}::jsonb, ${errMsg}
        )
      `;
    }

    return { generationId };
  } catch (err) {
    console.error("[persistGeneration] failed:", err);
    return null;
  }
}

export async function listGenerationsForWorkspace(
  workspaceId: string,
  limit = 50,
): Promise<ListedGeneration[]> {
  const sql = db();
  const rows = (await sql`
    SELECT g.id, g.source_url, g.source_title, g.goal, g.audience, g.brand_voice,
           g.status, g.cost_usd::text AS cost_usd,
           b.framework, b.hook_strategy,
           g.created_at::text AS created_at
    FROM generations g
    LEFT JOIN briefs b ON b.generation_id = g.id
    WHERE g.workspace_id = ${workspaceId}
    ORDER BY g.created_at DESC
    LIMIT ${limit}
  `) as unknown as ListedGeneration[];
  return rows;
}
