# ScrimHub

The competitive hub for Valorant players: find teammates, build rosters, recruit, and schedule scrims.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Supabase (Auth + Postgres) · Framer Motion · Lucide

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no Supabase keys, ScrimHub runs in **demo mode**:

- Click **Try the demo account** on the login page to play as *Vyrex*, captain of Crimson Protocol, with pending invites, applications and scrim requests.
- Or sign up. Demo accounts and all data live in your browser's `localStorage`.
- **Reset sample data** is in the sidebar.

## Going live with Supabase

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor. It creates the tables, row-level security policies, a sign-up trigger that builds the profile from sign-up metadata, and RPCs that accept invites and scrim requests atomically.
3. Copy `.env.example` to `.env.local` and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
4. Restart the dev server. The app switches to `SupabaseRepo` and real email/password auth automatically.

## Deploying

### GitHub Pages (free, static)

The repo includes `.github/workflows/deploy-pages.yml`, which builds a static export and publishes it on every push to `main`.

1. The repository must be **public** (or on a paid plan) for Pages to be available.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab).
4. The site goes live at `https://<user>.github.io/<repo>/`.

To use Supabase instead of demo mode, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as repository secrets. Also add the Pages URL under **Authentication → URL Configuration** in Supabase.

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
