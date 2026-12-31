# Ratil Birthday Gift Room 🎂

A phone-first birthday surprise website. Friends can send a private birthday letter wrapped as a gift. Ratil opens her private gift room with a secret code and reads presents in chronological order.

## Stack

- Next.js App Router + React + TypeScript
- Supabase Postgres for persistent gift submissions
- Server-side API routes; Supabase service-role key never reaches the browser
- CSS 3D geometry for the cake and gift boxes (not a flat image)
- Responsive layout with touch drag on phones and mouse drag / arrow keys on desktop

## Features

- Central seven-tier 3D pink cake with candles showing 13.
- Fifteen 3D gift boxes arranged in a circle around the cake on the public homepage; in Ratil’s room, the orbit is populated with her actual submissions, and tapping a box opens that sender’s letter.
- The cake plate and gift-box bases share a common ground plane in the scene.
- Rotate the whole scene by dragging horizontally; on touch screens, drag with one finger.
- Public gift form: sender name, letter, gift color, envelope color. No visitor account required.
- Ratil's separate private gift room, protected by a secret access code.
- Gifts are ordered by server creation time; opening is manual, and opened letters remain available.
- Separate `/admin` dashboard for viewing and removing submissions and changing Ratil's access code.
- Birthday gate uses `Africa/Cairo` time and defaults to 3 January 2027.

## Run locally

1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Create a Supabase project. In its SQL Editor, run `supabase/schema.sql`.
4. Install dependencies and start the dev server:

   ```bash
   npm install
   npm run dev
   ```

5. Open `http://localhost:3000`.

## Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only database key. Never prefix with `NEXT_PUBLIC_`. |
| `RECIPIENT_ACCESS_CODE` | Initial secret code Ratil uses to enter her room |
| `RECIPIENT_SESSION_SECRET` | Long random signing secret for recipient session cookie |
| `ADMIN_SECRET` | Separate administrator login secret |
| `ADMIN_SESSION_SECRET` | Separate signing secret for admin session cookie |
| `BIRTHDAY_DATE` | Optional `YYYY-MM-DD`; defaults to `2027-01-03` |

Generate strong secrets with `openssl rand -base64 48`. Keep `.env.local` out of GitHub. Configure the same variables in your deployment provider's environment settings.

## Deploy

### Vercel (simplest)

1. Push this folder to a new GitHub repository.
2. Import the repository in Vercel.
3. Add all `.env.example` values in Project Settings → Environment Variables.
4. Deploy. Vercel detects Next.js automatically.
5. In Supabase, confirm the SQL schema has been applied.

Any host that supports Next.js App Router / Node.js route handlers can be used. For Netlify or other hosts, use their current Next.js adapter and follow their environment-variable instructions.

## Routes

- `/` — public birthday page and gift submission
- `/gift-room` — Ratil's private gift room
- `/admin` — private admin dashboard
- `/api/gifts` — public submission endpoint
- `/api/recipient/*` — recipient verification and gift access
- `/api/admin/*` — admin endpoints

## Security notes and production checklist

- The Supabase service-role key is used only in server modules. Do not expose it to client code.
- RLS is enabled and no public policies are created. Public browser clients cannot query the tables directly.
- Recipient and admin sessions use separate HTTP-only, signed cookies.
- Access codes are secrets; use different values for Ratil and the administrator.
- The initial recipient code is read from `RECIPIENT_ACCESS_CODE`. When the administrator changes it in `/admin`, the app stores a salted scrypt hash in `birthday_settings`; the plaintext code is not stored in the database.
- Before a public launch, add rate limiting / bot protection to `/api/gifts` and both login endpoints, configure backups, and test access rules in a fresh browser.
- The app has not been deployed by this source-code export. You control the GitHub repository, Supabase project, and hosting account.

## Design notes

The 3D scene is built from CSS 3D transforms and repeated geometry facets. It is real code-generated geometry in the browser, not a pre-rendered picture, but it is a stylized CSS 3D scene rather than a photorealistic Blender model. The cake and gift boxes are positioned relative to one shared scene origin so their bases sit on the same virtual floor.
