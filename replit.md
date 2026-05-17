# WC2026 Fan Concierge

A multilingual AI chatbot that helps fans from 48 countries navigate the 2026 FIFA World Cup — visa requirements, stadium logistics, match schedules, fan fests, transit, and emergency contacts — powered by Gemini AI and responding in the fan's own language.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/fan-concierge run dev` — run the web app frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- Required env: `GEMINI_API_KEY` — Gemini AI API key (set in secrets)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- AI: Google Gemini 2.0 Flash via `@google/generative-ai`
- Frontend: React + Vite + Tailwind CSS + shadcn/ui
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod schemas
- `artifacts/api-server/src/routes/chat.ts` — Gemini chat route
- `artifacts/api-server/src/knowledge/` — World Cup knowledge base (stadiums, visa, schedule, etc.)
- `artifacts/fan-concierge/src/` — React frontend

## Architecture decisions

- Knowledge base is structured TypeScript files loaded at server start and injected as system prompt context (~50K tokens) — no vector DB needed for MVP
- Gemini 2.0 Flash chosen for speed and multilingual capability across ~30 languages
- Language detection in responses is handled by Gemini itself; the server does a script-based heuristic for the `detectedLanguage` field
- Conversation history is held in React state on the client and sent with each request (stateless server)
- Suggested questions fetched from API and displayed as clickable chips that disappear after use

## Product

- Real-time multilingual AI concierge for World Cup 2026 fans
- Covers: match schedules (104 games), 16 stadiums with transit/entry details, visa restrictions (39 countries + $15K bonds), fan fests in all 16 cities, emergency contacts, ticketing, and broadcast info
- Supports ~30 languages — detects language automatically and replies in the same language
- Key pain point addressed: fans from Algeria, Senegal, Iran, Ivory Coast etc. face $15K visa bonds or outright travel bans — the concierge guides them to Canada/Mexico alternatives

## User preferences

- Use Gemini AI (not Claude/OpenAI)
- Multilingual support is a core feature

## Gotchas

- `@google/generative-ai` is externalized in esbuild config (under `@google/*`) — do not bundle it
- Use `import { z } from "zod"` (not `"zod/v4"`) in api-server routes
- Session ID is generated server-side on first request and returned to client for subsequent requests

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
