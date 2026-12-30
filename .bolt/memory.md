# Project memory

## Product intent & audience

- Multi-language website supporting 7 languages via real URL paths: English (`/`), Spanish (`/es/`), Portuguese (`/pt/`), French (`/fr/`), Chinese (`/zh/`), Hindi (`/hi/`), Japanese (`/ja/`) for SEO indexability.
- Domain: `alienflow.space`. Deployment target: **Vercel**.
- Three core spaces: **Academy**, **Clubs**, **CoNetWorKing**.

## Brand personality & voice

- User communicates in Spanish; assistant responds in Spanish for this project.
- Tone: professional, global-world-class level.

## Visual design & UX direction

- Language selector uses a **planet icon** dropdown — present in desktop nav and mobile menu; canonical single selector. Avoid duplicate switchers.
- **"Explore Spaces" dropdown**: professional, global-level aesthetic — clean rows with logo, title, one-line description, and entry arrow.
- Each space has a single improved description used consistently across desktop nav, mobile nav, and homepage "Explore Spaces" section (fixes prior "like-minded profits" typo/error).

## Decisions, constraints & rationale

- **Migrated from Google Translate to URL-based i18n.** Google Translate fully removed.
- All 7 languages have real URLs, SEO titles/descriptions, nav translations, sitemap + hreflang, structured data breadcrumbs, and Vercel rewrites.
- **Contact email**: `contact@alienflow.space` — used in footer, loading screen, Google structured data, privacy policy, and terms.
- **Newsletter email**: `69@alienflow.space` — used exclusively for newsletter subscriptions.
- **Newsletter backend: Supabase.** Newsletter form (present only on home + contact pages) uses a Supabase client to store subscriptions. Env vars required in production (Vercel): `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- **Supabase client made resilient to missing env vars.** If vars absent at runtime, the client no longer throws at module load; the page loads normally and only the newsletter form shows a localized error. Root cause of the live-domain "Something went wrong" on home + contact: Supabase lib throwing on `createClient(...)` when env vars were missing in production (Bolt preview had them, so it worked there).
- **Action required by user:** Add `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` in Vercel project settings and redeploy for the newsletter form to actually save emails. Site will load fine without them, but form won't persist.
- Rationale: real URLs per language better for SEO; separate newsletter email keeps subscriptions isolated; graceful degradation prevents a single integration from taking down entire pages.

## Open questions & assumptions

- Assumes `useLanguage` hook handles route switching to all 7 URL paths correctly.
- Assumes translated content exists at each language URL path (not auto-translated).
- No info yet on whether all pages have translated content or if some fall back to English.
- Bolt's in-platform browser preview tool has been unreliable/broken; verification often via compile + code analysis only.
- ErrorBoundary wraps page content in `App.tsx`; not yet confirmed whether it covers all route subtrees or only top-level content.