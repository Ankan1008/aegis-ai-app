# Aegis — Frontend (Frontend Milestone 1: core chat UI)

React 18 + TypeScript + Vite + Tailwind + Zustand, per the stack chosen in
the backend's original architecture doc (`/docs` at the repo root).

## Setup

```bash
cd frontend
cp .env.example .env      # points at the backend; defaults to localhost:8000
npm install
npm run dev
```

Requires the backend running (see `/backend`'s README) — `docker compose
-f docker/docker-compose.yml up` from the repo root, or `uvicorn
app.main:app --reload` from `/backend`.

## What's built (this milestone)

- Auth: signup, login, session persistence across reloads (refresh token
  in `localStorage`, access token memory-only, transparent refresh-on-401
  in `api/client.ts`)
- Conversation sidebar: create, rename (double-click), pin, archive,
  delete, search, archived/recent toggle
- Chat: real SSE streaming (hand-parsed, since native `EventSource`
  doesn't support POST bodies), stop generation, regenerate, edit message
- Settings panel: custom instructions, memory on/off, view/add/delete/
  clear saved memories
- Slash-command hint in the composer (`/calc`, `/search`, `/time`,
  `/convert` — these are backend features from Milestone 6; the frontend
  doesn't do anything special with them beyond the placeholder text, the
  backend handles the rest)

## What's NOT built yet (future frontend milestones, same pattern as the backend)

- File upload UI (backend supports it — `POST /files` + `file_ids` on a
  chat message — no UI for it yet)
- Voice UI (backend: transcribe/synthesize/converse)
- Image generation UI (backend: `/images/*`)
- Billing/subscription UI (backend: `/billing/*`)
- Admin panel UI (backend: `/admin/*`)
- Markdown rendering / syntax highlighting in messages (currently plain
  `white-space: pre-wrap` text — correct and readable, not styled)
- Email verification / password reset flows (backend supports both; no
  frontend screens for them yet)

## Design system

The name "Aegis" (a shield) is the design's actual starting point, not
decoration bolted on after — the brass/bronze accent is shield-metal, and
messages render as **ledger entries** (a role label + hairline divider,
not chat bubbles) rather than a generic messenger look.

| Token | Value | Use |
|---|---|---|
| `ink-950` | `#12141A` | page background |
| `ink-900` / `ink-800` / `ink-700` | — | panels, hover, active states |
| `line` | `#2E3340` | borders/dividers |
| `bone` | `#EDEAE0` | primary text |
| `slate` / `slate-dim` | `#8E92A3` / `#5F6373` | secondary text |
| `brass` / `brass-bright` / `brass-dim` | `#B4894F` / `#D1A768` / `#7A6440` | primary accent, active states |
| `rust` / `rust-bright` | `#B5544A` / `#CC6A5F` | destructive/error (muted, not alarm-red) |

Type: **Fraunces** (serif, wordmark + headings only — used sparingly on
purpose), **Inter** (all UI body text), **IBM Plex Mono** (role labels,
timestamps, metadata — reinforces the "ledger" feel).

All tokens live in `tailwind.config.js`. To restyle, start there rather
than hunting through component files.

### A real bug caught and fixed while building this

`IconButton` originally accepted a raw `className` override for color/size
(e.g. `className="h-9 w-9 text-brass"` layered on top of its own base
`h-7 w-7 text-slate`). Two Tailwind utility classes targeting the *same*
CSS property don't reliably resolve by their order in the class string —
it depends on Tailwind's generated stylesheet order, not source order —
so the intended override could silently lose. Fixed by giving `IconButton`
explicit `tone`/`size` props (each a complete, mutually-exclusive class
string via a lookup table) instead of concatenating conflicting utility
classes. `className` remains available only for genuinely non-conflicting
additions.

## Verification note

This environment has no network access to run `npm install` for real
(`npm install` fails with a 403 from the registry, same restriction as
`pip install` on the backend). Everything here was verified by:
- A custom Node-based static checker confirming every relative import
  resolves to a real file, and every named/default import matches a real
  export in its target file (both across all 29 source files, clean)
- Manual cross-checking every Zustand store property accessed in
  components against the actual store interface (no typos found)
- A Tailwind custom-token audit (every `bg-`/`text-`/`border-`/`font-`/
  `tracking-` class using a custom token checked against
  `tailwind.config.js` — all valid)
- The IconButton bug above, caught by actually reasoning through how
  Tailwind resolves conflicting classes, not by running a linter

None of this is a substitute for `npm install && npm run dev` yourself
and clicking through it — please do that and tell me what breaks.
