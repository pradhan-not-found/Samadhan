<p align="center">
  <img src="src/app/icon.svg" alt="Samadhan logo" width="88" />
</p>

<h1 align="center">Samadhan</h1>

<p align="center">
  <strong>A Gemini-powered bridge from messy, real-world civic and emergency reports to verified, routed, trackable action.</strong>
</p>

<p align="center">
  Next.js 16 · React 19 · TypeScript (strict) · Google Gemini · Supabase · Vitest
</p>

<p align="center">
  <a href="https://samadhan-in.vercel.app"><strong>Live: samadhan-in.vercel.app</strong></a>
  ·
  <a href="https://github.com/pradhan-not-found/Samadhan/actions/workflows/ci.yml"><img src="https://github.com/pradhan-not-found/Samadhan/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
</p>

<p align="center">
  <img src="docs/images/landing-hero.webp" alt="Samadhan landing page" width="900" />
</p>

---

## The problem

When something goes wrong in an Indian city (a live wire on a flooded street, a pothole that has already
thrown two riders, chest pain at a bus stop), the person who sees it has the most information and the
least structure: a shaky photo, a voice note in Hinglish, a half-remembered landmark. The system that has to
act on it needs the opposite: a category, a severity, a responsible department, a location, and a clear
next step. Reports get lost in the gap between the two.

**Samadhan** (Hindi: _resolution_) closes that gap.

## Vertical and approach

**Vertical:** civic grievances and public safety. One flow serves infrastructure complaints (roads, water,
sanitation, streetlights) and also recognises emergencies (medical, fire, electrical, gas, flooding,
women and child safety) inside those reports.

**Approach:** Gemini does the understanding, and deterministic code does the deciding.

- **Gemini reads the input.** Free text, speech transcripts and photos are turned into a strictly typed,
  schema-validated extraction: category, facts, location clues, language and translation.
- **Safety rules make the calls.** Pure, unit-tested domain rules decide severity, department routing, and
  which actions are safe to suggest. A model can never invent a helpline number or downgrade an emergency.
- **A person approves.** A department officer reviews every triage and can approve it or override it.
  Overrides are recorded.
- **It fails safe.** If Gemini is unavailable, an offline rules engine produces the plan, so life-safety
  guidance never depends on an API being up.

## How it works

```mermaid
flowchart LR
  A[Citizen: text, voice, photo, GPS] --> B[Validate and normalise<br/>size limits, file signatures,<br/>prompt-injection markers]
  B --> C[Emergency pre-screen<br/>deterministic red flags]
  B --> D[Gemini structured extraction<br/>JSON schema, time-bounded]
  D -. failure .-> E[Offline rules engine]
  C --> F[Risk assessment]
  D --> F
  E --> F
  F --> G[Department routing<br/>and helplines]
  G --> H[Action policy<br/>blocks unsafe advice]
  H --> I[Ticket and evidence ledger]
  I --> J[Officer review: approve or override]
  J --> K[Route, resolve, citizen tracks status]
```

1. **Report.** A signed-in citizen describes the issue by typing, dictating (Web Speech API, `en-IN`) or
   attaching a photo, which is resized and stripped of EXIF in the browser. They can add their GPS location.
2. **Triage.** The server runs the pipeline above and stores a ticket with the full plan: severity and its
   rationale, the responsible department, emergency contacts (112, 108, 101 …), recommended actions, any
   missing information, and an evidence ledger that separates what was _reported_ from what was _verified_.
3. **Review.** Department admins see the incoming queue and approve or override the AI's category and
   severity. Routing is recomputed from the officer's decision.
4. **Vision check.** Admins can run Gemini vision over photo evidence (pothole, waterlogging, faded
   markings) and record a _verified_ or _false positive_ verdict.
5. **Route and resolve.** Tickets move through `PENDING_TRIAGE → TRIAGE_APPROVED → ROUTED → RESOLVED`.
   Citizens track progress, earn impact points, and appear on a ward leaderboard.

### Bring your own Gemini key, with metered usage

