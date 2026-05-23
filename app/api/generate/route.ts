import type { NextRequest } from "next/server";
import { extractFromUrl } from "@/lib/extract";
import { generateAll } from "@/lib/generate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DEFAULT_INPUTS = {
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

  const inputs = {
    goal: (payload.goal ?? "").trim() || DEFAULT_INPUTS.goal,
    audience: (payload.audience ?? "").trim() || DEFAULT_INPUTS.audience,
    brandVoice:
      (payload.brandVoice ?? "").trim() || DEFAULT_INPUTS.brandVoice,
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

  let bundle;
  try {
    bundle = await generateAll(source, inputs);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Generation failed";
    return Response.json({ error: `Generation failed: ${msg}` }, { status: 500 });
  }

  return Response.json({
    source,
    brief: bundle.brief,
    outputs: bundle.outputs,
    stats: bundle.stats,
  });
}
