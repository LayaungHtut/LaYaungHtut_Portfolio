<!--
  LYH — La Yaung Htut
  Portfolio · CMS · AI assistant
  Brand direction: near-black, warm paper, restrained typography.
-->

<div align="center">
  <img src="https://raw.githubusercontent.com/LayaungHtut/LaYaungHtut_Portfolio/master/static/lyh_symbol_primary.svg#gh-light-mode-only" width="56" height="56" alt="LYH symbol" />
  <img src="https://raw.githubusercontent.com/LayaungHtut/LaYaungHtut_Portfolio/master/static/lyh_symbol_reversed.svg#gh-dark-mode-only" width="56" height="56" alt="LYH symbol" />

  <h1>La Yaung Htut — Portfolio</h1>
  <p><strong>A personal portfolio, content management system, and AI-powered assistant.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/SVELTEKIT-0A0A0C?style=flat-square&logo=svelte&logoColor=white" alt="SvelteKit" />
    <img src="https://img.shields.io/badge/SVELTE_5-0A0A0C?style=flat-square&logo=svelte&logoColor=white" alt="Svelte 5" />
    <img src="https://img.shields.io/badge/TYPESCRIPT-STRICT-0A0A0C?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript strict" />
    <img src="https://img.shields.io/badge/NEON-POSTGRESQL-0A0A0C?style=flat-square&logo=postgresql&logoColor=white" alt="Neon PostgreSQL" />
  </p>

  <p>
    <a href="https://github.com/LayaungHtut">GitHub</a>
    &nbsp;·&nbsp;
    <a href="https://www.linkedin.com/in/la-yaung-htut-799a6634a/">LinkedIn</a>
  </p>
</div>

---

## Overview

This repository contains the source code for my personal portfolio. It combines a public-facing website, a database-driven CMS, and an AI assistant in one SvelteKit application.

Portfolio content is managed through the /admin interface rather than being hard-coded into page components. This includes profile content, case studies, technologies, career journey, values, leadership, YOUTHs, social links, AI knowledge, FAQs, and site settings.

## Architecture

```
                 ┌─────────────────────────┐
                 │      Visitor / Admin    │
                 └────────────┬────────────┘
                              │
                              ▼
                 ┌─────────────────────────┐
                 │       SvelteKit         │
                 │   SSR · Routes · Actions│
                 └────────────┬────────────┘
                              │
                              ▼
                 ┌─────────────────────────┐
                 │      Drizzle ORM        │
                 └────────────┬────────────┘
                              │
                              ▼
                 ┌─────────────────────────┐
                 │    Neon PostgreSQL      │
                 └─────────────────────────┘
```

The browser does not connect directly to the database. Database access stays on the server, behind the application's data-access layer.

## Core capabilities

| Area | What it provides |
| --- | --- |
| Public portfolio | Home, about, work, case studies, lab, journey, now, and contact pages |
| Content management | Admin interface for editing portfolio content and site settings |
| Structured content | Database-backed profile, projects, technologies, leadership, values, and other sections |
| AI assistant | “Ask La Yaung”, grounded in published knowledge and FAQs |
| Authentication | Admin-only sign-in with password hashing, HTTP-only cookies, database-backed sessions, and login rate limiting |
| Validation | Zod schemas for admin form inputs |
| Metadata | Sitemap, Open Graph metadata, and social preview images |

## Technology

<div align="center">

**Application**

<img src="https://img.shields.io/badge/SvelteKit-0A0A0C?style=flat-square&logo=svelte&logoColor=white" />
<img src="https://img.shields.io/badge/Svelte_5-0A0A0C?style=flat-square&logo=svelte&logoColor=white" />
<img src="https://img.shields.io/badge/TypeScript-0A0A0C?style=flat-square&logo=typescript&logoColor=white" />
<img src="https://img.shields.io/badge/Tailwind_CSS_v4-0A0A0C?style=flat-square&logo=tailwindcss&logoColor=white" />

**Data & validation**

<img src="https://img.shields.io/badge/Neon_PostgreSQL-0A0A0C?style=flat-square&logo=postgresql&logoColor=white" />
<img src="https://img.shields.io/badge/Drizzle_ORM-0A0A0C?style=flat-square&logo=drizzle&logoColor=white" />
<img src="https://img.shields.io/badge/Zod-0A0A0C?style=flat-square&logo=zod&logoColor=white" />

