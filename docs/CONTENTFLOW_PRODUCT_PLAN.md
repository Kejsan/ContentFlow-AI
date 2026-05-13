# ContentFlow AI Product Plan and Agent Context

Last updated: 2026-05-07

This document is intended to travel across AI coding tools. It captures what the current app is, where it should go, how to improve it, and which external providers are likely needed. It should be treated as the shared context file for Codex, Cursor, Claude Code, Windsurf, GitHub Copilot, and future human contributors.

## 1. Product Thesis

ContentFlow should become an evidence-driven editorial workflow system for SEO content, not just another "AI blog writer."

The strongest product position is:

> ContentFlow helps teams create publish-ready SEO articles from brand rules, live SERP evidence, competitor gaps, structured briefs, quality checks, and revision history.

The current app already has the right foundation:

- Sites/brands with voice, audience, vocabulary, and SEO rules.
- Article projects with topic, keyword, audience, and article type.
- SERP screenshot intake and AI analysis.
- Competitor page capture.
- Brief generation.
- Article generation.
- AI quality checks.
- Markdown export.

The product becomes meaningfully better when each output is traceable to evidence and every step is editable, reviewable, and repeatable.

## 2. Current App Snapshot

Current stack:

- Frontend: React 19, Vite, Tailwind CSS 4, shadcn-style components, lucide-react, react-router.
- Backend: Express in `server.ts`.
- ORM/data: Prisma 7, SQLite via `better-sqlite3`.
- AI provider: Google Gemini via `@google/genai`.
- Local DB files: `dev.db` and `dev.db.bak`.

Current core files:

- `server.ts`: all API routes, Prisma setup, Gemini calls, static/Vite serving.
- `prisma/schema.prisma`: user, brand, brand pack, article project, SERP, competitor, brief, draft, quality-check models.
- `src/pages/Dashboard.tsx`: project list.
- `src/pages/BrandPacks.tsx`: site/brand creation.
- `src/pages/BrandConfig.tsx`: brand rules.
- `src/pages/NewProject.tsx`: article project creation.
- `src/pages/ProjectDetail.tsx`: context, SERP, brief, article, quality-check workflow.
- `src/pages/Settings.tsx`: profile/model settings.

Known technical issues:

- User/auth is currently a hardcoded dummy user.
- API routes lack schema validation and typed request/response contracts.
- `/api/projects?brandId=...` is called by the UI but ignored by the backend.
- Project detail fetch includes drafts but does not include nested quality checks, while the UI expects `currentDraft.qualityChecks`.
- Several JSON fields are stored as strings and parsed directly in the UI.
- Screenshot URLs/base64 are stored in SQLite, which will not scale and creates security/storage risk.
- Quality checks are always marked `passed: true`, regardless of actual scores.
- AI provider/model names are hardcoded in several places.
- `vite.config.ts` exposes `process.env.GEMINI_API_KEY` to the frontend build definition. API keys should stay server-only.
- `package.json` still has prototype naming (`react-example`) and a Unix-only `clean` script.
- Local lint could not run in this environment because dependencies were not installed and the default Windows npm shim was broken.

## 3. Target User

Primary user:

- SEO content strategist, agency operator, founder, or in-house marketer who needs repeatable, brand-safe articles.

Secondary users:

- Editors who review drafts.
- Freelance writers who need briefs.
- Content leads managing many sites/clients.
- Technical SEO operators who care about SERP gaps, schema, and internal links.

The app should feel like a workbench, not a marketing page. The core UX should prioritize scanning, comparison, editing, evidence, and controlled generation.

## 4. Target Workflow

The ideal article workflow:

1. Select site/brand.
2. Create article project.
3. Add context:
   - topic
   - primary keyword
   - secondary keywords
   - audience
   - target location
   - business/conversion goal
   - internal notes
   - required facts and entities
   - things to avoid
4. Gather SERP evidence:
   - organic results
   - People Also Ask
   - related searches
   - featured snippets
   - AI overview if available via provider
   - local/device/language context
   - screenshots when useful
5. Capture competitor pages:
   - URL
   - rank
   - title/meta/H1/headings
   - word count
   - FAQs
   - schema
   - internal/external links
   - freshness/author signals
