# Security policy

## Reporting a vulnerability

Please report security issues privately through GitHub's
[private vulnerability reporting](https://github.com/pradhan-not-found/Samadhan/security/advisories/new)
rather than in a public issue. Include the affected URL or file, steps to reproduce, and the impact you
observed. We aim to acknowledge reports within 3 days and to ship a fix or mitigation within 14 days.

Only the `main` branch and the deployment at https://samadhan-in.vercel.app are supported.

## Safe testing

- Use accounts you create yourself; do not access, change or delete other people's reports or profiles.
- Do not run denial-of-service, spam or social-engineering tests, and do not submit real emergencies.
- Samadhan is not an emergency service: in an emergency in India, call **112**.

## How the app is protected

A summary is in the README's _Security_ section. In short:

- **Accounts:** Supabase Auth holds password hashes; the app issues its own HMAC-signed, HttpOnly,
  SameSite session cookie, and roles come only from the server (admin via an allowlist).
- **Data:** row-level security on every table with no `anon` or `authenticated` policies; all access goes
  through the server with the service role, after authorisation.
- **Input:** strict Zod schemas that reject unknown fields, bounded request bodies, and file-signature
  checks on uploads.
- **Browser:** per-request nonce Content Security Policy without `unsafe-inline` scripts, HSTS,
  `X-Frame-Options: DENY`, `nosniff`, COOP and a restrictive `Permissions-Policy`.
- **Secrets and AI keys:** server-only environment variables; users' own Gemini keys are encrypted at rest
  (AES-256-GCM) and never sent back to the browser. A secret scanner runs in CI.
- **Supply chain:** `npm audit` runs in CI on every push, and the lockfile is committed.
