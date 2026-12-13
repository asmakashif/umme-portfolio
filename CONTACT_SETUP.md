# Activate the contact form

The React/Vite site stays static on GitHub Pages. Supabase receives submissions, saves them privately, and sends owner notifications from its Edge Function.

## Supabase

1. Create a Supabase project and keep its project URL, anon key, and service-role key private.
2. Apply `supabase/migrations/202612140001_contact_requests.sql` in the Supabase SQL Editor, or link the Supabase CLI to the project and run `supabase db push`.
3. Deploy the function from this folder with the Supabase CLI: `supabase functions deploy contact`.
4. In the Supabase dashboard, set Edge Function secrets using the names in `supabase/.env.example`. Use the email and phone where you want alerts delivered. `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are provided by Supabase in the function runtime.

The function stores contact entries in `contact_requests`; public/anonymous users cannot read or write that table directly. The function validates the fields, requires consent, applies a per-IP rate limit, and sends the email/SMS alerts with server-side credentials.

## Email and SMS providers

- Resend needs a verified sending domain and a sending-only API key. Set `RESEND_API_KEY`, `RESEND_FROM`, and `OWNER_EMAIL` in Supabase secrets.
- Twilio needs a messaging account and an SMS sender. Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`, and `OWNER_PHONE` in Supabase secrets.
- The message form does not need or collect visitor SMS consent because it sends no texts to visitors. It stores an optional visitor phone only to support a requested callback.

## Enable on GitHub Pages

Add these repository Actions secrets under `asmakashif/umme-portfolio` → Settings → Secrets and variables → Actions:

- `VITE_SUPABASE_FUNCTION_URL`: `https://<project-ref>.supabase.co/functions/v1/contact`
- `VITE_SUPABASE_ANON_KEY`: the project's public anon key

The publish workflow builds and updates `gh-pages` on every push to `main`. For local work, create `.env.local` with the same two `VITE_` values. Do not add a service-role, Resend, or Twilio key to GitHub Actions or browser code. Store those credentials only as Supabase Edge Function secrets.