Each user adds their own Gemini API key under **Dashboard → My Profile**, so every citizen runs on their own
quota and nobody depends on a shared platform key:

- **Verified before it's stored.** The key is checked against Google with a read-only `models.list` call.
- **Encrypted at rest.** It is stored with AES-256-GCM, using a key derived (HKDF-SHA256) from the
  server-only `KEY_ENCRYPTION_SECRET`. The user ID is bound in as authenticated data, so a ciphertext copied
  onto another user's row will not decrypt.
- **Write-only.** It can never be read back; only the last four characters are shown.
- **Used only for its owner.** That user's triage and vision requests run on their key. A user without a key
  gets the offline rules engine (or an optional platform key, if the operator sets one), so reporting never
  stops working.

Every Gemini call is metered on the server: operation, model, whose key, input and output tokens, latency and
outcome. The profile page shows each user a compact Gemini summary (requests, tokens, success rate) and their
recent calls.

## Features

<p align="center">
  <img src="docs/images/citizen-dashboard.webp" alt="Citizen dashboard: impact score, resolved issues, city rank and recent activity" width="900" />
</p>

<table>
  <tr>
    <td><img src="docs/images/my-reports.webp" alt="My Reports: every ticket with its category and status" /></td>
    <td><img src="docs/images/leaderboard.webp" alt="City leaderboard ranking citizens by impact score" /></td>
  </tr>
  <tr>
    <td align="center"><sub>My Reports: every ticket and its status</sub></td>
    <td align="center"><sub>City leaderboard</sub></td>
  </tr>
</table>

| Citizen                                     | Department admin                      |
| ------------------------------------------- | ------------------------------------- |
| Multimodal report (text, voice, photo, GPS) | Platform analytics from live data     |
| Instant triage plan with emergency banner   | Incoming issues queue                 |
| My reports, ticket tracking, timeline       | Approve or override AI categorisation |
| Impact score and ward leaderboard           | Auto-routing and resolution           |
| Profile, plus own Gemini key and usage      | Gemini vision with human verdicts     |

## Architecture

Clean architecture with dependencies pointing inward. The rules are enforced by `dependency-cruiser`.

```
src/
├── domain/          Pure business rules: models, risk, routing, action policy, helplines (no I/O)
├── application/     Use cases and ports (interfaces): triage pipeline, reports, accounts, AI usage
├── infrastructure/  Adapters: Gemini, Supabase, in-memory, security, HTTP wrapper, composition root
├── shared/          Zod schemas, configuration, errors, logging
├── ui/              React components: landing, auth, dashboard, brand
└── app/             Next.js App Router pages and API routes
```

- **One HTTP wrapper for all API routes** (`apiHandler`): request ID, origin check, rate limit, session
  lookup, role authorisation, `Cache-Control: no-store`, and uniform error bodies that never leak internals.
- **Composition root** (`service-factory.ts`): the only place that knows which adapter implements which port.
  It selects Supabase in production and in-memory adapters in tests.
- **Styling:** global design tokens in `src/styles/`, and a co-located CSS Module next to each component
  (`ReportForm.tsx` + `ReportForm.module.css`). Inline styles are used only to pass runtime values, such as a
  progress percentage, into CSS custom properties.

## Security

- **Authentication:** email and password through **Supabase Auth**, so passwords are hashed and verified by
  Supabase and never stored in Samadhan's own tables. The server then issues its own **HMAC-signed, HttpOnly,
  SameSite** session cookie; Supabase tokens never reach the browser.
- **Authorisation:** roles are read from the server-side profile on every request. Department Admin is
  granted only to emails in the server's `ADMIN_EMAILS` allowlist, so it can't be self-assigned at signup.
- **Database:** row-level security is enabled on every table with **no** policies for `anon` or
  `authenticated`. Only the server, using the service-role key, can read or write. The publishable key in a
  browser can do nothing.
- **Input:** strict Zod schemas (unknown fields rejected), bounded body reads, magic-byte file signature
  checks, a 4 MB attachment cap, prompt-injection fencing around untrusted text, and PII redaction in
  public views.