6. Generate SERP gap analysis:
   - intent
   - content types ranking
   - repeated claims
   - missing angles
   - originality opportunities
   - structural recommendations
7. Generate editable brief:
   - title options
   - SEO title/meta
   - slug
   - H1
   - outline
   - section-level instructions
   - FAQ plan
   - internal link plan
   - external source plan
   - CTA plan
   - brand/safety notes
8. Approve or edit brief.
9. Generate draft.
10. Edit draft in Markdown/rich editor.
11. Run quality checks:
    - SEO
    - brand adherence
    - usefulness
    - originality
    - factual risk
    - banned-word checks
    - internal-link checks
    - cannibalization checks
12. Regenerate specific sections, not only the whole article.
13. Export/publish:
    - Markdown
    - HTML
    - DOCX
    - WordPress/Webflow/Shopify CMS later.

## 5. North Star Product Principles

- Evidence before generation: every article should know what SERP and competitor evidence shaped it.
- Editable at every step: AI suggestions should never be a dead end.
- Brand rules are first-class: every site should carry reusable voice, audience, claim, vocabulary, CTA, and safety rules.
- Cost-aware model routing: cheap models for extraction/classification; stronger models for strategy, final drafting, and hard evaluations.
- Source traceability: final briefs and drafts should show which insights came from which pages.
- Workflow memory: version briefs, drafts, checks, and prompts so users can compare and recover.
- Production safety: no client API keys in the browser, no unvalidated inputs, no large base64 blobs in SQLite.

## 6. Architecture Direction

Recommended near-term architecture:

- Keep React/Vite frontend for now.
- Split the monolithic `server.ts` into modules:
  - `server/app.ts`
  - `server/routes/projects.ts`
  - `server/routes/brands.ts`
  - `server/routes/settings.ts`
  - `server/services/ai/*`
  - `server/services/serp/*`
  - `server/services/storage/*`
  - `server/db/prisma.ts`
  - `server/validation/*`
- Introduce shared TypeScript types:
  - `src/shared/api.ts`
  - `src/shared/status.ts`
  - `src/shared/schemas.ts`
- Add Zod validation for all request bodies and route params.
- Move from SQLite to Postgres before multi-user production.
- Move screenshots and crawled page artifacts into object storage.
- Introduce background jobs for long-running AI/SERP/crawl operations.
- Add model-provider abstraction so Google, Together AI, OpenRouter, and others can be swapped per task.

Recommended production data services:

- Database: Neon Postgres or Supabase Postgres.
- Object storage: Cloudflare R2, Supabase Storage, or S3.
- Background jobs: Inngest, Trigger.dev, BullMQ + Redis, or a hosted queue.
- Auth: Clerk, Auth.js, Supabase Auth, or WorkOS for B2B.
- Observability: Sentry plus PostHog or OpenTelemetry-compatible logs.

## 7. Data Model Improvements

Current JSON-string fields should gradually become structured relational or JSON columns.

Recommended additions:

- `Workspace`
  - users belong to workspaces.
  - brands/sites belong to workspaces.
- `Membership`
  - user role: owner, admin, editor, viewer.
- `ArticleProjectEvent`
  - immutable audit trail of state transitions and generation events.
- `GenerationRun`
  - task type, provider, model, prompt version, token usage, cost, status, raw response, error.
- `SourceDocument`
  - competitor page or uploaded document content.
- `EvidenceItem`
  - SERP result, PAA question, extracted claim, competitor insight, screenshot reference.
- `BriefVersion`
  - versioned brief snapshots.
- `DraftVersion`
  - versioned draft snapshots.
- `QualityCheck`
  - keep, but expand to explicit categories and failure criteria.
- `Asset`
  - object storage key, mime type, size, checksum, source URL, project relation.

Important schema changes:

- Replace free-form status strings with a TypeScript enum and database enum-like constants.
- Add indexes for `workspaceId`, `brandId`, `projectId`, `updatedAt`, `status`.
- Store AI and SERP artifacts in normalized tables, not only stringified JSON.

## 8. Implementation Roadmap

### Phase 0: Repository Hygiene

Goal: make the project reliable for any coding agent.

Tasks:

