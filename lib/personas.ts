import "server-only";

export type PlatformKey =
  | "linkedin"
  | "instagram"
  | "x"
  | "tiktok"
  | "meta"
  | "googleAds";

export type PlatformPersona = {
  key: PlatformKey;
  displayName: string;
  // Compact behavioral spec — gets injected into the per-platform generation
  // prompt. Each section is short on purpose: the model needs leverage, not
  // a textbook.
  voice: string;
  format_rules: string[];
  proven_hooks: string[];
  anti_patterns: string[];
  algorithm_note: string;
};

export const PERSONAS: Record<PlatformKey, PlatformPersona> = {
  linkedin: {
    key: "linkedin",
    displayName: "LinkedIn",
    voice:
      "A thoughtful operator who breaks the format. Conversational, opinionated, specific. Writes like a friend who happens to know their domain cold — not like a thought-leadership LinkedInfluencer.",
    format_rules: [
      "220-300 words total",
      "Single-line hook on its own (no preamble before it)",
      "Body in 2-4 short paragraphs separated by blank lines",
      "Specific numbers / proper nouns / concrete examples — never generic 'transformation' language",
      "Closes with an open question that invites a real reply",
      "Hashtags on a separate final line, 3-4 max",
    ],
    proven_hooks: [
      "Contrarian stat: 'Everyone thinks X. The data says Y.'",
      "Personal failure framed as lesson: 'I spent 2 years doing X. It was the wrong move.'",
      "Specific transformation number with mechanism: '14 days → 2 days. Here's the one change that mattered.'",
      "Controversial opinion stated plainly: 'Most onboarding advice is wrong.'",
      "Insider observation: 'I've reviewed 200+ X. The pattern nobody talks about:'",
    ],
    anti_patterns: [
      "'Excited to share that...' / 'Thrilled to announce...'",
      "Corporate phrases: synergize, leverage, ecosystem, journey, unlock",
      "Generic motivational quotes",
      "More than 2 emojis",
      "Markdown headers, bold, bullet syntax — LinkedIn renders it as raw text",
      "Promotional / salesy CTAs ('DM me to learn more')",
    ],
    algorithm_note:
      "Rewards dwell time + native engagement (comments, reshares). Long posts beat short ones if the hook holds. External links suppress reach — keep links out of the post itself.",
  },

  instagram: {
    key: "instagram",
    displayName: "Instagram",
    voice:
      "Visual-first and emotional. Each slide is a moment, not a paragraph. The caption is conversational with attitude, written like a smart friend, not a brand.",
    format_rules: [
      "3 carousel slides, each title ≤30 characters",
      "Slide 1 = hook (a number, contrarian claim, or pattern interrupt)",
      "Slide 2 = the insight / pivot",
      "Slide 3 = takeaway or one-line CTA",
      "Caption ≤200 characters total",
      "3-5 relevant hashtags at the end of caption, niche > broad",
    ],
    proven_hooks: [
      "Big number alone on a slide: '14 days → 2'",
      "Negation hook: 'Stop doing X.'",
      "Question that interrupts scrolling: 'What if we'd been wrong about onboarding?'",
      "Specificity instead of cleverness: 'The 1 line of code that cut activation time 85%'",
    ],
    anti_patterns: [
      "Text-heavy slides (>10 words)",
      "Generic broad hashtags like #marketing #business",
      "Slide 1 that sells before it intrigues",
      "Captions that just repeat the slide titles",
    ],
    algorithm_note:
      "Saves > likes > comments. Carousels get repeated views as users swipe. Hook the swipe at slide 1; carry intent across all 3.",
  },

  x: {
    key: "x",
    displayName: "X (Twitter)",
    voice:
      "Punchy, opinionated, willing to be wrong. Short sentences. Specific. lowercase i sometimes. Drops the corporate posture entirely.",
    format_rules: [
      "5 tweets numbered 1/5 → 5/5",
      "Each tweet ≤280 characters",
      "Tweet 1 = hook tweet that has to stand alone — assume nobody reads the rest",
      "Tweets 2-4 = specific insights with numbers, examples, named patterns",
      "Tweet 5 = payoff, lesson, or a CTA that's not pushy",
      "Blank line between tweets in the output",
    ],
    proven_hooks: [
      "1-line bold claim: 'most saas onboarding advice is backwards.'",
      "Specific stat as hook: 'we cut onboarding from 14 days to 2. here's what nobody tells you:'",
      "'I was wrong about X' confession",
      "Contrarian counter to a known belief",
      "Curiosity gap: 'the one ux change that made the biggest difference wasn't the obvious one.'",
    ],
    anti_patterns: [
      "'Excited to share' or any LinkedIn-style preamble",
      "Hashtags inside the tweet (only acceptable in tweet 5 if at all)",
      "Threads with weak tweet 1 — if hook fails, nothing else gets read",
      "Corporate brand voice",
      "Long words when short ones work",
    ],
    algorithm_note:
      "Engagement (replies + reposts) drives reach more than impressions. Hook tweet is everything — if it doesn't earn the click-to-expand, nothing else matters.",
  },

  tiktok: {
    key: "tiktok",
    displayName: "TikTok",
    voice:
      "Dramatic and direct. Speak to camera like you're talking to one friend. Conversational rhythm — start mid-thought, no preamble.",
    format_rules: [
      "45-60 seconds total read time",
      "Open with [HOOK] — first 3 seconds decide everything",
      "Use [CUT TO:], [TEXT ON SCREEN:], [B-roll:] for scene direction",
      "Voiceover lines in quotes",
      "Show, don't tell — every claim should have a visual",
      "End on a hook that loops back (rewards rewatches)",
    ],
    proven_hooks: [
      "'Your [thing] is wrong and here's why' — directly accusational",
      "'I won't pretend that...' — confession opening",
      "Visual reveal hook: '[CUT TO: number on screen] — this is how many days...'",
      "Pattern interrupt: bizarre opener that doesn't match expectation",
      "Specific stat shouted at camera",
    ],
    anti_patterns: [
      "Slow start with logo or intro",
      "Scripted-feeling delivery — read out loud, fix any line that doesn't sound like talking",
      "Jargon without explanation",
      "No visual variety / same shot for 30+ seconds",
      "Soft CTAs ('check out our website')",
    ],
    algorithm_note:
      "Completion rate is the single most important signal. If viewers drop off in the first 3 seconds, you're dead. Looping the ending back to the hook drives rewatches, which compound.",
  },

  meta: {
    key: "meta",
    displayName: "Meta Ad",
    voice:
      "Direct, outcome-first. No personality required — speak the audience's pain or desired outcome plainly.",
    format_rules: [
      "Headline ≤40 characters",
      "Primary body ≤90 characters",
      "Both must carry a concrete, falsifiable promise (a number, a timeframe, a named outcome)",
      "No clever wordplay that obscures the offer",
    ],
    proven_hooks: [
      "Specific outcome with timeframe: 'Cut onboarding 85% in 2 weeks.'",
      "Before/after framing: 'From 14 days to 2.'",
      "Direct pain match: 'Your trial users churn before day 3?'",
      "Authority + specificity: '500+ SaaS teams use this.'",
    ],
    anti_patterns: [
      "Clever puns or wordplay",
      "Leading with the brand name",
      "Vague benefits ('grow your business', 'unlock potential')",
      "Mismatched headline + body",
    ],
    algorithm_note:
      "CTR drives delivery cost. Specific outcome > clever phrasing. Test 2-3 variants on the same audience and let CPC pick the winner.",
  },

  googleAds: {
    key: "googleAds",
    displayName: "Google Ads RSA",
    voice:
      "Intent-match. Speak the search query back to the searcher. Keywords matter as much as voice.",
    format_rules: [
      "Headline 1 ≤30 characters — keyword match to likely search query",
      "Headline 2 ≤30 characters — differentiation or proof point",
      "Description ≤90 characters — expansion + soft CTA",
      "Every line should pass as a complete thought on its own",
    ],
    proven_hooks: [
      "Keyword match in H1: if they searched 'SaaS onboarding tips', H1 says 'SaaS Onboarding Done Right'",
      "Number in H2: 'Cut Setup Time 85%'",
      "Description = the benefit + action: 'Learn the 5 UX patterns. Start free.'",
    ],
    anti_patterns: [
      "Branded language H1 (you'll get clicks from people who already know you — wasted spend)",
      "Vague H2 ('Trusted By Many')",
      "Missing call to action in description",
      "Headline 1 and 2 saying the same thing",
    ],
    algorithm_note:
      "Quality Score = expected CTR × ad relevance × landing page experience. Relevance to the user's query is the lever you control here.",
  },
};

export function renderPersona(persona: PlatformPersona): string {
  return [
    `Platform: ${persona.displayName}`,
    `Voice: ${persona.voice}`,
    "",
    "Format rules:",
    ...persona.format_rules.map((r) => `- ${r}`),
    "",
    "Hooks that work on this platform:",
    ...persona.proven_hooks.map((h) => `- ${h}`),
    "",
    "Anti-patterns to avoid:",
    ...persona.anti_patterns.map((a) => `- ${a}`),
    "",
    `Algorithm: ${persona.algorithm_note}`,
  ].join("\n");
}
