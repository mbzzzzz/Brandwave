import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-server";
import { getBrandProfile, getWorkspaceForUser } from "@/lib/workspace";
import StudioClient from "./StudioClient";

const FALLBACK_DEFAULTS = {
  goal: "Drive trial sign-ups",
  audience: "B2B SaaS founders (seed → Series A)",
  brandVoice: "Confident, technical, slight dry humor — never corporate",
};

export default async function StudioPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in?redirect=/studio");

  const workspace = await getWorkspaceForUser(session.user.id);
  if (!workspace) redirect("/onboarding");

  const profile = await getBrandProfile(workspace.id);

  const defaults = {
    goal: profile?.default_goal || FALLBACK_DEFAULTS.goal,
    audience: profile?.default_audience || FALLBACK_DEFAULTS.audience,
    brandVoice: profile?.brand_voice || FALLBACK_DEFAULTS.brandVoice,
  };

  return <StudioClient defaults={defaults} />;
}
