# Crystal People — technical overview

**Purpose.** Monthly performance check-ins for one manager and 20 employees. Managers rate Output Quality, Attendance, and Teamwork from 1–5 and add written feedback. Employees see a reverse-chronological timeline of their own scores and comments.

**Architecture.** React 19 + TypeScript + Vite renders a responsive single-page application. A data adapter selects either an explicitly labeled browser-local demo or a configured Supabase backend. Supabase email/password authentication supplies the user identity; Postgres row-level security supplies authorization. No backend secrets enter the frontend bundle.

**Data model.** profiles stores the auth user ID, display name, department, and role. reviews stores employee ID, manager ID, month, three bounded integer scores, comment, and creation/update timestamps. UNIQUE(employee_id, month) enforces one review per month. Upsert updates that row. A trigger stamps update time and rejects future months. Employees read their own records; managers read the team and write reviews. No client role-edit policies exist.

**AI flow.** A manager explicitly requests feedback coaching. A Supabase Edge Function validates their bearer token and manager role, validates input, then sends only draft feedback and scores to the Gemini generateContent API. A configurable free-tier model returns an actionable rewrite. The manager must accept/edit and save it separately. The prompt prohibits invented evidence, score changes, and employment recommendations. A 25-second timeout, response validation, and error UI preserve the original draft when AI is unavailable.

**Setup and deployment.** Apply the SQL migration, configure the two public Vite variables, and run the local provisioning script with a service-role key and chosen password. Set GEMINI_API_KEY and GEMINI_MODEL as Edge Function secrets; deploy the function. Build with npm run build and host dist/ on a static host. The README includes commands and sample account addresses.

**Validation and limitations.** TypeScript and the production build are checked. Playwright covers both demo roles, save/reload, same-month replacement, pending reviews, filters, and mobile width. Live Supabase/RLS and Gemini verification require owner credentials. Deployment URLs remain pending. Production follow-ups include scoped teams, invitations, audit trails, concurrent-edit detection, request throttling, and AI quality/privacy evaluation.
