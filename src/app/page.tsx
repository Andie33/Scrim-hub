import Link from "next/link";
import { ArrowRight, CalendarClock, Crosshair, Filter, MailPlus, ShieldCheck, Swords, UsersRound } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { NavCta } from "@/components/marketing/nav-cta";
import { HeroVisual } from "@/components/marketing/hero-visual";
import { ButtonLink } from "@/components/ui/button";
import { RoleIcon, ROLE_COLORS } from "@/components/game/role-icon";
import { RankEmblem } from "@/components/game/rank-badge";
import { RANKS, ROLES } from "@/lib/types";

const TICKER = [
  "Nova Vertex needs a Sentinel · NA · Diamond+",
  "Helix Five posted a Bo3 on Abyss · EU",
  "Ravenna joined Helix Five as Initiator",
  "Zenith Rising scrim tonight · AP · Lotus / Fracture",
  "Obsidian recruiting Controller · Weekends",
  "Sol Nascente procurando Iniciador · BR",
  "Minjae is LFT · KR · Radiant",
];

const FEATURES = [
  {
    icon: Filter,
    title: "Find players that fit",
    body: "Filter by rank, region, role and the nights they actually play. No more 3am DMs to someone in the wrong timezone.",
    className: "md:col-span-2",
    visual: "filters",
  },
  {
    icon: Swords,
    title: "Scrim finder",
    body: "Post a slot with format, maps and rank range. Teams in range request; you pick. Done.",
    visual: "scrim",
  },
  {
    icon: UsersRound,
    title: "Rosters that run themselves",
    body: "Create a team, list open roles, review applications and send invites from one place.",
    visual: "roster",
  },
  {
    icon: Crosshair,
    title: "Profiles built for comp",
    body: "Riot ID, rank, mains, roles and availability — everything a captain checks, on one card.",
    className: "md:col-span-2",
    visual: "ranks",
  },
];

