# SPM AI Tutor

A mobile (Expo) app that helps Malaysian SPM students study with AI. Powered by Gemini through the Replit AI Integrations proxy — no user API key required.

## Features

- **AI Chat** — open-ended SPM tutor chat with persistent history (AsyncStorage).
- **Quiz Generator** — 5 SPM-style MCQs from any topic.
- **Smart Notes** — concise revision bullets.
- **AI Marker** — grades and improves a written answer.
- **Mock Exam** — generates a 5-question paper with marking scheme.
- **Step Solver** — worked solutions for math/science questions.
- **Saved library** — bookmark any AI output for later.

## Architecture

Monorepo (pnpm) with three artifacts:

- `artifacts/spm-tutor` — Expo app (the product). Tabs: Tutor (home), Chat, Saved. Tool detail at `/tool/[id]`.
- `artifacts/api-server` — Express server with `POST /api/ai/spm` route (`task`, `input`, `subject`). Builds a per-task prompt and calls Gemini `gemini-2.5-flash`. In-memory response cache.
- `artifacts/mockup-sandbox` — design canvas (unused for production).

Shared libs:
- `lib/integrations-gemini-ai` — Gemini SDK wrapper for the AI proxy.
- `lib/api-spec` (OpenAPI) → generates `lib/api-zod` and `lib/api-client-react`.

## Env / Secrets

- `AI_INTEGRATIONS_GEMINI_BASE_URL`, `AI_INTEGRATIONS_GEMINI_API_KEY` — provisioned by the Gemini integration.
- `EXPO_PUBLIC_DOMAIN` — used by the mobile client to call the API.

## Auth (Replit OIDC)
- DB schema in `lib/db/src/schema/auth.ts` (users + sessions). Pushed to Postgres.
- Server auth: `artifacts/api-server/src/lib/auth.ts`, `middlewares/authMiddleware.ts`, `routes/auth.ts` (login/callback/logout + mobile token-exchange/logout). `app.ts` wires `cookieParser`, CORS with credentials, `authMiddleware`.
- Mobile auth: `artifacts/spm-tutor/lib/auth.tsx` (`AuthProvider`, `useAuth`). Wrapped in `_layout.tsx`. Uses `expo-auth-session` PKCE + `expo-secure-store` for token. Profile tab shows Sign in / Log out card.
- Metro `blockList` excludes openid-client + secure-store temp dirs.
- Env: relies on `REPL_ID`, `EXPO_PUBLIC_REPL_ID`, `EXPO_PUBLIC_DOMAIN` (set in dev script).
- Stripe: blocked on free tier, premium UI is visual-only.

## Notes

- AsyncStorage keys: `spm:chat:v1` (chat history), `spm:saved:v1` (saved items).
- Frontend uses direct `fetch` to `/api/ai/spm` (skips orval client to avoid base-URL configuration).
- `lib/integrations-gemini-ai` template needed two fixes: `@types/node` devDep and named `AbortError` import from `p-retry`.
- `@google/genai` added as a direct dep of `api-server` (esbuild externalizes `@google/*`).