- **Abuse protection:** per-client token-bucket rate limiting and same-origin checks on all writes.
- **Content Security Policy:** `src/proxy.ts` gives every page request a fresh nonce. Scripts run only with
  that nonce (`'strict-dynamic'`, no `'unsafe-inline'`), and every other source is this origin only, so the site
  makes no third-party requests at all. API responses get `default-src 'none'`.
- **Headers:** HSTS, `X-Frame-Options: DENY`, `nosniff`, `Cross-Origin-Opener-Policy`, `Referrer-Policy` and
  `Permissions-Policy`.
- **Secrets:** server-only environment variables. `scripts/check-secrets.mjs` blocks credentials from being
  committed.

## Accessibility

- **Structure:** skip link, semantic landmarks and heading order, and labelled form controls.
- **Status messages:** live regions for status and errors, and `role="radiogroup"` / `aria-pressed` for
  toggles.
- **Keyboard and focus:** visible focus rings on the whole field, and full keyboard operation of the
  dashboard and mobile navigation.
- **Motion and layout:** `prefers-reduced-motion` is respected, and responsive layouts go down to 320 px.
- **Colour contrast:** text meets WCAG AA (4.5:1). Status and severity colours have a darker text shade, and
  the bright accent is kept for dots, borders and tints.
- **Checked automatically:** CI runs axe-core in a real browser over every public page and every citizen and
  officer dashboard tab, and fails on any serious or critical WCAG 2.2 AA violation.

## Performance

- **Lean server rendering:** server components and route-level code splitting. The dashboard is rendered on
  the server behind a session guard, so there is no flash of unauthenticated content.
- **Smaller uploads:** images are downscaled to 1280 px JPEG in the browser before upload.
- **Bounded calls:** Gemini calls are time-bounded with abort signals. External verification uses a short
  timeout and degrades gracefully.
- **No image requests for branding:** the logo, report illustrations and avatars are inline SVG and CSS.

## Getting started

**Requirements:** Node.js 24 and a Supabase project.

```bash
npm install
cp .env.example .env.local      # then fill in the values (see below)
npm run dev                     # http://localhost:3000
```

**Supabase setup**

1. In the SQL Editor, run the files in `supabase/migrations/` in order.
2. Under Authentication → Sign In / Providers, make sure **Email** is enabled.
3. Copy the project URL, the publishable key and the secret key into `.env.local`.

**Try it without Supabase:** leave the Supabase variables empty and start with `LOCAL_ACCOUNTS=true`. Sign-up
and sign-in then use process-local accounts (salted scrypt hashes) and reports are kept in memory, so the whole
app runs with no external services. Everything resets on restart, and the option has no effect when Supabase is
configured.

```bash
LOCAL_ACCOUNTS=true ADMIN_EMAILS=officer@example.com npm run dev
```

**Environment variables** (all server-side; see `.env.example`)

| Variable                                                         | Required          | Purpose                                               |
| ---------------------------------------------------------------- | ----------------- | ----------------------------------------------------- |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | yes               | Database and accounts                                 |
| `SESSION_SECRET`                                                 | yes               | Signs session cookies (32+ characters)                |
| `KEY_ENCRYPTION_SECRET`                                          | for personal keys | Encrypts users' Gemini keys (32+ characters)          |
| `ADMIN_EMAILS`                                                   | for admins        | Comma-separated emails allowed to be Department Admin |
| `GEMINI_API_KEY`                                                 | optional          | Fallback key for users who have not added their own   |
| `LOCAL_ACCOUNTS`                                                 | optional          | `true`: in-memory accounts when Supabase is not set   |

## Quality gates

```bash
npm run lint            # ESLint, strict type-checked rules, complexity limits
npm run typecheck       # TypeScript strict, exactOptionalPropertyTypes, noUncheckedIndexedAccess
npm run check:architecture
npm test                # Vitest unit, integration and accessibility tests
npm run test:coverage   # the same, with the coverage report and floors
npm run verify          # all of the above, plus the secret scan and a production build
npm run test:e2e        # Playwright: full citizen-to-officer journey and an axe WCAG 2.2 AA audit (after a build)
```

