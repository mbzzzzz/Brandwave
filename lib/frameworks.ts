import "server-only";

export type Framework = {
  id: string;
  name: string;
  use_when: string;
  structure: string[];
};

// Curated set of well-known marketing/copy frameworks the brief generator can
// choose from. Kept short on purpose — the brief LLM call picks ONE, then the
// platform generators apply it. Adding more here without testing risks the
// model choosing irrelevant frameworks.
export const FRAMEWORKS: Framework[] = [
  {
    id: "PAS",
    name: "Problem-Agitate-Solve",
    use_when:
      "Audience already feels a pain point. Goal is conversion or sign-up. Source describes a transformation.",
    structure: [
      "Problem: name the pain in the audience's words",
      "Agitate: make the pain feel urgent (cost of inaction, what they're missing)",
      "Solve: introduce the specific change / mechanism that fixes it",
    ],
  },
  {
    id: "AIDA",
    name: "Attention-Interest-Desire-Action",
    use_when:
      "Cold or top-of-funnel audience. Building awareness, not yet pitching. Good default for broad B2C reach.",
    structure: [
      "Attention: scroll-stopping hook (number, contrarian claim, visual)",
      "Interest: deepen relevance — why should THIS reader care",
      "Desire: paint the outcome / show the proof",
      "Action: clear next step",
    ],
  },
  {
    id: "HSO",
    name: "Hook-Story-Offer",
    use_when:
      "Direct response, especially for content tied to a product, course, or service. Personality-driven content.",
    structure: [
      "Hook: provocative claim that contradicts conventional wisdom",
      "Story: a specific, concrete narrative that earns trust",
      "Offer: what the reader does next (no hard sell, more like an invitation)",
    ],
  },
  {
    id: "BAB",
    name: "Before-After-Bridge",
    use_when:
      "Source describes a transformation with clear before/after states. Great for case studies and product launches.",
    structure: [
      "Before: where the audience is now (and why it's not good enough)",
      "After: where they could be (vivid, specific)",
      "Bridge: the path / mechanism that gets them there",
    ],
  },
  {
    id: "STORYBRAND",
    name: "StoryBrand (Hero / Guide / Plan / Stakes / Success)",
    use_when:
      "Audience needs to be positioned as the hero. Brand is the guide. Best for narrative-heavy content and long-form (LinkedIn, TikTok).",
    structure: [
      "Hero: the audience and what they want",
      "Problem: what's blocking them (internal + external)",
      "Guide: the brand / source has empathy + authority",
      "Plan: 3 clear steps",
      "Stakes: cost of failure / payoff of success",
    ],
  },
  {
    id: "INSIGHT_LIST",
    name: "Insight List (numbered teardown)",
    use_when:
      "Source is rich in specific, distinct insights or steps. Audience wants tactical takeaways. Great for X threads and LinkedIn.",
    structure: [
      "Frame: one-line setup ('I analyzed N X. The pattern:')",
      "Insights: 3-5 specific, numbered takeaways with concrete proof",
      "Synthesis: what they all point to",
    ],
  },
  {
    id: "CONTRARIAN",
    name: "Contrarian Reframe",
    use_when:
      "Source challenges a widely-held belief or contains a counterintuitive finding. Best when audience expertise is high.",
    structure: [
      "State the conventional wisdom plainly",
      "Demolish it with specific evidence from the source",
      "Replace it with the counterintuitive take and the mechanism behind it",
    ],
  },
];

export const FRAMEWORK_INDEX = FRAMEWORKS.reduce<Record<string, Framework>>(
  (acc, f) => ((acc[f.id] = f), acc),
  {},
);

export function renderFrameworksMenu(): string {
  return FRAMEWORKS.map(
    (f) => `- ${f.id} (${f.name}) — use when: ${f.use_when}`,
  ).join("\n");
}

export function renderFrameworkStructure(id: string): string {
  const f = FRAMEWORK_INDEX[id];
  if (!f) return `Framework "${id}" not found — apply best judgment.`;
  return [
    `Framework: ${f.name}`,
    "Structure:",
    ...f.structure.map((s) => `- ${s}`),
  ].join("\n");
}
