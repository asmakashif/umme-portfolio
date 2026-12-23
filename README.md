# Umme Asma Sultana — Developer Portfolio

A responsive personal portfolio built with **React 19** and **Vite**, featuring a dark interface with orange accents. The site is deployed with GitHub Pages.

**Live portfolio:** https://asmakashif.github.io/umme-portfolio/

## Tech stack

- React 19
- Vite 7
- Tailwind CSS 4
- Framer Motion
- AOS (Animate On Scroll)
- Lucide React and React Icons
- Supabase Edge Functions (optional contact-form backend)

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Vite prints the local development URL in the terminal (normally http://localhost:5173).

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Deployment

The portfolio is hosted on GitHub Pages. The repository includes a GitHub Actions workflow that builds the site and publishes the output to the `gh-pages` branch when changes are pushed to `main`.

For contact-form deployment and required GitHub Actions/Supabase secrets, follow [CONTACT_SETUP.md](./CONTACT_SETUP.md).

## Contact form and secrets

The contact form can use a Supabase Edge Function to validate and store submissions and send owner notifications through Resend and Twilio. Provider credentials must be stored as Supabase Edge Function secrets—not in frontend source code or committed files.

The form can fall back to an email link when the public Supabase function configuration is not supplied. See [CONTACT_SETUP.md](./CONTACT_SETUP.md) for setup instructions.

## Repository

- GitHub: https://github.com/asmakashif/umme-portfolio
- Live site: https://asmakashif.github.io/umme-portfolio/

---

© Umme Asma Sultana