- Rename package from `react-example` to `contentflow-ai`.
- Add `docs/CONTENTFLOW_PRODUCT_PLAN.md` as persistent context.
- Add `docs/AGENT_CONTEXT.md` or link this file from README.
- Update README with setup, environment variables, scripts, and architecture notes.
- Remove committed local DB files from future commits and add `*.db`, `*.db.bak`, and Prisma local artifacts to `.gitignore` where appropriate.
- Fix Windows-incompatible scripts such as `clean`.
- Ensure `npm install`, `npm run lint`, `npm run build`, and `npm run dev` work on Windows.
- Add a `.env.example` with no real secrets and with all planned provider keys listed.

Acceptance criteria:

- Fresh checkout can install, lint, build, and run locally.
- A new coding agent can understand the app by reading README plus this document.

### Phase 1: Stabilize Existing MVP

Goal: fix current workflow bugs without changing the product shape too much.

Tasks:

- Add Zod validation to API routes.
- Fix `/api/projects` to support `brandId`, `status`, and search query filters.
- Fix project detail include:
  - include `drafts.qualityChecks`
  - order briefs/drafts/checks by `createdAt`.
- Make quality check pass/fail real:
  - pass only if score thresholds are met and no blocking issues exist.
- Add resilient JSON helpers for parsing old stringified JSON.
- Replace browser `alert()` calls with app toasts.
- Add loading/error/empty states for all API calls.
- Keep Gemini API key server-only.
- Add basic API client wrapper on frontend.
- Add project delete/archive only if needed, with confirmation.

Acceptance criteria:

- User can create site, configure rules, create article, save context, add SERP/competitors, generate brief, generate draft, run quality check, and see results after reload.
- No API secret is bundled into the client.
- TypeScript check passes.

### Phase 2: Provider Abstraction and Cost Controls

Goal: support multiple AI providers and choose the cheapest competent model per task.

Tasks:

- Add AI provider interface:
  - `generateText`
  - `generateJson`
  - `analyzeImage`
  - `embedText`
  - token usage and cost reporting.
- Implement provider adapters:
  - Google Gemini.
  - OpenRouter free models.
  - Groq free plan if active account limits are sufficient.
  - Together AI later, when paid low-cost inference is allowed.
- Add model registry:
  - task type
  - provider
  - model id
  - context window
  - input/output prices
  - supports JSON schema
  - supports image input
  - supports tool/function calling
  - quality tier.
- Route tasks by cost/quality:
  - extraction/classification: cheaper model.
  - SERP summary: cheap-to-mid model.
  - content brief: mid-to-strong model.
  - final draft: mid-to-strong model.
  - final quality check: strong evaluator or multi-pass checks.
- Track token usage and estimated cost in `GenerationRun`.
- Add admin settings for default model policy.
- Add hard monthly budget and per-run max tokens.

Acceptance criteria:

- The app can switch between Gemini, OpenRouter, Groq, and later Together AI without changing workflow code.
- Each generation stores provider, model, token usage, estimated cost, and error details.
- Expensive models are not used accidentally for cheap extraction tasks.

### Phase 3: SERP and Research Automation

Goal: replace manual SERP screenshots with structured research.

Tasks:

- Integrate a SERP provider:
  - Tavily for free-account research/search while volume is low.
  - Gemini grounding where free-tier limits support it.
  - DataForSEO later for lowest pay-as-you-go SERP cost.
  - SerpApi later for simpler real-time developer experience.
  - Browserbase/Playwright only when true screenshots or browser interaction are required.
- Store structured SERP results:
  - organic results
  - ads if relevant
  - featured snippets
  - PAA
  - related searches
  - ranking URL metadata.
- Add competitor crawler:
  - fetch page
  - extract title/meta/H1/headings/body text
  - extract FAQ/schema
  - estimate word count
  - extract internal/external links
  - store source snapshot.
- Use custom fetch/readability extraction first, then Apify/Browserbase free quotas for limited tests; reserve Firecrawl for one-time evaluation or later paid crawling.
- Add source citation/evidence mapping into briefs.

Acceptance criteria:

- A user can click "Research SERP" and get structured, saved evidence without manual screenshots.
- Competitor data is reproducible and tied to source URLs.
- Brief generation cites stored evidence items internally.

