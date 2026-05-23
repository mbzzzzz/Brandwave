import type { NextRequest } from "next/server";
import { getSessionFromHeaders } from "@/lib/auth-server";
import {
  createWorkspaceWithProfile,
  getWorkspaceForUser,
} from "@/lib/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const session = await getSessionFromHeaders(req.headers);
  if (!session) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  // Idempotent — if user already has a workspace, return it instead of creating a duplicate.
  const existing = await getWorkspaceForUser(session.user.id);
  if (existing) {
    return Response.json({ workspace: existing, alreadyExisted: true });
  }

  let payload: {
    brandName?: string;
    brandVoice?: string;
    defaultAudience?: string;
    defaultGoal?: string;
  };
  try {
    payload = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const brandName = (payload.brandName ?? "").trim();
  if (!brandName) {
    return Response.json({ error: "brandName is required" }, { status: 400 });
  }

  try {
    const { workspace, profile } = await createWorkspaceWithProfile({
      userId: session.user.id,
      brandName,
      brandVoice: (payload.brandVoice ?? "").trim(),
      defaultAudience: (payload.defaultAudience ?? "").trim(),
      defaultGoal: (payload.defaultGoal ?? "").trim(),
    });
    return Response.json({ workspace, profile, alreadyExisted: false });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create workspace";
    return Response.json({ error: msg }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await getSessionFromHeaders(req.headers);
  if (!session) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }
  const workspace = await getWorkspaceForUser(session.user.id);
  return Response.json({ workspace });
}