**Tooling & testing**

<img src="https://img.shields.io/badge/Vite-0A0A0C?style=flat-square&logo=vite&logoColor=white" />
<img src="https://img.shields.io/badge/ESLint-0A0A0C?style=flat-square&logo=eslint&logoColor=white" />
<img src="https://img.shields.io/badge/Prettier-0A0A0C?style=flat-square&logo=prettier&logoColor=white" />
<img src="https://img.shields.io/badge/Vitest-0A0A0C?style=flat-square&logo=vitest&logoColor=white" />

</div>

## Getting started

### Requirements

- Node.js
- npm
- A Neon PostgreSQL database

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example file and add your values:

```bash
cp .env.example .env
```

At minimum, configure DATABASE_URL before running database commands.

### 3. Set up the database

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 4. Create an administrator

```bash
npm run admin:create -- --email you@example.com --password "a-strong-password" --name "La Yaung Htut"
```

There is no public registration route. Create administrator accounts from the command line.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite. The public site is served at /; the CMS is available at /admin/login.

## Environment variables

See [.env.example](.env.example) for the complete list.

| Variable | Purpose |
| --- | --- |
| DATABASE_URL | Neon PostgreSQL connection string |
| SESSION_SECRET | Reserved for future use; current sessions use opaque database-backed tokens |
| AI_API_KEY | Optional OpenRouter API key for the AI assistant |
| AI_MODEL | OpenRouter model slug; defaults to anthropic/claude-sonnet-4.5 |
| PUBLIC_SITE_URL | Canonical site URL used when generating the sitemap |

Without AI_API_KEY, “Ask La Yaung” falls back to local keyword matching over published FAQs and knowledge entries.

## Available scripts

| Command | Description |
| --- | --- |
| npm run dev | Start the development server |
| npm run build | Build the application |
| npm run preview | Preview the production build |
| npm run check | Run Svelte and TypeScript checks |
| npm run lint | Check formatting and lint rules |
| npm run format | Format the codebase |
| npm run test | Run the test suite |
| npm run db:generate | Generate Drizzle migrations |
| npm run db:migrate | Apply database migrations |
| npm run db:push | Push the schema directly (development convenience) |
| npm run db:studio | Open Drizzle Studio |
| npm run db:seed | Seed initial portfolio content |
| npm run admin:create | Create an administrator account |

## Project structure

```
src/
├── lib/
│   ├── server/
│   │   ├── db/
│   │   │   ├── schema.ts
│   │   │   └── repositories/
│   │   ├── auth/
│   │   ├── ai/
│   │   └── storage/
│   └── validation/
└── routes/
    ├── (public)/
    ├── admin/
    └── api/
        └── ask/

static/                 Brand assets, icons, and public files
drizzle/                Database migrations
scripts/                Project utility scripts
.env.example            Environment variable template
```

## Design identity

The interface follows the LYH identity system documented in [portfolio-brand-integration.md](portfolio-brand-integration.md).

| Token | Value | Application |
| --- | --- | --- |
| Ink | #0A0A0C | Public dark surfaces |
| Paper | #F7F6F2 | Primary text on dark surfaces |
| Slate | #0F172A | Primary mark on light surfaces |

The official reversed LYH symbol is used on dark public surfaces; the primary slate symbol is reserved for light surfaces. The visual approach is intentionally restrained: clear typography, deliberate spacing, and no unnecessary repetition of the brand mark.

## Security & deployment notes

- Database queries run on the server; the browser never connects directly to Neon.
- Admin passwords are hashed with scrypt.
- Sessions use HTTP-only cookies and database-backed opaque tokens.
- Login attempts are rate-limited.
- Admin form inputs are validated with Zod.
- The AI assistant uses published knowledge and FAQs only. If it cannot ground an answer, it returns a fixed fallback rather than inventing information.
- The local filesystem media-storage driver is for development. Use an S3-compatible storage provider (such as Cloudflare R2) before relying on uploads in a serverless production deployment.
- Select the SvelteKit adapter that matches your deployment platform and configure the production environment variables before release.

---

<div align="center">
  <sub>Designed and built by <a href="https://github.com/LayaungHtut">La Yaung Htut</a>.</sub>
  <br />
  <sub>Build with intention. Keep it simple. Make it matter.</sub>
</div>