240 Vitest tests and 12 Playwright end-to-end tests run on every push through GitHub Actions
(`.github/workflows/ci.yml`), with about 96% line coverage of the domain, application, infrastructure (including
the Supabase adapters) and shared layers. CI fails if coverage drops below 93%. They cover:

- **Safety rules:** emergency red flags in English and Hindi, severity that can only be raised and never
  lowered, unsafe-advice blocking, mandatory "call 112" steps, routing for every category, and prompt-injection
  detection.
- **Report lifecycle:** triage, the offline fallback when Gemini fails, officer review with override tracking,
  routing, resolution, impact points, out-of-order transitions, role checks, per-citizen visibility and
  redaction in the public tracking view.
- **API end to end:** real route handlers with signed session cookies, from submission through officer review,
  routing, photo verification and resolution, plus 401/403/409 checks, mass-assignment rejection and body limits
  (415, 413, malformed JSON).
- **Adapters:** Gemini extraction and vision against a fake client, key verification without the key in the URL,
  Supabase row mapping, live-weather corroboration, file magic bytes, rate limiting and log redaction.
- **Accessibility:** axe-core finds no violations in the sign-in, sign-up and Gemini panels, and keyboard and
  screen-reader behaviour is checked with Testing Library.
- **Key encryption:** round-trip, tamper detection, and cross-user and wrong-secret rejection.
- **Accounts:** role allowlisting and admin self-promotion prevention.
- **Validation:** schema rules, including the password policy and mass-assignment rejection.
- **Usage metering:** token accounting and failure recording.
- **Key selection:** each request uses the caller's own key, the platform key, or the offline engine.
- **API handlers:** origin checks, authentication gates and error formats.
- **UI behaviour:** sign-in, sign-up, contact, report submission, tracking, profile and Gemini-key forms, and
  the landing preview, driven through Testing Library with a faked API.
- **Supabase adapters:** row mapping, error handling and key encryption against a recording fake client.
- **End to end (Playwright):** a citizen signs in and files a report, an officer approves, routes and resolves
  it, and the citizen sees the result. This runs on the production build with no external services.

## How this maps to the evaluation criteria

| Criterion               | Where to look                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Problem alignment       | One flow for civic grievances and the emergencies hidden inside them; see _The problem_ and _How it works_          |
| Smart, contextual logic | Gemini extraction fused with deterministic rules in `src/domain/policies/`; severity is never silently lowered      |
| Code quality            | Layering enforced by `dependency-cruiser`; strict TypeScript; lint caps on complexity and size; CSS Modules         |
| Security                | Supabase Auth, signed HttpOnly sessions, RLS with no client access, encrypted per-user keys, nonce CSP, rate limits |
| Efficiency              | Server components, browser-side image downscaling, time-bounded AI calls, offline fallback without network calls    |
| Testing                 | 240 Vitest tests (~96% line coverage, 93% floor) and 12 Playwright end-to-end tests, all run in CI                  |
| Accessibility           | WCAG 2.2 AA audited by axe in CI on every page; AA contrast, landmarks, live regions, full keyboard use             |
| Real-world usability    | Text, voice and photo input in any language; live ticket tracking; officer review queue; deployed on Vercel         |

## Assumptions

- **Not an emergency service.** Samadhan supports, and never replaces, emergency services. Every emergency
  plan surfaces **112** and the relevant national helpline first.
- **Illustrative routing.** Department routing uses national-level departments and helplines. A deployment
  for a specific city would plug in that city's directory.
- **Accuracy limits.** AI output is assistive. Severity can be raised by deterministic red flags but is never
  silently lowered, and every ticket passes human review before routing.
- **Single-instance limits.** The in-memory rate limiter is per instance. A multi-instance deployment should
  back it with a shared store.
- **Saved Gemini keys.** If `KEY_ENCRYPTION_SECRET` is rotated, previously saved personal keys become
  unreadable and users simply re-enter them.

## License

MIT
