# ScrimHub

The competitive hub for Valorant players: find teammates, build rosters, recruit, and schedule scrims.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Supabase (Auth + Postgres) · Framer Motion · Lucide

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no Supabase keys, ScrimHub runs in **demo mode**:

- Click **Try the demo account** on the login page to play as *Shaheen*, captain of Crimson Protocol, with pending invites, applications and scrim requests.
- Or sign up. Demo accounts and all data live in your browser's `localStorage`.
- **Reset sample data** is in the sidebar.

## Supabase (live backend)

The deployed site runs against the Supabase project `zevuqhstgbqqsosajhuc` (us-east-1). The deploy workflow sets its URL and publishable key. Both are public by design: they ship in the site's JavaScript, and row-level security protects the data.

**Database**

- `supabase/schema.sql`: tables, row-level security, column-level update grants, the sign-up trigger that builds a profile from sign-up metadata, and the `respond_invitation` / `respond_scrim_request` RPCs. Run it once on a fresh project.
- `supabase/seed.sql`: optional sample community (24 players, 7 teams, scrims, activity). Seed players are placeholder accounts with no password and an `@scrimhub.invalid` email, so nobody can sign in as them. Regenerate it from the demo data with `npm run db:seed:generate`. The seed is safe to re-run; scrim times are relative to when it runs.
- Remove the sample community: `delete from auth.users where raw_app_meta_data->>'seed' = 'true';` (everything they own cascades).

**Keep-alive**: free Supabase projects pause after ~7 days without activity, which breaks login. `.github/workflows/supabase-keepalive.yml` queries the project every 3 days. A failed run (GitHub emails you) usually means the project is paused; restore it in the Supabase dashboard. GitHub turns off scheduled workflows after 60 days without commits; re-enable it from the Actions tab if that happens.

**Auth settings** (Supabase dashboard → Authentication)

- Site URL `https://andie33.github.io/Scrim-hub/`; redirect URLs include that address and `http://localhost:3000/**`.
- Minimum password length 8, matching the app.
- **Email confirmation is off** (auto-confirm). Supabase's built-in email service only delivers to your own organization's members, at 2 emails/hour, so real users couldn't confirm. To turn confirmation on, first add an SMTP provider (Resend, Postmark, SES…) under *Authentication → Emails → SMTP Settings*, then turn on **Confirm email** under *Authentication → Sign In / Providers → Email*. The app already sends users to `/dashboard/` from the confirmation link.

**Local development against Supabase**

Create `.env.local` (gitignored):

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable or anon key>
```

Leave both unset to run in demo mode. To deploy the site in demo mode, remove the two `NEXT_PUBLIC_SUPABASE_*` lines from `.github/workflows/deploy-pages.yml`.

## Deploying

### GitHub Pages (free, static)

The repo includes `.github/workflows/deploy-pages.yml`, which builds a static export and publishes it on every push to `main`.

1. The repository must be **public** (or on a paid plan) for Pages to be available.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab).
4. The site goes live at `https://<user>.github.io/<repo>/`.

The workflow builds against the Supabase project above. For a different project, change the two `NEXT_PUBLIC_SUPABASE_*` values in the workflow and add the Pages URL under **Authentication → URL Configuration** in Supabase.

Build the static site locally with:

```bash
STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/<repo> npm run build   # output in out/
```

### Vercel / any Node host

Import the repo, then run `npm run build && npm start`. No configuration is needed. This mode also sends security headers.

## Features

| Area | What you can do |
| --- | --- |
| Landing | Hero, live ticker, feature bento, how-it-works, CTA |
| Auth | Two-step sign-up (account, then player card), login, demo login, sign out |
| Dashboard | Stats, live countdown to next scrim, inbox (accept/decline invites, applications, scrim requests), schedule, suggested LFT players, activity feed |
| Profiles | Riot ID (copy), rank and tier, region, roles, agent pool, weekly availability, sample stats, teams |
| Find Players | Search plus filters for rank range, region, role, availability days and LFT; sorting; invite to team |
| Teams | Browse/filter, create, edit, disband; roster with role assignment and removal; recruiting prospects; pending invites; applications; apply/withdraw/leave |
| Scrim Finder | Post scrims (format, maps, rank range, region); browse with filters ("fits my team"); request; host accepts a challenger to schedule it; history |

## Project layout

```
src/
  app/
    page.tsx               landing
    (auth)/login, signup   auth pages
    (app)/…                authenticated app (dashboard, players, teams, scrims, profile)
                           player/team pages use ?id= (/players/view?id=…) so every route is static
  components/
    ui/                    Button, Card, Badge, fields, Modal, Tabs…
    game/                  RankBadge, RoleIcon, Avatar/TeamLogo, PlayerCard, TeamCard, ScrimCard, modals, forms
    layout/                AppShell (sidebar, top bar, notifications, mobile tab bar), Logo
    providers/             AppProvider (auth + data + actions), ToastProvider
  lib/
    types.ts               domain model
    sample-data.ts         realistic seed data
    data/repo.ts           Repo interface
    data/local-repo.ts     demo implementation (localStorage)
    data/supabase-repo.ts  Supabase implementation
supabase/schema.sql
```

The UI only talks to the `Repo` interface through `useApp()`, so you can swap the backend without touching pages.

## Notes

- Demo-mode passwords are SHA-256 hashed but stored locally. They're for trying the app only, not for security.
- Player stats are sample values. Riot API integration is a natural next step.
- ScrimHub is not affiliated with Riot Games. All rank and role icons are original artwork.
