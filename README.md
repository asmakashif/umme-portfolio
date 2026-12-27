# Umme Asma Sultana — Portfolio

A responsive React/Vite portfolio following the dark, orange-accented layout of the reference site. It includes Tailwind CSS and responsive custom styling.

## Run locally

From this folder run:

```powershell
npm install
npm start
```

## Resume download

The hero displays a direct-download CV button when `src/assets/Umme_AsmaSultana_Resume.pdf` is present. Add the actual ATS-friendly CV PDF at that path before building and deploying; no placeholder document is included.

## Contact form architecture

The static site sends form submissions to a Supabase Edge Function. The function validates and rate-limits submissions, stores them in a private Postgres table, then sends an email alert through Resend and an SMS alert through Twilio. The visitor phone field is optional.

The Supabase migration, function, and configuration are under `supabase/`. Configure the public client values in `.env.local` for local use. Never put provider secrets in frontend code or commit them to Git.

To connect the form:

1. Create a Supabase project and apply `supabase/migrations/202612140001_contact_requests.sql`.
2. Deploy the `contact` Edge Function.
3. Add `OWNER_EMAIL`, `OWNER_PHONE`, `RESEND_API_KEY`, `RESEND_FROM`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM` as Supabase Edge Function secrets. Use `supabase/.env.example` as a checklist. Put provider secrets only in Supabase, never in Angular code or GitHub.
4. Add `VITE_SUPABASE_FUNCTION_URL` and `VITE_SUPABASE_ANON_KEY` as repository Actions secrets. The Pages workflow injects these at build time. The anon key is a public client key; keep the service-role and provider keys private.
5. Push to `main` to rebuild and deploy the site. Without the two `VITE_SUPABASE_*` repository secrets, the form links visitors to email instead.

Resend requires a verified sender domain. SMS delivery to India depends on the selected Twilio route and its requirements; international SMS can be one-way and may replace the sender ID. Check the current provider rules before enabling it.

## GitHub Pages

The repository workflow builds the app and publishes its browser output to the existing `gh-pages` branch. `npm start` runs the local production preview at `http://localhost:4200/`.
