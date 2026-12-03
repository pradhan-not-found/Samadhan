# Deploying Samadhan on Vercel

Production: **https://samadhan-in.vercel.app**

`vercel.json` pins the framework to **Next.js**. This matters because the project began as a Vite app:
a project created back then keeps the Vite preset (output folder `dist/`) and serves `404 NOT_FOUND`
for every page. If you still see that 404, open Project → **Settings → Build and Deployment** and check:

- **Framework Preset:** Next.js
- **Output Directory:** no override
- **Root Directory:** empty (the repository root)
- **Node.js Version:** 24.x (matches `engines` in `package.json`)

Then redeploy.

## 1. Supabase (one time)

1. **Create the tables.** In Supabase → **SQL Editor**, run both migrations in order:
   - `supabase/migrations/20261203000000_samadhan_schema.sql`
   - `supabase/migrations/20261203120000_byok_and_ai_usage.sql`
   - `supabase/migrations/20261203190000_service_role_grants.sql` (needed when sign-up fails
     right after the account is created: the server role has no table access)
2. **Enable email sign-in.** Under Authentication → **Sign In / Providers** → **Email**, make sure it is enabled.
   Accounts are created on the server and are active immediately, so email confirmation is not needed.
3. **Set the site URL.** Under Authentication → **URL Configuration**, set **Site URL** to
   `https://samadhan-in.vercel.app`.

## 2. Environment variables

In Vercel → Project → **Settings → Environment Variables**, add the variables below for **Production**,
and also for **Preview** if you use preview deployments.

| Name                        | Value                                                  | Notes                                                            |
| --------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------- |
| `SUPABASE_URL`              | `https://<project-ref>.supabase.co`                    | Supabase → Project Settings → API                                |
| `SUPABASE_ANON_KEY`         | `sb_publishable_…`                                     | Publishable key                                                  |
| `SUPABASE_SERVICE_ROLE_KEY` | `sb_secret_…`                                          | **Secret.** Mark it _Sensitive_ in Vercel.                       |
| `SESSION_SECRET`            | 48+ random characters                                  | **Secret.** Signs session cookies.                               |
| `KEY_ENCRYPTION_SECRET`     | 48+ random characters, different from `SESSION_SECRET` | **Secret.** Encrypts users' Gemini keys. Do not change it later. |
| `ADMIN_EMAILS`              | `you@example.com,officer@city.gov.in`                  | Emails allowed to be Department Admin                            |
| `GEMINI_API_KEY`            | `AIza…`                                                | Optional platform key. **Secret.**                               |
| `GEMINI_MODEL`              | `gemini-flash-latest`                                  | Optional                                                         |
| `NEXT_PUBLIC_SITE_URL`      | `https://samadhan-in.vercel.app`                       | SEO metadata, sitemap, robots                                    |

Generate each secret locally. Use a different value for each one:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Do not reuse the secrets from your `.env.local`. Use new values for production.

After adding or changing variables, redeploy: Deployments → ⋯ → **Redeploy**.
Environment variables are read only at build and start time.

## 3. Verify the deployment

| Check                                            | Expected                                                                                |
| ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `GET https://samadhan-in.vercel.app/api/health`  | `"status":"ok"`, `"storage":"supabase"`, `"engine":"gemini"` when a platform key is set |
| `/signup`                                        | Create a citizen account; you land on `/dashboard`                                      |
| `/signup` with an email listed in `ADMIN_EMAILS` | **Department Admin** is allowed                                                         |
| Dashboard → **Gemini & Usage**                   | Saving a key verifies it with Google; usage appears after the first report              |

## Notes

- **Request size:** Vercel functions accept request bodies up to about 4.5 MB. Photos are downscaled in the
  browser (longest edge 1280 px, JPEG), which keeps reports well under that limit.
- **Rate limiting:** limits are kept in memory per function instance. That is sufficient for a hackathon
  deployment; use a shared store such as Upstash Redis for high traffic.
- **Function duration:** report submission and image analysis declare `maxDuration = 60` seconds, which is
  within Vercel's limits.