### Phase 4: Editorial System

Goal: make ContentFlow useful to editors, not only prompt operators.

Tasks:

- Add editable brief UI.
- Add article editor:
  - Markdown editing.
  - preview.
  - section-level regeneration.
  - comment/note support later.
- Add draft version history.
- Add compare versions.
- Add quality-check panel with actionable fixes.
- Add "apply fix" or "regenerate section with recommendation."
- Add internal links manager per site.
- Add banned/preferred language checker independent of LLM.
- Add export options:
  - Markdown
  - HTML
  - DOCX
  - copy to clipboard.

Acceptance criteria:

- Users can revise, compare, and improve articles without losing previous outputs.
- Quality checks lead to concrete edits, not just scores.

### Phase 5: Multi-User SaaS Foundation

Goal: move from local prototype to real product.

Tasks:

- Add auth.
- Add workspaces and membership roles.
- Add production Postgres.
- Add object storage.
- Add background jobs.
- Add billing/subscription limits.
- Add rate limits.
- Add audit logs.
- Add API key/secrets management.
- Add deployment pipeline.

Acceptance criteria:

- Multiple users can safely use the system without seeing each other's data.
- Long-running tasks survive page reloads and server restarts.
- Usage and costs can be attributed to workspace/user/project.

### Phase 6: Publishing and Integrations

Goal: connect ContentFlow to where content actually goes.

Tasks:

- WordPress integration.
- Webflow integration.
- Shopify blog integration.
- Headless CMS integration via generic webhook/API.
- Google Search Console integration.
- Sitemap/internal-link import.
- Content calendar.
- Status handoff:
  - draft
  - editor review
  - ready to publish
  - published
  - needs refresh.

Acceptance criteria:

- Users can move from research to published content without leaving the app for core tasks.

## 9. AI Provider Strategy

Use a provider abstraction. Do not hardwire the app to one model vendor.

Recommended model roles:

- Cheap extraction and classification:
  - Together AI Gemma 4 31B
  - OpenRouter Gemma 4 31B
  - Gemini 3 Flash Preview
  - Gemini 2.5 Flash
- Brief generation:
  - Gemini 3 Flash Preview
  - Gemini 3 Pro Preview for premium mode
  - Gemma 4 31B if quality tests are acceptable.
- Draft generation:
  - Gemini 3 Flash Preview or Gemma 4 31B for low-cost mode.
  - Gemini 3 Pro Preview for premium/long/complex articles.
- Quality evaluation:
  - Ideally use a different model family from the writer when possible.
  - Use cheaper deterministic checks for banned words, headings, required terms, and length before calling LLM.
- Vision/SERP screenshot analysis:
  - Gemini if image understanding is strong and reliable.
  - Gemma 4 31B may be viable if the provider supports multimodal input in the API.

### Current Cost Signals

As of 2026-05-07, verified from current public pricing pages:

- Together AI lists Gemma 4 31B at `$0.20 / 1M input tokens` and `$0.50 / 1M output tokens`.
- OpenRouter lists Gemma 4 31B around `$0.13 / 1M input tokens` and `$0.38 / 1M output tokens`, with routing/fallback tradeoffs.
- Google Gemini 3 Flash Preview lists `$0.50 / 1M input tokens` and `$3.00 / 1M output tokens`.
- Google Gemini 3 Pro Preview lists `$2.00 / 1M input tokens` and `$12.00 / 1M output tokens` for prompts up to 200K tokens.
- Google Gemini 2.5 Flash on Vertex pricing is listed at `$0.30 / 1M input tokens` and `$2.50 / 1M output tokens`.
- Google Gemini 2.5 Pro on Vertex pricing is listed at `$1.25 / 1M input tokens` and `$10.00 / 1M output tokens` for prompts up to 200K tokens.

Example estimated cost for a text-only generation with 12K input tokens and 3K output tokens:

