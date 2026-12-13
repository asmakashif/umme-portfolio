# Umme Asma Sultana — Angular Portfolio

A responsive Angular portfolio styled to follow the dark, orange-accented layout of the reference site. It uses standalone Angular components, SCSS, and Tailwind CSS v4.

## Run locally

Use Node.js 22 LTS and npm. From this folder run:

```powershell
npm install
npm start
```

## Contact form architecture

The static Angular site sends form submissions to a Supabase Edge Function. The function validates and rate-limits submissions, stores them in a private Postgres table, then sends an email alert through Resend and an SMS alert through Twilio. The visitor phone field is optional. The consent checkbox explains storage and response use.

The Supabase migration, function, and configuration are under `supabase/`. The public client configuration is in `src/environments/environment.ts`; leave `enabled` false until the backend is configured. Never put provider secrets in Angular code or commit them to Git.

To connect the form:

1. Create a Supabase project and apply `supabase/migrations/202612140001_contact_requests.sql`.
2. Deploy the `contact` Edge Function.
3. Add `OWNER_EMAIL`, `OWNER_PHONE`, `RESEND_API_KEY`, `RESEND_FROM`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM` as Supabase Edge Function secrets. Use `supabase/.env.example` as a checklist. Put provider secrets only in Supabase, never in Angular code or GitHub.
4. Add `SUPABASE_FUNCTION_URL` and `SUPABASE_ANON_KEY` as repository Actions secrets. The Pages workflow injects these at build time. The anon key is a public client key; keep the service-role and provider keys private.
5. Run the `Build and publish Angular portfolio` workflow once from GitHub Actions to rebuild and deploy the connected form. Without the two `SUPABASE_*` repository secrets, the form remains in a safe fallback state and links to email.

Resend requires a verified sender domain. SMS delivery to India depends on the selected Twilio route and its requirements; international SMS can be one-way and may replace the sender ID. Check the current provider rules before enabling it.

## GitHub Pages

The project build uses `/umme-portfolio/` as its base path. The repository workflow builds the Angular app and publishes its browser output to the existing `gh-pages` branch.

