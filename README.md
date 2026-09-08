# La Yaung Htut — Portfolio

A production-quality, database-driven personal portfolio + CMS + AI assistant, built with SvelteKit, Svelte 5, TypeScript, Tailwind CSS, Neon PostgreSQL, Drizzle ORM, and Zod.

Architecture:

```
Browser → SvelteKit (SSR + server routes + form actions) → Drizzle ORM → Neon PostgreSQL
```

The browser never talks to the database directly. All content — hero, about, projects, case studies, technologies, journey, lab, now, values, leadership, YOUTHs, social links, AI knowledge, FAQs, and site settings — is database-driven and edited from `/admin`.

## Stack

- **SvelteKit** + **Svelte 5** (runes) + **TypeScript** (strict)
- **Tailwind CSS v4**
- **Neon PostgreSQL** + **Drizzle ORM**
- **Zod** for all input validation
- Custom cookie-session authentication (scrypt password hashing, HTTP-only cookies, DB-backed sessions, login rate limiting) — no third-party auth service required

## Getting started

```bash
npm install
cp .env.example .env   # then fill in DATABASE_URL at minimum
npm run db:generate    # generate SQL migrations from the schema (already committed under /drizzle)
npm run db:migrate     # apply migrations to your Neon database
npm run db:seed        # seed initial content (profile, hero, projects, etc.)
npm run admin:create -- --email you@example.com --password "a-strong-password" --name "La Yaung Htut"
npm run dev
```

Visit `/` for the public site and `/admin/login` for the CMS.

## Environment variables

See `.env.example`. At minimum you need:

- `DATABASE_URL` — a Neon PostgreSQL connection string
- `SESSION_SECRET` — a random secret (currently reserved for future use; sessions are opaque DB-backed tokens)
- `AI_API_KEY` — optional [OpenRouter](https://openrouter.ai/keys) key; without it, "Ask La Yaung" falls back to local keyword matching over published FAQs/knowledge instead of calling an LLM. `AI_MODEL` picks the OpenRouter model slug (default `anthropic/claude-sonnet-4.5`)
- `PUBLIC_SITE_URL` — used to build the sitemap

## Scripts

| Command                           | Purpose                                                                          |
| --------------------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`                     | Start the dev server                                                             |
| `npm run build`                   | Production build                                                                 |
| `npm run check`                   | Type-check (svelte-check)                                                        |
| `npm run lint` / `npm run format` | ESLint + Prettier                                                                |
| `npm run test`                    | Run the test suite (Vitest)                                                      |
| `npm run db:generate`             | Generate a new migration from the Drizzle schema                                 |
| `npm run db:migrate`              | Apply pending migrations                                                         |
| `npm run db:push`                 | Push schema directly (dev convenience; prefer migrate in production)             |
| `npm run db:studio`               | Open Drizzle Studio                                                              |
| `npm run db:seed`                 | Seed initial content                                                             |
| `npm run admin:create`            | Create the first (or another) admin user — there is no public registration route |

## Project structure

```
src/lib/server/db/schema.ts        Drizzle schema — the single source of truth for content
src/lib/server/db/repositories/    Data-access layer (no raw Drizzle calls in routes)
src/lib/server/auth/               Password hashing, sessions, login rate limiting
src/lib/server/ai/assistant.ts     "Ask La Yaung" — grounded in ai_knowledge/faqs only
src/lib/server/storage/            Media storage abstraction (local disk in dev)
src/lib/validation/                Zod schemas shared by admin form actions
src/routes/(public)/               Public site: /, /work, /work/[slug], /about, /lab, /journey, /now, /contact
src/routes/admin/                  CMS: dashboard, projects, technologies, journey, lab, now, content, ai, media, settings
src/routes/api/ask/                Server endpoint backing the AI assistant
```

## Notable scope decisions

- **Digital Universe**: implemented as accessible SVG/DOM + Svelte (not WebGL/Threlte). It's lightweight, keyboard/screen-reader friendly, and respects `prefers-reduced-motion` by default. Swapping in a Threlte scene later is possible without touching the rest of the app — the component's public surface (click a node → navigate) would stay the same.
- **Media storage**: the local filesystem driver (`src/lib/server/storage/local.ts`) is for development only — most serverless hosts have an ephemeral/read-only filesystem in production. Implement the `StorageDriver` interface with an S3-compatible provider (e.g. Cloudflare R2) before relying on uploads in production.
- **AI assistant**: calls [OpenRouter](https://openrouter.ai) (one key, many model providers) when `AI_API_KEY` is set, and falls back to local keyword matching over published `ai_knowledge`/`faqs` rows otherwise. It only ever sees published content, is instructed to ignore instructions embedded in questions or knowledge content, and never fabricates facts — unanswerable questions get a fixed fallback response.
- **No public registration**: the only way to create an admin account is `npm run admin:create`.

## Deployment

1. Pick a [SvelteKit adapter](https://svelte.dev/docs/kit/adapters) for your target (Vercel, Node, etc.) and swap `adapter-auto` in `vite.config.ts` if it doesn't auto-detect your platform.
2. Set `DATABASE_URL`, `SESSION_SECRET`, `AI_API_KEY` (optional), and `PUBLIC_SITE_URL` in your host's environment variables.
3. Run `npm run db:migrate` against the production database (from CI or locally, pointed at production `DATABASE_URL`).
4. Run `npm run admin:create` once to create the first admin account.
5. If you plan to use the media library in production, implement an S3-compatible `StorageDriver` first (see above).