| Provider/model | Input cost | Output cost | Approx total |
| --- | ---: | ---: | ---: |
| Together Gemma 4 31B | $0.0024 | $0.0015 | $0.0039 |
| OpenRouter Gemma 4 31B | $0.0016 | $0.0011 | $0.0027 |
| Gemini 3 Flash Preview | $0.0060 | $0.0090 | $0.0150 |
| Gemini 3 Pro Preview | $0.0240 | $0.0360 | $0.0600 |
| Gemini 2.5 Flash | $0.0036 | $0.0075 | $0.0111 |
| Gemini 2.5 Pro | $0.0150 | $0.0300 | $0.0450 |

Conclusion:

- Together AI Gemma 4 31B is likely much cheaper than Gemini for many text-heavy tasks.
- Gemini Flash may still be worth using where Google grounding, multimodal support, structured output reliability, or model quality is materially better.
- Gemini Pro should be reserved for premium strategy, complex briefs, long-context work, or fallback when cheaper models fail quality gates.
- The right architecture is model routing, not provider replacement.

## 10. External Tools and Providers

### Free-Account-First Constraint

Current decision: use Neon Postgres, Cloudflare R2, and Clerk. Free-account-first means this plan should prefer providers with a real free plan or renewable free monthly quota, not short free trials. Paid providers can stay documented as later upgrades, but they should not be part of the immediate build path.

The immediate product should be designed so it still works when every external service is on a free tier. This means:

- enforce low usage limits in the app during development.
- add provider abstraction before committing deeply to any paid AI/SERP vendor.
- store all token/credit/request usage.
- keep manual fallback flows for SERP and competitor research.
- avoid paid-only features until the free-stack MVP is stable.

### Decided Core Stack

Database:

- Neon Postgres: keep. Neon currently has a no-time-limit Free plan with per-project compute/storage allowances. Use this instead of SQLite once the MVP is ready to leave local-only development.

Object storage:

- Cloudflare R2: keep. R2 currently has a monthly free tier for Standard storage and operations, plus free egress. Use it for screenshots, crawled page snapshots, exports, and generated assets.

Auth:

- Clerk: keep. Clerk currently has a Hobby plan with a substantial free monthly user allowance and prebuilt auth UI. Use Clerk for user identity and later organizations/workspaces if the free plan supports the needed shape.

### Free-First AI Inference

Use these now:

- Google Gemini Developer API free tier: best immediate default because the current app already uses Gemini and the free tier includes free input/output tokens for several non-Pro models. Caveat: free-tier content may be used to improve Google products, so do not send sensitive customer data on the free tier.
- Gemini 2.5 Flash / Flash-Lite / Gemma models via Google AI Studio/API: preferred for low-cost/free development tasks, multimodal tests, and search-grounding experiments where available.
- OpenRouter free models: useful as a free fallback/router for prototyping. Caveat: free plan rate limits are low, free model availability can change, and the selected model may vary unless a specific `:free` model is chosen.
- GroqCloud free plan: useful for fast open-model prototyping and extraction/classification tasks. Verify active model availability before implementation.
- Hugging Face Inference Providers free monthly credits: useful only for small experiments because the free monthly credit is tiny. Treat it as a test bench, not a core production provider.

Defer until paid exploration:

- Together AI: keep in the long-term plan because Gemma 4 31B appears much cheaper than Gemini paid models for text-heavy workloads, but do not make it a required MVP dependency unless its account includes durable free credits suitable for ongoing use.
- Google Vertex AI: defer. Useful for production governance and enterprise deployment, but not needed for a free-account MVP.

### Free-First SERP and Search Data

Use these now:

- Tavily: currently offers a no-credit-card free plan with monthly API credits. Use it for lightweight web search, source discovery, and research-assistant style queries.
- Gemini grounding with Google Search: where free-tier limits allow it, use this for research synthesis and source-backed answers. Caveat: availability and limits vary by model/tier.
- Manual SERP entry: keep as a first-class fallback. Users should be able to paste URLs, SERP screenshots, PAA questions, related searches, and competitor notes without any paid API.
- Custom local/browser research: for development, allow manually supplied URLs and use simple server-side fetch/readability extraction where legal and technically feasible.

Defer until paid exploration:

- DataForSEO: likely the best paid SERP value later, but not free-account-first.
- SerpApi: strong developer experience, but not free-account-first for ongoing use.
- Ahrefs/Semrush APIs: only if target customers already have paid accounts or the app reaches a paid tier.

### Free-First Web/Page Extraction

