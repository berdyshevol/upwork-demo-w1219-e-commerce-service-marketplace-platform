# ServiceMatch — instant quote & booking demo

## Live demo

https://upwork-demo-w1219-e-commerce-servic.vercel.app


A single deployable slice of a home-services marketplace: pick a service,
answer a question set that is defined entirely in JSON, choose an area and a
time window, compare live server-computed quotes from every eligible provider,
pay through a simulated checkout, and find the booking again after a reload —
in English or Arabic, with the whole interface mirrored in RTL.

## What it demonstrates

- **Config-driven question sets that drive pricing.** `data/services.json`
  holds the questions (`select`, `stepper`, `toggle`), their options and the
  price effect of each one. `components/QuestionForm.tsx` switches on
  `question.type` and nothing else — there is no per-service code anywhere, so
  adding a fifth service is a JSON edit.
- **Multi-provider quote comparison.** `lib/pricing.ts` is a pure module:
  base price → answer deltas → answer multipliers → the provider's rate
  multiplier → the zone surcharge. Every line is rounded as it is added, so the
  breakdown a visitor expands always sums exactly to the total shown.
- **Eligibility and availability.** A provider appears only if it covers the
  chosen zone and is free in the chosen window; the screen says how many were
  hidden and why, and an all-unavailable combination gets an explanatory empty
  state rather than an error.
- **EN/AR with real RTL.** Every rule uses logical properties (`ms-`, `me-`,
  `ps-`, `pe-`, `text-start`), so spacing mirrors on its own; directional
  glyphs flip through a single `.flip-rtl` rule. The choice is a cookie, so it
  survives a reload and applies on the server's first render.
- **AI scope of work, with a deterministic fallback.** The confirmation page
  always renders a summary generated from the answers; the AI rewrite replaces
  it only once it lands.

## State: nothing lives in server memory

The demo is serverless, and two requests are two processes. So:

- the **in-progress selection** (service, answers, zone, slot, provider) lives
  in the **URL query string** — a quote link is shareable and refresh-safe;
- **confirmed bookings** and the **language choice** live in **cookies**
  (`sm_bookings`, `sm_lang`), written only from a server action or route
  handler;
- **seed data** (services, zones, providers) is read-only JSON in the repo.

There is no database, and clearing cookies resets the demo.

## AI: bring your own key

Open **Settings** and pick Anthropic, OpenAI or Google, paste a key and choose
a model. The blob is saved in `localStorage` under `byok` and the call goes
from your browser straight to the provider through the Vercel AI SDK — it never
reaches this app's server, and the app itself holds no credential.

With no key saved, the scope-of-work rewrite falls back to the author's shared
endpoint, which queues and can take minutes. Every other screen works fully
without a key.

## Run locally

```bash
pnpm install
pnpm dev                 # http://localhost:3000
```

Tests (Playwright, one block per acceptance criterion):

```bash
pnpm exec playwright install --with-deps chromium
pnpm test                # or: PORT=3101 pnpm test if 3000 is taken
```

The suite runs with `DEMO_LLM_URL` unset and stubs the LLM through a `mock`
provider, so it never needs — or spends — a real API key.

## Layout

```
app/                 routes: catalogue, question set, when, quotes, checkout,
                     booking confirmation, my bookings, settings
components/          client islands: question form, slot picker, quote list,
                     checkout form, scope summary, settings form
data/*.json          seeded services + questions, zones, providers
lib/pricing.ts       the pure pricing engine
lib/state.ts         URL query-string state
lib/store.ts         cookie-backed bookings and language
tests/               Playwright acceptance tests
```

Styling is Tailwind v4, configured CSS-first in `app/globals.css` (v4 needs no
`tailwind.config.ts`).

## Not in this slice

Provider and admin surfaces, real payments, authentication, a database, maps,
chat, notifications, and the native apps — see the PRD's out-of-scope list.
