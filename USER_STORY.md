# Brandwave — End-to-End User Story

This walks through one user's complete journey from never-heard-of-Brandwave to having a saved generation in their Library. Every step lists the **screen**, the **user action**, and the **system response** (including DB writes).

---

## Cast

- **The user** — Sara, a founder of Northwind Co. (B2B SaaS, seed-stage). She wants to turn her latest blog post into LinkedIn / Instagram / X / TikTok / Meta / Google Ads content without spending half her week in 6 tabs.
- **The system** — Brandwave Next.js app + Neon Postgres + Neon Auth (better-auth) + Anthropic Claude Haiku 4.5.

---

## Step 0 — Discovery (landing)

**Screen:** `/` — the public design preview / gallery.
**State:** Unauthenticated.

Sara clicks a link from a friend and lands on the gallery. She sees screenshots of every screen, reads what Brandwave does, and clicks **Sign up** in the corner.

> **DB writes:** none.
> **Auth state:** anonymous.

---

## Step 1 — Sign up

**Screen:** `/sign-up`
**Components:** `app/(auth)/layout.tsx` + `app/(auth)/sign-up/page.tsx`

Sara picks "Sign up with Google" (one click) or fills in name / email / password. The form calls `authClient.signUp.email(...)` from `lib/auth-client.ts`, which hits the **Neon Auth** backend at `NEON_AUTH_URL`.

Behind the scenes Neon Auth (better-auth) writes to its own managed tables:
- `neon_auth.user` — Sara's identity row (id, email, name)
- `neon_auth.account` — credential record
- `neon_auth.session` — fresh session row, cookie set in browser

On success, the client redirects Sara to `/onboarding`.

> **DB writes:** `neon_auth.{user, account, session}` (managed).
> **Auth state:** signed in, no workspace yet.

---

## Step 2 — Onboarding (4 steps, 60 seconds)

**Screen:** `/onboarding`
**Components:** `app/onboarding/page.tsx` (server) + `app/onboarding/OnboardingFlow.tsx` (client)

Server-side, `app/onboarding/page.tsx` calls `getSession()`. If no session, it redirects to `/sign-in`. If a workspace already exists (with `onboarded_at IS NOT NULL`), it redirects to `/studio`. Otherwise it renders the 4-step flow.

**Step 1 — Name your brand.** Sara types "Northwind Co."

**Step 2 — Brand voice.** She picks a preset or writes her own. Brandwave defaults to *"Confident, technical, slight dry humor — never corporate."*

**Step 3 — Audience.** She picks "B2B SaaS founders (seed → Series A)."

**Step 4 — Goal.** She picks "Drive trial sign-ups."

Clicking **Finish & open Studio** POSTs to `/api/workspace`:

1. The route handler calls `getSessionFromHeaders(req.headers)` → resolves Sara's user id.
2. `createWorkspaceWithProfile()` runs two inserts inside a single connection:
   - `INSERT INTO workspaces (owner_id, name, slug, onboarded_at) ...` (slug derived from "northwind-co", collision-checked)
   - `INSERT INTO brand_profiles (workspace_id, brand_voice, default_audience, default_goal, ...)`
3. Returns the new workspace + profile.

The flow then `router.push("/studio")`.

> **DB writes:** 1 row in `workspaces`, 1 row in `brand_profiles`.

---

## Step 3 — First Generation (Studio)

**Screen:** `/studio`
**Components:** `app/(app)/studio/page.tsx` (server wrapper) + `StudioClient.tsx` (client UI)

The `(app)` layout (`app/(app)/layout.tsx`) re-checks the session and workspace. If either is missing it redirects (`/sign-in` or `/onboarding`).

The Studio server page calls `getBrandProfile(workspace.id)` and passes the result as `defaults` to `<StudioClient>`. Sara's Brief inputs panel pre-fills with the voice, audience, and goal she entered during onboarding.

She pastes her latest blog post URL: `https://blog.northwind.co/saas-onboarding-tips` and clicks **Generate**.

The Studio POSTs to `/api/generate` with the URL + her three brief inputs. The route handler:

