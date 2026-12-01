@AGENTS.md

# BriefStory

A web app that turns resume bullets into STAR interview stories. See README.md for the full description and environment setup.

## Tech Stack
Next.js 16 (App Router), React 19, TypeScript, Vercel AI SDK + Zod,
Neon Postgres + Drizzle ORM, Tailwind CSS v4 + shadcn/ui, next-intl, pnpm

## Commands
- `pnpm dev`: start the dev server
- `pnpm lint`: run ESLint
- `pnpm build`: production build (also runs type checking)
- `pnpm db:push` / `db:generate` / `db:migrate`: database schema
- There is currently no test command

## Project Conventions
- Use Server Components by default. Only the interactive generator is a client component.
- AI output must always match the Zod schema in `types/`.
- Input length limits are defined only in `lib/limits.ts`, shared by the API and the textareas.
- Every model call must set `maxOutputTokens`.
- When adding text, add the key to both `messages/en.json` and `messages/zh-TW.json`. A missing key fails the type check.

## Working Rules
- Before using an API from the AI SDK, OpenAI, or Next.js, check the official docs and confirm the parameters are not deprecated. Do not write from memory.
- After making changes, run `pnpm lint` and `pnpm build`, and report only once both pass.
- Do not add new dependencies. If one is needed, explain why first.
- Do not read or print the contents of `.env`, `.env.local`, or `.env.production` (they contain real keys and database credentials).
- To see which environment variables exist, read `.env.example`.

## Workflow
1. First read the relevant code, explain your understanding and proposed approach, and wait for my confirmation before making changes.
2. Only do what is within the scope of the request. If you notice problems outside the scope, list them instead of fixing them.