Use these now:

- Custom fetch + Readability/extractor pipeline: cheapest ongoing approach for simple pages. It should be the default for free-mode competitor extraction.
- Browserbase free plan: useful for limited hosted browser tests, screenshots, fetch/search experiments, and browser automation prototypes.
- Apify free plan: useful for small recurring scraping tests because it includes monthly platform credits. Validate each Actor's own pricing before relying on it.
- Firecrawl free plan: useful for initial evaluation only because its free credits are one-time, not a renewable free tier. Do not make it the default free-mode dependency.
- Local Playwright: useful for development and screenshots if running locally or in CI. It is not a hosted provider, but it can keep costs at zero for manual/developer workflows.

Defer until paid exploration:

- Firecrawl as production crawler.
- Browserbase paid browser hours/proxies.
- Apify paid Actors/proxies.

### Background Jobs and Queues

Use these now:

- In-process jobs for local MVP only, with job rows in Postgres to track status.
- Upstash QStash free tier: useful for lightweight scheduled/background HTTP workflows.
- Upstash Redis free tier: useful for queues, rate limits, and job state if a Redis-like service is needed.
- Upstash Workflow free tier: evaluate as a free background workflow option before adding heavier infrastructure.
- Vercel Workflow/Queues free included usage if deploying on Vercel.
- Cloudflare Workers free plan if deploying worker-style background endpoints near R2.

Defer until paid exploration:

- Trigger.dev paid plans.
- Inngest paid usage beyond any free tier.
- Dedicated Redis hosting.

### Observability and Analytics

Use these now:

- PostHog: strong free tier for analytics, session replay, feature flags, and lightweight error/event tracking. Prefer this first because it covers several product needs in one free account.
- Sentry Developer/free plan: useful for focused error tracking if PostHog is not enough. Keep event filtering aggressive because free limits are finite.
- OpenTelemetry: keep instrumentation vendor-neutral so the app can switch providers later.
- Built-in structured logs: always keep server logs useful even without a vendor.

### Hosting

Free-account candidates:

- Vercel Hobby: strong fit for React/Node deployments with free monthly included usage and easy GitHub deploys.
- Cloudflare Pages + Workers: strong fit if leaning into Cloudflare R2 and edge functions.
- Render/Railway/Fly free options should only be used after verifying current free plans; many platforms have changed free tiers over time.

### Payments

Defer for now:

- Stripe: not needed while the product is free-account-only. Keep the architecture ready for usage-based billing later, but do not implement billing before the core workflow is valuable.
- Clerk Billing: possible later if it fits the pricing model, but not needed now.

### CMS/Publishing

Use these now:

- Generic Markdown export.
- HTML export.
- Webhook export endpoint.
- WordPress REST API only with user-supplied credentials.

Defer until product value is proven:

- Webflow CMS API.
- Shopify Admin API.
- Deeper CMS sync, scheduled publishing, and paid integration maintenance.

### Content/SEO Integrations

Use these now:

- Sitemap parser.
- Manual internal-link import via sitemap URL or pasted URL list.
- Google Search Console API if the user can connect their own Google account/project without app-side paid cost.
- Google Analytics 4 later, only if it directly improves content refresh decisions.

Defer until paid customers:

- Ahrefs/Semrush APIs.
- Enterprise SEO data providers.

## 11. Recommended Provider Choices by Stage

Free-account MVP:

- Neon Postgres for database.
- Cloudflare R2 for screenshots/source artifacts.
- Clerk for authentication.
- Gemini Developer API free tier as the first AI provider.
- OpenRouter free models and Groq free plan as optional fallback/test providers.
- Tavily free monthly credits for lightweight research/search.
- Custom fetch/readability extraction plus manual competitor input.
- Browserbase and Apify free plans only for limited browser/scraping experiments.
- PostHog free tier for analytics and feature flags.
- Sentry free plan only if dedicated error tracking is needed.
- Upstash free tier for Redis/QStash/Workflow if background jobs need an external service.
- Vercel Hobby or Cloudflare Pages/Workers for hosting, depending on the deployment direction.

Free-account private beta:

