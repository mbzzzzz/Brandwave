import type { NextRequest } from "next/server";
import { extractFromUrl } from "@/lib/extract";
import { generateAll } from "@/lib/generate";
import { getSessionFromHeaders } from "@/lib/auth-server";
import {
  getBrandProfile,
  getWorkspaceForUser,
} from "@/lib/workspace";
import { persistGeneration } from "@/lib/generations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const FALLBACK_INPUTS = {
  goal: "Build awareness with the target audience",
  audience: "B2B SaaS founders (seed → Series A)",
  brandVoice: "Confident, technical, slight dry humor — never corporate",
};

export async function POST(req: NextRequest) {
  let payload: {
    url?: string;
    goal?: string;
    audience?: string;
    brandVoice?: string;
  };
  try {
    payload = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const url = String(payload?.url ?? "").trim();
  if (!url) {
    return Response.json({ error: "url is required" }, { status: 400 });
  }

  // Resolve session + workspace defaults BEFORE extraction so missing inputs
  // fall back to the user's saved brand profile (not generic defaults).
  const session = await getSessionFromHeaders(req.headers);
  const workspace = session
    ? await getWorkspaceForUser(session.user.id)
    : null;
  const profile = workspace ? await getBrandProfile(workspace.id) : null;

  const inputs = {
    goal:
      (payload.goal ?? "").trim() ||
      profile?.default_goal ||
      FALLBACK_INPUTS.goal,
    audience:
      (payload.audience ?? "").trim() ||
      profile?.default_audience ||
      FALLBACK_INPUTS.audience,
    brandVoice:
      (payload.brandVoice ?? "").trim() ||
      profile?.brand_voice ||
      FALLBACK_INPUTS.brandVoice,
  };

  let source;
  try {
    source = await extractFromUrl(url);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to fetch source";
    return Response.json({ error: msg }, { status: 400 });
  }

  if (source.text.length < 200) {
    return Response.json(
      {
        error:
          "Source page has too little text content. Try a blog post or article URL.",
      },
      { status: 400 },
    );
  }

  const startedAt = Date.now();
  let bundle;
  try {
    bundle = await generateAll(source, inputs);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Generation failed";
    return Response.json({ error: `Generation failed: ${msg}` }, { status: 500 });
  }
  const durationMs = Date.now() - startedAt;

  // Persist if user is authed + has a workspace. Don't fail the response if
  // the persist call errors — the generation already completed successfully.
  let generationId: string | null = null;
  if (session && workspace) {
    const saved = await persistGeneration({
      workspaceId: workspace.id,
      userId: session.user.id,
      source,
      inputs,
      bundle,
      durationMs,
    });
    generationId = saved?.generationId ?? null;
  }

  return Response.json({
    source,
    brief: bundle.brief,
    outputs: bundle.outputs,
    stats: bundle.stats,
    generationId,
  });
}
