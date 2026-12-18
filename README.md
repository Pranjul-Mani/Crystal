# Crystal People

A React + TypeScript prototype for monthly team check-ins. Includes a manager workspace for 20 employees, three 1–5 scores, written feedback, employee timelines, Supabase persistence, and an optional Gemini feedback coach.

## Run locally

```sh
npm install
npm run dev
```

Open http://127.0.0.1:5173. Without environment variables, the clearly labeled local demo uses sample people and localStorage. Choose either role at login. AI does not fabricate a response in demo mode: its configuration requirement is explained when invoked. Browser-local demo role selection is not authentication.

### Demo credentials

Use these accounts on the connected Supabase deployment:

```text
Manager:  manager@crystal.example
Employee: employee1@crystal.example
Password: WAtZrlJZASV31Bh9jrrCvOCe
```

The same password works for seeded employee accounts `employee1@crystal.example` through `employee20@crystal.example`. These are evaluation accounts containing sample assignment data.

## Connect Supabase

1. Create a Supabase project. Run `supabase/migrations/001_initial.sql` in its SQL editor.
2. Copy `.env.example` to `.env`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the project URL and publishable/anon key.
3. To provision sample accounts, set `SUPABASE_SERVICE_ROLE_KEY` and a strong `DEMO_PASSWORD` (12+ characters) in local `.env`, then run `npm run seed`. The service-role secret is used by this local script only. Never give it a VITE_ prefix or put it in frontend hosting settings.
4. Sign in as `manager@crystal.example` or `employee1@crystal.example` through `employee20@crystal.example`, using the password you configured. Re-running provisioning preserves existing account passwords and reviews.
5. Restart Vite after environment changes. Connected mode uses real Supabase email/password authentication; role permissions are enforced through database RLS. It never silently falls back to local data on a network failure.

## Enable AI

1. Obtain a Gemini API key on a free-tier project in Google AI Studio.
2. In Supabase Edge Function Secrets, set `GEMINI_API_KEY` and `GEMINI_MODEL` to a free-tier text model available to your project (for example `gemini-3.5-flash-lite`; verify current availability in your account).
3. Deploy the function:

```sh
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase functions deploy feedback-coach
```

The function disables gateway legacy JWT verification in config and explicitly validates the bearer token with `auth.getUser()`, then checks the manager profile. The API secret stays server-side. Only the three scores and draft comment go to Gemini. The manager chooses whether to use the suggested draft and must separately save it. Scores never change automatically. Timeout, quota, configuration, and provider failures preserve the draft.

The free tier has limited quotas and may use submitted data to improve provider products; use fictional data for the hiring demo. See [Gemini pricing](https://aistudio.google.com/docs/pricing), [Supabase secrets](https://supabase.com/docs/guides/functions/secrets), and [Supabase upsert](https://supabase.com/docs/reference/javascript/upsert).

## Verify

```sh
npm run build
npx playwright install chromium
npm test
```

Browser tests cover editing and persistence, uniqueness per employee/month, employee visibility in the demo UI, pending-review creation, search/filtering, AI-unconfigured feedback, and mobile width. They do not establish live RLS or Gemini correctness. Validate live access after connecting: an employee SELECT must return only their own reviews; employee INSERT/UPDATE must fail; an unauthenticated request must return no rows; manager save and AI request must succeed.

## Host and submit

Run `npm run build`. Deploy `dist/` to Netlify, Vercel, or another static host. Build command: `npm run build`; output: `dist`; configure only the two VITE_ public variables. The same source can be hosted on GitHub Pages because Vite uses relative asset paths. Supabase and the Edge Function are deployed separately.

Deliverables: hosted URL, GitHub repository URL, `docs/technical-document.pdf`, and `docs/ai-note.md`. No external submission is sent by this project. Live URLs are pending selection of the destination and connection credentials.

## Design and limitations

- One review per employee/month is enforced with a unique database constraint; upsert edits that same row.
- Timestamps are set by a database trigger. Future reviews and invalid scores are rejected.
- Employees can read only their own profile/reviews. Managers can view the team and create/update reviews; clients cannot modify roles.
- Demo samples remain on this browser. Clearing browser site data resets them.
- Current prototype treats all employees as one team. Production work: scoped manager teams, invitations, audit history, conflict detection, AI rate limiting and evaluation, privacy review, and monitoring.
- Login is required after a page reload; Supabase credentials are validated again on sign-in.