1. **Resolve identity + defaults** — `getSessionFromHeaders()` + `getWorkspaceForUser()` + `getBrandProfile()`. Missing inputs fall back to her profile defaults (not generic fallbacks).
2. **Extract source** — `extractFromUrl()` fetches the blog, strips HTML, caps at 20K chars (above Haiku 4.5's 4096-token cache minimum).
3. **Brief step** — `generateBrief()` makes 1 Claude call. The source content carries a `cache_control: ephemeral` marker, so it's also cached for the next 6 calls.
4. **Platform fan-out** — `Promise.allSettled([linkedin, instagram, x, tiktok, meta, googleAds])`. Each call gets `[system][source(cached)][brief embed][persona][instruction]`. Cache reads on calls 2-6.
5. **Persist** — if Sara is authed AND has a workspace, `persistGeneration()` writes:
   - 1 row in `generations` (source, inputs, status, cost, duration)
   - 1 row in `briefs` (framework, hook strategy, voice descriptors, proof points, per-platform angles, tokens, cost)
   - 6 rows in `platform_outputs` (one per platform: content as jsonb, or error message)
6. **Respond** to the client with `{source, brief, outputs, stats, generationId}`.

Sara sees the **Strategic Brief panel** populate first (framework chosen: e.g. PAS), then 6 cards fill with platform-tailored content. The **Cost panel** shows live cache savings (~60% off baseline).

> **DB writes:** 1 row in `generations` + 1 row in `briefs` + 6 rows in `platform_outputs` (8 total per successful Generate-all).
> **Anthropic API calls:** 1 brief + 6 platform = 7 total, fired with sequential-then-parallel scheduling for cache priming.

---

## Step 4 — Copy / iterate

Sara hovers any card. The hover-revealed Copy/Regenerate buttons fade in. She clicks **Copy** on the LinkedIn card → text is in her clipboard, toast confirms.

She tweaks the audience (e.g. narrows to "B2B SaaS founders thinking about pricing changes") and clicks Generate again. A second generation row appears in the DB. The first one is untouched.

> **DB writes:** 8 more rows per regeneration (no UPDATE — every run is a fresh row, so she has full history).

---

## Step 5 — Library

**Screen:** `/library`
**Components:** `app/(app)/library/page.tsx`

The next morning Sara opens the app and clicks **Library** in the sidebar.

The server page calls `listGenerationsForWorkspace(workspace.id, 100)`, which JOINs `generations` + `briefs` and orders by `created_at DESC`. Each row shows: source title, source URL, framework badge, goal, audience, status pill, cost, "2h ago" relative time.

If empty, an empty state nudges her back to Studio.

> **DB writes:** none (read-only).

---

## Failure modes (and what happens)

| When | What user sees | What the DB has |
|---|---|---|
| URL extraction fails (404, non-HTML) | Toast: "Source fetch failed: HTTP 404" | nothing written |
| 1-3 platforms fail (rate-limit, model error) | Toast: "Generated 4 of 6 variants (2 failed)". Failed cards show their error inline. | Row exists with `status='partial'`. Failed platform rows have `status='error'` + `error_message`. |
| All 6 platforms fail | Toast error. | Row with `status='failed'`. |
| Brief LLM returns bad JSON | Toast: "Generation failed: ..." | nothing written (route returns 500 before persistence) |
| `persistGeneration()` throws | User still sees the generation (response already returned). Server logs the error. Sara doesn't see it in Library. | nothing |
| Cookie expires mid-session | Next protected page request → `proxy.ts` redirects to `/sign-in` | nothing |

---

## Data model recap

```
neon_auth.user (id uuid)          ← managed by Neon Auth (better-auth)
    │
    └── workspaces (owner_id FK)  ← one per user today
            │
            ├── brand_profiles (workspace_id FK, 1:1)
            │       └─ brand_voice, default_audience, default_goal
            │
            └── generations (workspace_id FK, many)
                    │
                    ├── briefs (generation_id FK, 1:1)
                    │       └─ framework, hooks, voice_descriptors, proof_points,
                    │          per_platform_angles (jsonb), tokens, cost
                    │
                    ├── platform_outputs (generation_id FK, 6 rows typically)
                    │       └─ platform, status, content (jsonb), tokens, cost
                    │
                    └── scheduled_posts (generation_id FK, many — for Calendar)
                            └─ platform, scheduled_for, status, posted_at
```

`scheduled_posts` is created in the schema but not yet wired to the UI — that's the next slice (Calendar drag-and-drop).

---

## What's intentionally NOT in this flow yet

| Feature | Status | Notes |
|---|---|---|
| Calendar drag-and-drop scheduling | Schema exists, UI is a static mockup | Wire `scheduled_posts` reads/writes to the Calendar page |
| Library detail page | List exists, click-through does nothing | Add `/library/[id]/page.tsx` that reads `generations + briefs + platform_outputs` and re-renders the Studio layout |
| Connections OAuth (LinkedIn / Meta / etc.) | Connections page toggles local state only | Wire real OAuth, store tokens in a `platform_connections` table |
| Brand Voice Trainer feedback loop | UI exists, doesn't update `brand_profiles.persona_notes` | When user gives feedback on outputs, refine and update the profile |
| Multi-user workspaces / teams | Schema supports it (workspaces has owner_id; add `workspace_members` later) | Single-owner for now |
| Row-level security via Postgres RLS | Not enabled — app-level checks only (every query filters by `workspace_id` after verifying ownership) | Add `pgrls` policies that check `current_setting('app.user_id')` later |
| Email verification | Disabled in Neon Auth config | Enable for production via `configure_neon_auth` |

---

## How to verify it works (manual smoke test)

1. Visit `http://localhost:3000/sign-up`. Sign up with email/password (or Google).
2. Land on `/onboarding`. Click through all 4 steps. Click **Finish & open Studio**.
3. On `/studio`: the Brief inputs should pre-fill with the values you just chose.
4. Paste a real blog URL (e.g. `https://www.paulgraham.com/greatwork.html`). Click **Generate**.
5. After ~10-20 seconds, the Brief panel fills with the chosen framework. The Cost panel shows ~$0.02-0.03 with ~60% saved. All 6 cards render.
6. Click **Library** in the sidebar. Your generation appears with framework badge, cost, and "just now" timestamp.
7. Run Generate again with a tweaked goal. Library shows two rows.

---

## Where the magic happens (file map)

| Concern | File |
|---|---|
| Identity (Neon Auth client) | [lib/auth-client.ts](lib/auth-client.ts) |
| Identity (server-side session) | [lib/auth-server.ts](lib/auth-server.ts) |
| Auth gate | [proxy.ts](proxy.ts) (Next.js 16 — formerly `middleware.ts`) |
| Workspace + profile queries | [lib/workspace.ts](lib/workspace.ts) |
| Postgres driver | [lib/db.ts](lib/db.ts) |
| Brief generator (1 LLM call) | [lib/brief.ts](lib/brief.ts) |
| Platform generators (6 LLM calls) | [lib/generate.ts](lib/generate.ts) |
| Platform personas | [lib/personas.ts](lib/personas.ts) |
| Marketing frameworks | [lib/frameworks.ts](lib/frameworks.ts) |
| Persistence layer | [lib/generations.ts](lib/generations.ts) |
| Sign-up page | [app/(auth)/sign-up/page.tsx](app/%28auth%29/sign-up/page.tsx) |
| Sign-in page | [app/(auth)/sign-in/page.tsx](app/%28auth%29/sign-in/page.tsx) |
| Onboarding flow | [app/onboarding/OnboardingFlow.tsx](app/onboarding/OnboardingFlow.tsx) |
| `/api/workspace` (create + get) | [app/api/workspace/route.ts](app/api/workspace/route.ts) |
| `/api/generate` (extract → brief → fan-out → persist) | [app/api/generate/route.ts](app/api/generate/route.ts) |
| Studio (server wrapper) | [app/(app)/studio/page.tsx](app/%28app%29/studio/page.tsx) |
| Studio (client UI) | [app/(app)/studio/StudioClient.tsx](app/%28app%29/studio/StudioClient.tsx) |
| Library page | [app/(app)/library/page.tsx](app/%28app%29/library/page.tsx) |