function FeatureVisual({ kind }: { kind: string }) {
  if (kind === "filters")
    return (
      <div className="mt-6 flex flex-wrap gap-2">
        {["Immortal+", "NA", "Controller", "Weeknights", "LFT"].map((f, i) => (
          <span
            key={f}
            className={`rounded-lg border px-3 py-1.5 text-sm ${i < 3 ? "border-accent bg-accent/10 text-white" : "border-line bg-surface-2 text-muted"}`}
          >
            {f}
          </span>
        ))}
        <span className="rounded-lg border border-line bg-surface-2 px-3 py-1.5 font-mono text-sm text-accent">→ 23 players</span>
      </div>
    );
  if (kind === "ranks")
    return (
      <div className="mt-6 flex flex-wrap items-end gap-3">
        {RANKS.map((r, i) => (
          <div key={r} className="flex flex-col items-center gap-1.5 transition-transform hover:-translate-y-1">
            <RankEmblem rank={r} tier={3} size={22 + i * 2} />
            <span className="text-[10px] uppercase tracking-wider text-faint">{r}</span>
          </div>
        ))}
      </div>
    );
  if (kind === "roster")
    return (
      <div className="mt-6 flex gap-2">
        {ROLES.slice(0, 4).map((r) => (
          <span key={r} className="grid size-11 place-items-center rounded-lg border border-line bg-surface-2" style={{ color: ROLE_COLORS[r] }}>
            <RoleIcon role={r} className="size-5" />
          </span>
        ))}
        <span className="grid size-11 place-items-center rounded-lg border border-dashed border-accent/60 text-accent">+</span>
      </div>
    );
  return (
    <div className="mt-6 flex items-center gap-3 rounded-lg border border-line bg-surface-2 p-3">
      <span className="font-display text-sm font-bold">Bo3</span>
      <span className="text-xs text-muted">Ascent · Lotus · Haven</span>
      <span className="ml-auto rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-400">Open</span>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="relative overflow-x-clip">
      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line/60 bg-bg/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-muted md:flex">
            <a href="#features" className="transition-colors hover:text-fg">Features</a>
            <a href="#how" className="transition-colors hover:text-fg">How it works</a>
            <a href="#roles" className="transition-colors hover:text-fg">For captains</a>
          </nav>
          <NavCta />
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-28 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
        <div className="pointer-events-none absolute -right-40 top-0 h-[700px] w-[300px] rotate-[20deg] bg-gradient-to-b from-accent/30 via-accent/5 to-transparent blur-2xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pb-24">
          <div>
            <p className="mb-6 inline-flex animate-fade-up items-center gap-2 rounded-full border border-line-strong bg-surface/80 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              <span className="size-1.5 rounded-full bg-accent animate-pulse-dot" />
              Now live for Valorant
            </p>
            <h1 className="animate-fade-up font-display text-[clamp(2.75rem,8vw,5.75rem)] font-bold uppercase leading-[0.9] tracking-tight [animation-delay:80ms]">
              Find your five.
              <br />
              <span className="text-gradient-red">Run the server.</span>
            </h1>
            <p className="mt-6 max-w-xl animate-fade-up text-lg text-muted [animation-delay:160ms]">
              ScrimHub is where competitive players find teammates, build rosters and lock in scrims with teams at their level —
              without the Discord chaos.
            </p>
            <div className="mt-9 flex animate-fade-up flex-wrap gap-3 [animation-delay:240ms]">
              <ButtonLink href="/signup" size="lg">
                Create free account <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-1" />
              </ButtonLink>
              <ButtonLink href="/login" size="lg" variant="outline">
                Log in
              </ButtonLink>
            </div>
            <dl className="mt-12 grid max-w-md animate-fade-up grid-cols-3 gap-6 [animation-delay:320ms]">
              {[
                ["6", "Regions"],
                ["< 2 min", "To post a scrim"],
                ["5 roles", "One roster"],
              ].map(([v, l]) => (
                <div key={l} className="border-l border-accent/50 pl-3">
                  <dt className="font-display text-2xl font-bold">{v}</dt>
                  <dd className="text-xs uppercase tracking-wider text-faint">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <HeroVisual />
        </div>

        {/* Ticker */}
        <div className="relative border-y border-line bg-surface/60 py-3">
          <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
            {[...TICKER, ...TICKER].map((t, i) => (
              <span key={i} className="flex items-center gap-3 whitespace-nowrap font-mono text-xs uppercase tracking-wider text-muted">
                <span className="size-1 rotate-45 bg-accent" />
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6">
        <div className="mb-14 max-w-2xl">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent">{"// The toolkit"}</p>
          <h2 className="font-display text-4xl font-bold uppercase leading-none tracking-tight sm:text-5xl">Everything between solo queue and the stage.</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body, className, visual }) => (
            <div
              key={title}
              className={`group relative overflow-hidden rounded-2xl border border-line bg-surface p-7 transition-all duration-300 hover:border-accent/40 ${className ?? ""}`}
            >
              <div className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-accent/0 blur-3xl transition-colors duration-500 group-hover:bg-accent/15" />
              <div className="relative">
                <span className="grid size-11 place-items-center rounded-xl border border-line-strong bg-surface-2 text-accent">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 font-display text-xl font-bold uppercase tracking-wide">{title}</h3>
                <p className="mt-2 max-w-lg text-muted">{body}</p>
                <FeatureVisual kind={visual} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative scroll-mt-20 border-y border-line bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <div className="mb-14 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-display text-4xl font-bold uppercase leading-none tracking-tight sm:text-5xl">
              From lobby to <span className="text-accent">locked in</span>
            </h2>
            <p className="max-w-md text-muted">Three steps. Most teams book their first scrim the same night they sign up.</p>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
            {[
              { icon: ShieldCheck, t: "Build your profile", d: "Drop your Riot ID, rank, mains and when you play. Flag yourself LFT if you want offers." },
              { icon: MailPlus, t: "Form your roster", d: "Create a team or apply to one. Captains invite, review applications and fill open roles." },
              { icon: CalendarClock, t: "Book scrims", d: "Post a slot or request one. Accept a challenger and it lands on both teams' dashboards." },
            ].map(({ icon: Icon, t, d }, i) => (
              <li key={t} className="group relative bg-surface p-8 transition-colors hover:bg-surface-2">
                <span className="font-display text-6xl font-bold text-line-strong transition-colors group-hover:text-accent/40">0{i + 1}</span>
                <Icon className="mt-6 size-6 text-accent" />
                <h3 className="mt-3 font-display text-xl font-bold uppercase">{t}</h3>
                <p className="mt-2 text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Roles strip */}
      <section id="roles" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent">{"// For captains & IGLs"}</p>
            <h2 className="font-display text-4xl font-bold uppercase leading-none tracking-tight sm:text-5xl">Fill the gap in your comp.</h2>
            <p className="mt-5 max-w-lg text-muted">
              Need a Viper for Breeze or a second initiator for Lotus? List the role, set a rank floor, and let ScrimHub surface
              players who match — and are online when you are.
            </p>
            <Link href="/signup" className="mt-6 inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-accent hover:text-accent-hot">
              Start recruiting <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {ROLES.map((r, i) => (
              <div
                key={r}
                className={`group rounded-2xl border border-line bg-surface p-5 transition-all hover:-translate-y-1 hover:border-line-strong ${i === 4 ? "col-span-2 sm:col-span-1" : ""}`}
              >
                <span className="grid size-12 place-items-center rounded-xl transition-transform group-hover:scale-110" style={{ color: ROLE_COLORS[r], background: `${ROLE_COLORS[r]}14` }}>
                  <RoleIcon role={r} className="size-6" />
                </span>
                <p className="mt-4 font-display text-lg font-bold uppercase">{r}</p>
                <p className="text-xs text-faint">{["Entry & space", "Info & setup", "Smokes & tempo", "Anchor & flank", "Whatever wins"][i]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="clip-corner relative overflow-hidden bg-accent px-8 py-14 sm:px-14">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
          <div className="pointer-events-none absolute -right-10 top-0 h-full w-1/2 skew-x-[-20deg] bg-black/15" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-4xl font-bold uppercase leading-none tracking-tight text-white sm:text-5xl">Your next scrim is waiting.</h2>
              <p className="mt-3 text-white/80">Free for players. Built for teams that take it seriously.</p>
            </div>
            <Link
              href="/signup"
              className="clip-corner-sm inline-flex h-12 items-center gap-2 bg-black px-7 font-display text-sm font-semibold uppercase tracking-wider text-white transition-transform hover:scale-[1.03]"
            >
              Join ScrimHub <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-faint sm:flex-row sm:px-6">
          <Logo />
          <p className="text-center text-xs">
            © {new Date().getFullYear()} ScrimHub. Not affiliated with or endorsed by Riot Games. Valorant is a trademark of Riot Games, Inc.
          </p>
        </div>
      </footer>
    </div>
  );
}
