# Deployment

The intended production shape is three managed services: Vercel for the static
frontend, Render for the FastAPI process, and Supabase for Postgres.

**Status: not deployed.** On 11 December 2026 the hosting accounts were not
available, so the decision was to keep the verified local demo and leave the
committed configs and this runbook ready. Nothing below is presented as done.
The steps are the checklist to follow when the accounts exist.

## 1. Database (Supabase)

1. Create a project and wait for the database to be ready.
2. Open **Connect** and copy a Postgres connection string.
3. Prefer the **session pooler** string (port `5432`) over the direct connection.
   Render's free instances do not reliably have IPv6 connectivity, and the
   session pooler supports the prepared statements psycopg uses. The transaction
   pooler (port `6543`) is faster but needs prepared statements disabled; it is
   not used here.
4. Keep `?sslmode=require` in the URL.
5. Treat the password as a secret. It goes into Render's environment, never into
   the repository.

PLURAL accepts a plain `postgresql://` URL: `backend/app/db.py` rewrites it to
`postgresql+psycopg://` for the installed psycopg 3 driver. Tables and seed data
are created at API startup with `Base.metadata.create_all()` and the idempotent
seed function. There are no migration files, which is a deliberate MVP trade-off.

## 2. Backend (Render)

Create a **Web Service** from the repository, or apply `render.yaml` as a
Blueprint. If configuring by hand:

| Setting | Value |
| --- | --- |
| Root directory | `backend` |
| Runtime | Python 3.12 |
| Build command | `pip install -r requirements.txt` |
| Start command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Health check path | `/api/health` |
| Plan | Free (for the demo) |

Environment variables:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Supabase session-pooler URL with `?sslmode=require` |
| `ALLOWED_ORIGINS` | The exact Vercel production origin, for example `https://plural.vercel.app` |

Do not set `ALLOWED_ORIGINS` to `*`; the app has no credentialed requests, but an
explicit origin keeps the contract honest. If a custom domain is added, append it
comma-separated.

After the first deploy, check:

```text
GET https://<service>.onrender.com/api/health
→ {"status":"ok","version":"0.1.0","database":"ok"}
```

Free instances sleep after inactivity. The first request after sleep can take
tens of seconds; that is a hosting behaviour, not an application error.

## 3. Frontend (Vercel)

Import the repository and configure:

| Setting | Value |
| --- | --- |
| Root directory | `frontend` |
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |

Environment variable, set for Production (and Preview if desired):

```text
VITE_API_BASE_URL=https://<service>.onrender.com/api
```

`frontend/vercel.json` rewrites every non-asset path to `index.html`, so direct
navigation to `/home`, `/assessment`, `/next-step`, and `/progress` works. Without
that rewrite, a refresh on a client route would 404.

The frontend API client appends endpoint paths such as `/learners` to `VITE_API_BASE_URL`, so the value must include the backend `/api` prefix. Vite embeds `VITE_API_BASE_URL` at build time. Changing it requires a redeploy,
not just an environment-variable edit.

## 4. Close the CORS loop

The backend reads `ALLOWED_ORIGINS` at process start. After Vercel assigns the
production URL:

1. Set `ALLOWED_ORIGINS` in Render to that exact origin.
2. Redeploy or restart the backend.
3. Load the deployed frontend and confirm requests succeed without a CORS error
   in the browser console.

## 5. Verification on the deployed URL

- [ ] `/api/health` returns `ok` with `"database":"ok"`.
- [ ] `/api/concepts` returns 5 concepts.
- [ ] The landing page loads over HTTPS with no mixed-content warnings.
- [ ] Onboarding creates a learner and the ID persists in `localStorage`.
- [ ] A lesson opens; all three formats switch; the diagram description is present.
- [ ] The assessment loads 10 questions with no answer key in the response.
- [ ] Submitting marks answers and shows mastery estimates.
- [ ] The next step names a weak concept, a rule, and a reason.
- [ ] Completing the activity unlocks the follow-up; answering updates mastery.
- [ ] `/progress` shows the timeline and the support activity.
- [ ] A hard refresh on `/progress` returns the app, not a 404.
- [ ] Browser console has no errors.
- [ ] Lighthouse accessibility is re-run against the deployed origin.

## Fallback: one Render service

If three services become a time or reliability risk, serve the built frontend
from the backend origin:

1. Build the frontend with `VITE_API_BASE_URL` set to the Render origin.
2. Copy `frontend/dist` into the deployed backend image or build step.
3. Mount the static files and add an SPA fallback route that returns
   `index.html` for non-`/api` paths.
4. Set `ALLOWED_ORIGINS` to the same Render origin.

This fallback is **not implemented or tested yet**. It is documented so the
decision is explicit rather than improvised during the demo. It also needs
Postgres: Render's free filesystem is ephemeral, so SQLite would lose every
learner on restart.

## What is intentionally missing

- No Docker image, no infrastructure-as-code beyond `render.yaml`, no custom
  domain, no CDN tuning, no autoscaling, no backups or migration strategy.
- No authentication. The deployment is a demonstration with pseudonymous,
  non-sensitive data. A public URL with bearer-style learner IDs is a known
  limitation, not a production security posture.
- No analytics or error-reporting SaaS. Check the Render logs during the demo.
