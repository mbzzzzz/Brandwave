import "server-only";
import { db } from "./db";

export type Workspace = {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  onboarded_at: string | null;
  created_at: string;
  updated_at: string;
};

export type BrandProfile = {
  id: string;
  workspace_id: string;
  brand_voice: string;
  default_audience: string;
  default_goal: string;
  persona_notes: string;
};

// Returns the workspace owned by this user. We currently support one workspace
// per user; multi-tenant teams come later.
export async function getWorkspaceForUser(
  userId: string,
): Promise<Workspace | null> {
  const sql = db();
  const rows = (await sql`
    SELECT id, owner_id, name, slug, onboarded_at, created_at, updated_at
    FROM workspaces
    WHERE owner_id = ${userId}
    ORDER BY created_at
    LIMIT 1
  `) as unknown as Workspace[];
  return rows[0] ?? null;
}

export async function getBrandProfile(
  workspaceId: string,
): Promise<BrandProfile | null> {
  const sql = db();
  const rows = (await sql`
    SELECT id, workspace_id, brand_voice, default_audience, default_goal, persona_notes
    FROM brand_profiles
    WHERE workspace_id = ${workspaceId}
    LIMIT 1
  `) as unknown as BrandProfile[];
  return rows[0] ?? null;
}

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return base || "workspace";
}

export async function createWorkspaceWithProfile(opts: {
  userId: string;
  brandName: string;
  brandVoice: string;
  defaultAudience: string;
  defaultGoal: string;
}): Promise<{ workspace: Workspace; profile: BrandProfile }> {
  const sql = db();

  // Generate a unique slug — append random suffix if collision.
  const baseSlug = slugify(opts.brandName);
  let slug = baseSlug;
  for (let attempt = 0; attempt < 5; attempt++) {
    const taken = (await sql`SELECT 1 FROM workspaces WHERE slug = ${slug} LIMIT 1`) as unknown as Array<{ "?column?": number }>;
    if (taken.length === 0) break;
    slug = `${baseSlug}-${Math.floor(Math.random() * 9000) + 1000}`;
  }

  const wsRows = (await sql`
    INSERT INTO workspaces (owner_id, name, slug, onboarded_at)
    VALUES (${opts.userId}, ${opts.brandName}, ${slug}, now())
    RETURNING id, owner_id, name, slug, onboarded_at, created_at, updated_at
  `) as unknown as Workspace[];
  const workspace = wsRows[0];

  const profileRows = (await sql`
    INSERT INTO brand_profiles (workspace_id, brand_voice, default_audience, default_goal, persona_notes)
    VALUES (${workspace.id}, ${opts.brandVoice}, ${opts.defaultAudience}, ${opts.defaultGoal}, '')
    RETURNING id, workspace_id, brand_voice, default_audience, default_goal, persona_notes
  `) as unknown as BrandProfile[];
  const profile = profileRows[0];

  return { workspace, profile };
}