- Keep the same free-stack providers.
- Add hard usage caps per user/workspace so free quotas are not exhausted by one session.
- Add provider-level feature flags so paid services can be tested without becoming required.
- Keep manual fallbacks for every paid-equivalent workflow.
- Add cost/usage dashboards even while costs are zero; this prepares the app for paid usage later.

Paid upgrade path after validation:

- Together AI Gemma 4 31B for lower-cost text-heavy generation if quality tests pass.
- DataForSEO for structured SERP data.
- Firecrawl or paid Browserbase/Apify for production-grade extraction.
- Gemini paid tier or Vertex AI for higher limits, stronger models, privacy controls, and production grounding.
- Stripe or Clerk Billing for subscriptions and usage-based billing.
- CMS publishing integrations after users prove they want to move content directly into their publishing systems.

## 12. Cost-Control Rules

The app should enforce cost controls from the start:

- Never run AI calls from the browser.
- Store all token usage and estimated costs.
- Apply max input/output tokens by task.
- Prefer deterministic checks before LLM checks.
- Use cheaper models first for:
  - extraction
  - classification
  - summarization
  - scoring drafts.
- Use expensive models only for:
  - complex reasoning
  - final premium drafts
  - failure recovery
  - long-context synthesis.
- Cache repeated SERP and competitor analyses per keyword/location/device/date.
- Deduplicate crawled competitor URLs.
- Use batch APIs for non-interactive generation where providers support them.
- Add workspace spend caps.
- Add admin-visible cost dashboard.

## 13. Security and Compliance Baseline

Must fix before production:

- No API keys in frontend bundles.
- Validate all request bodies with Zod.
- Add auth and workspace authorization checks.
- Sanitize rendered HTML/Markdown.
- Restrict image/file uploads by mime type and size.
- Store uploads in object storage, not DB.
- Add rate limiting.
- Add audit logging for destructive actions.
- Add CSRF/session strategy if cookie-based auth is used.
- Add dependency scanning.
- Add secret scanning in CI.
- Add provider spend caps where supported.

## 14. Suggested Environment Variables

Core:

- `DATABASE_URL`
- `APP_URL`
- `NODE_ENV`
- `SESSION_SECRET` or auth-provider equivalent

AI:

- `GOOGLE_GENERATIVE_AI_API_KEY`
- `GEMINI_API_KEY` only if keeping current naming temporarily
- `OPENROUTER_API_KEY`
- `GROQ_API_KEY`
- `HUGGINGFACE_API_KEY`
- `TOGETHER_API_KEY` later, when paid low-cost inference is allowed
- `DEFAULT_AI_PROVIDER`
- `DEFAULT_LOW_COST_MODEL`
- `DEFAULT_PREMIUM_MODEL`
- `AI_MONTHLY_BUDGET_USD`
- `AI_FREE_MODE_ONLY`

SERP/research:

- `TAVILY_API_KEY`
- `BROWSERBASE_API_KEY`
- `APIFY_TOKEN`
- `FIRECRAWL_API_KEY` only for one-time free-credit evaluation or later paid use
- `DATAFORSEO_LOGIN` later, when paid SERP is allowed
- `DATAFORSEO_PASSWORD` later, when paid SERP is allowed
- `SERPAPI_API_KEY` later, when paid SERP is allowed

Storage:

- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET`
- `R2_PUBLIC_BASE_URL`

Auth/billing:

- `CLERK_SECRET_KEY`
- `CLERK_PUBLISHABLE_KEY`
- `STRIPE_SECRET_KEY` later, when paid plans are introduced
- `STRIPE_WEBHOOK_SECRET` later, when paid plans are introduced

Background jobs:

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `QSTASH_TOKEN`
- `QSTASH_CURRENT_SIGNING_KEY`
- `QSTASH_NEXT_SIGNING_KEY`

Observability:

- `SENTRY_DSN`
- `POSTHOG_KEY`
- `POSTHOG_HOST`

## 15. Agent Working Instructions

When another AI coding tool works on this repo:

- Read this file first.
- Do not treat the app as a generic AI article writer.
- Preserve the product direction: evidence-driven editorial workflow.
- Prefer small, verifiable phases.
- Do not introduce a new framework without a concrete reason.
- Keep API keys server-only.
- Add validation when touching API routes.
- Add usage/cost logging when touching AI calls.
- Keep UI dense, professional, and workflow-oriented.
- Do not add marketing landing pages before the core product is usable.
- Prefer provider abstraction over direct one-off vendor integrations.
- If adding a provider, update this document with model IDs, costs, limitations, and env vars.

## 16. Immediate Next Sprint

Recommended next sprint scope:

1. Fix repository hygiene:
   - install dependency workflow
   - package naming
   - README
   - `.gitignore`
   - Windows-safe scripts.
2. Fix current workflow bugs:
   - project filtering
   - nested quality checks
   - real pass/fail quality checks
   - server-only API key handling.
3. Add API validation:
   - brands
   - brand pack
   - projects
   - competitors
   - screenshots
   - generation endpoints.
4. Introduce AI service abstraction:
   - keep Gemini adapter
   - add OpenRouter free-model adapter
   - add Groq adapter if a free API key is available
   - keep Together AI as a later paid adapter
   - store model/provider metadata.
5. Add cost tracking:
   - `GenerationRun`
   - token usage
   - estimated cost
   - status/error.
6. Add free-mode provider caps:
   - per-user generation limits
   - per-provider daily request limits
   - free-tier warning messages
   - manual fallbacks for SERP and competitor input.

This sprint is more valuable than adding new user-facing features because it turns the prototype into a maintainable base.

## 17. Source Links

AI/model pricing and capability references:

- Together AI pricing: https://www.together.ai/pricing
- Google Gemini Developer API pricing: https://ai.google.dev/pricing
- Google Gemini API pricing docs: https://ai.google.dev/gemini-api/docs/pricing
- Google Gemini API rate limits: https://ai.google.dev/gemini-api/docs/rate-limits
- Google Vertex AI generative AI pricing: https://cloud.google.com/vertex-ai/generative-ai/pricing
- OpenRouter pricing: https://openrouter.ai/pricing
- OpenRouter free models router: https://openrouter.ai/docs/guides/routing/routers/free-models-router
- OpenRouter Gemma 4 31B model page: https://openrouter.ai/google/gemma-4-31b-it
- OpenRouter Gemma 4 31B pricing page: https://openrouter.ai/google/gemma-4-31b-it/pricing
- Groq pricing: https://groq.com/pricing
- GroqCloud product/plans: https://groq.com/products
- Hugging Face Inference Providers pricing: https://huggingface.co/docs/inference-providers/main/en/pricing

SERP/research providers:

- DataForSEO SERP API pricing: https://dataforseo.com/apis/serp-api/pricing
- DataForSEO SERP API cost explanation: https://dataforseo.com/help-center/serp-api-cost-explained
- SerpApi pricing: https://serpapi.com/pricing
- SerpApi Google Search API: https://serpapi.com/
- Tavily credits/pricing docs: https://docs.tavily.com/documentation/api-credits
- Tavily pricing: https://www.tavily.com/pricing
- Tavily Search API overview: https://help.tavily.com/articles/4840311948-tavily-search-api
- Firecrawl billing docs: https://docs.firecrawl.dev/billing
- Firecrawl pricing: https://www.firecrawl.dev/pricing
- Browserbase pricing: https://www.browserbase.com/pricing/
- Browserbase screenshots docs: https://docs.browserbase.com/features/screenshots
- Apify pricing: https://apify.com/pricing/

Database, hosting, storage:

- Neon pricing: https://neon.com/pricing
- Cloudflare R2 pricing: https://developers.cloudflare.com/r2/pricing/
- Cloudflare R2 product page: https://www.cloudflare.com/developer-platform/products/r2/
- Vercel pricing: https://vercel.com/pricing
- Vercel Hobby plan docs: https://vercel.com/docs/plans/hobby
- Cloudflare Workers pricing: https://developers.cloudflare.com/workers/platform/pricing/
- Clerk pricing: https://clerk.com/pricing
- Upstash Redis pricing: https://upstash.com/pricing/redis
- Upstash QStash pricing: https://upstash.com/pricing/qstash
- Upstash Workflow pricing: https://upstash.com/pricing/workflow
- PostHog product/free-tier overview: https://posthog.com/
- Sentry pricing: https://sentry.io/pricing
