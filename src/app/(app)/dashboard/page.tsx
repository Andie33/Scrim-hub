"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarClock, Check, Inbox, Plus, Search, Swords, Trophy, UsersRound, X, Zap } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { useNow } from "@/lib/hooks/use-now";
import { Card, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState, PageHeader } from "@/components/ui/misc";
import { Avatar, TeamLogo } from "@/components/game/avatar";
import { RankBadge } from "@/components/game/rank-badge";
import { RolePill } from "@/components/game/role-icon";
import { ScrimCard } from "@/components/game/scrim-card";
import { InvitePlayerModal, PostScrimModal } from "@/components/game/action-modals";
import type { Profile } from "@/lib/types";
import { formatScrimDate, timeAgo } from "@/lib/utils";

function Countdown({ to }: { to: string }) {
  const now = useNow(1000);
  const ms = Math.max(0, new Date(to).getTime() - now);
  const d = Math.floor(ms / 86_400_000);
  const h = Math.floor((ms % 86_400_000) / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  return (
    <div className="flex gap-1.5 sm:gap-2">
      {[
        [d, "Days"],
        [h, "Hrs"],
        [m, "Min"],
        [s, "Sec"],
      ].map(([v, l]) => (
        <div key={l as string} className="min-w-12 rounded-lg border border-white/10 bg-black/30 px-1.5 py-2 text-center backdrop-blur sm:min-w-14 sm:px-2">
          <p className="font-display text-xl font-bold tabular-nums text-white sm:text-2xl">{String(v).padStart(2, "0")}</p>
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/60">{l}</p>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const app = useApp();
  const { me, db, myTeams, captainTeams, teamById, profileById, respondInvitation, respondScrimRequest } = app;
  const now = useNow(30_000);
  const [postOpen, setPostOpen] = useState(false);
  const [invitee, setInvitee] = useState<Profile | null>(null);

  const myTeamIds = useMemo(() => new Set(myTeams.map((t) => t.id)), [myTeams]);
  const capIds = useMemo(() => new Set(captainTeams.map((t) => t.id)), [captainTeams]);

  const upcoming = useMemo(
    () =>
      db.scrims
        .filter(
          (s) =>
            (s.status === "scheduled" || s.status === "open") &&
            new Date(s.scheduledAt).getTime() > Date.now() - 3_600_000 &&
            (myTeamIds.has(s.teamId) || (s.opponentTeamId && myTeamIds.has(s.opponentTeamId))),
        )
        .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)),
    [db.scrims, myTeamIds],
  );
  const nextScrim = upcoming.find((s) => s.status === "scheduled");

  const myInvites = db.invitations.filter((i) => i.kind === "invite" && i.profileId === me?.id && i.status === "pending");
  const applications = db.invitations.filter((i) => i.kind === "application" && capIds.has(i.teamId) && i.status === "pending");
  const scrimRequests = db.scrimRequests.filter((r) => {
    const s = db.scrims.find((x) => x.id === r.postId);
    return r.status === "pending" && s && capIds.has(s.teamId);
  });
  const inboxCount = myInvites.length + applications.length + scrimRequests.length;

  const record = myTeams.reduce((acc, t) => ({ w: acc.w + t.record.wins, l: acc.l + t.record.losses }), { w: 0, l: 0 });

  const suggestions = useMemo(() => {
    if (!me) return [];
    const needed = new Set(captainTeams.flatMap((t) => t.openRoles));
    return db.profiles
      .filter((p) => p.id !== me.id && p.lookingForTeam && p.region === me.region)
      .map((p) => ({ p, score: (p.roles.some((r) => needed.has(r)) ? 10 : 0) + p.availability.days.filter((d) => me.availability.days.includes(d)).length }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.p);
  }, [db.profiles, me, captainTeams]);

  if (!me) return null;
  const nextHost = nextScrim && teamById.get(nextScrim.teamId);
  const nextOpp = nextScrim?.opponentTeamId ? teamById.get(nextScrim.opponentTeamId) : undefined;

  return (
    <>
      <PageHeader
        eyebrow={new Date(now).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        title={
          <>
            Welcome back, <span className="text-accent">{me.displayName}</span>
          </>
        }
        description={inboxCount ? `You have ${inboxCount} item${inboxCount > 1 ? "s" : ""} waiting on you.` : "All clear. Time to queue up some scrims."}
        actions={
          <>
            <ButtonLink href="/players" variant="outline">
              <Search className="size-4" /> Find players
            </ButtonLink>
            <Button onClick={() => setPostOpen(true)}>
              <Plus className="size-4" /> Post scrim
            </Button>
          </>
        }
      />

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: UsersRound, label: "Teams", value: myTeams.length, sub: `${captainTeams.length} as captain` },
          { icon: CalendarClock, label: "Upcoming scrims", value: upcoming.filter((s) => s.status === "scheduled").length, sub: `${upcoming.filter((s) => s.status === "open").length} open posts` },
          { icon: Inbox, label: "Inbox", value: inboxCount, sub: "invites & requests" },
          { icon: Trophy, label: "Scrim record", value: `${record.w}–${record.l}`, sub: record.w + record.l ? `${Math.round((record.w / (record.w + record.l)) * 100)}% win rate` : "No games yet" },
        ].map(({ icon: Icon, label, value, sub }, i) => (
          <Card key={label} className="animate-fade-up p-5" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">{label}</p>
              <Icon className="size-4 text-accent" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold tabular-nums">{value}</p>
            <p className="text-xs text-muted">{sub}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          {/* Next match hero */}
          {nextScrim && nextHost ? (
            <div className="clip-corner relative animate-fade-up overflow-hidden bg-gradient-to-br from-accent-deep via-[#5a0a17] to-surface p-5 sm:p-8">
              <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" />
              <div className="pointer-events-none absolute -right-16 top-0 h-full w-48 skew-x-[-18deg] bg-white/5" />
              <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <Badge tone="accent" className="border-white/20 bg-white/10 text-white" dot>
                    Next scrim
                  </Badge>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <TeamLogo tag={nextHost.tag} hue={nextHost.hue} size="md" />
                    <span className="min-w-0 break-words font-display text-xl font-bold uppercase text-white sm:text-2xl">{nextHost.name}</span>
                    <span className="font-display text-lg font-bold text-white/50">VS</span>
                    {nextOpp && (
                      <>
                        <TeamLogo tag={nextOpp.tag} hue={nextOpp.hue} size="md" />
                        <span className="min-w-0 break-words font-display text-xl font-bold uppercase text-white sm:text-2xl">{nextOpp.name}</span>
                      </>
                    )}
                  </div>
                  <p className="mt-3 text-sm text-white/70">
                    {nextScrim.format} · {nextScrim.maps.length ? nextScrim.maps.join(" / ") : "Any map"} · {formatScrimDate(nextScrim.scheduledAt).day}{" "}
                    {formatScrimDate(nextScrim.scheduledAt).time}
                  </p>
                </div>
                <Countdown to={nextScrim.scheduledAt} />
              </div>
            </div>
          ) : (
            <Card className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <span className="grid size-12 place-items-center rounded-xl bg-accent/10 text-accent">
                  <Zap className="size-6" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold uppercase">No scrims locked in</p>
                  <p className="text-sm text-muted">Browse open posts or put your own slot up.</p>
                </div>
              </div>
              <ButtonLink href="/scrims" variant="outline">
                Browse scrims <ArrowRight className="size-4" />
              </ButtonLink>
            </Card>
          )}

          {/* Inbox */}
          <Card id="invitations" className="scroll-mt-24">
            <CardHeader title="Inbox" description="Invitations, applications and scrim requests" action={inboxCount ? <Badge tone="accent">{inboxCount} new</Badge> : null} />
            <div className="p-5 pt-4">
              {inboxCount === 0 ? (
                <EmptyState icon={<Inbox className="size-5" />} title="Inbox zero" description="New invites and scrim requests will show up here." />
              ) : (
                <ul className="space-y-2">
                  {myInvites.map((i) => {
                    const t = teamById.get(i.teamId);
                    return (
                      <li key={i.id} className="flex flex-col gap-3 rounded-xl border border-line bg-surface-2/60 p-4 sm:flex-row sm:items-center">
                        {t && <TeamLogo tag={t.tag} hue={t.hue} size="sm" />}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm">
                            <Link href={`/teams/view?id=${i.teamId}`} className="font-semibold hover:text-accent">
                              {t?.name}
                            </Link>{" "}
                            invited you to trial as <span className="font-semibold">{i.role}</span>
                          </p>
                          {i.message && <p className="mt-0.5 line-clamp-2 text-sm text-muted">“{i.message}”</p>}
                          <p className="mt-1 text-xs text-faint">{timeAgo(i.createdAt, now)}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost" onClick={() => respondInvitation(i.id, false)}>
                            <X className="size-3.5" /> Decline
                          </Button>
                          <Button size="sm" onClick={() => respondInvitation(i.id, true)}>
                            <Check className="size-3.5" /> Accept
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                  {scrimRequests.map((r) => {
                    const t = teamById.get(r.teamId);
                    const s = db.scrims.find((x) => x.id === r.postId)!;
                    const d = formatScrimDate(s.scheduledAt);
                    return (
                      <li key={r.id} className="flex flex-col gap-3 rounded-xl border border-line bg-surface-2/60 p-4 sm:flex-row sm:items-center">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                          <Swords className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm">
                            <Link href={`/teams/view?id=${r.teamId}`} className="font-semibold hover:text-accent">
                              {t?.name}
                            </Link>{" "}
                            wants your {s.format} on {d.day} {d.time}
                          </p>
                          {r.message && <p className="mt-0.5 line-clamp-2 text-sm text-muted">“{r.message}”</p>}
                          <p className="mt-1 text-xs text-faint">{timeAgo(r.createdAt, now)}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost" onClick={() => respondScrimRequest(r.id, false)}>
                            Decline
                          </Button>
                          <Button size="sm" onClick={() => respondScrimRequest(r.id, true)}>
                            Lock in
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                  {applications.map((i) => {
                    const p = profileById.get(i.profileId);
                    const t = teamById.get(i.teamId);
                    return (
                      <li key={i.id} className="flex flex-col gap-3 rounded-xl border border-line bg-surface-2/60 p-4 sm:flex-row sm:items-center">
                        {p && <Avatar name={p.displayName} hue={p.hue} size="sm" />}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm">
                            <Link href={`/players/view?id=${i.profileId}`} className="font-semibold hover:text-accent">
                              {p?.displayName}
                            </Link>{" "}
                            applied to {t?.name} as <span className="font-semibold">{i.role}</span>
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            {p && <RankBadge rank={p.rank} tier={p.rankTier} size="sm" />}
                            <span className="text-xs text-faint">{timeAgo(i.createdAt, now)}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost" onClick={() => respondInvitation(i.id, false)}>
                            Pass
                          </Button>
                          <Button size="sm" onClick={() => respondInvitation(i.id, true)}>
                            Add to roster
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </Card>

          {/* Upcoming */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">Your schedule</h2>
              <Link href="/scrims?tab=mine" className="text-xs font-semibold uppercase tracking-wider text-accent hover:text-accent-hot">
                View all →
              </Link>
            </div>
            {upcoming.length === 0 ? (
              <EmptyState icon={<CalendarClock className="size-5" />} title="Nothing scheduled" description="Scrims your teams host or join will appear here." />
            ) : (
              <div className="space-y-3">
                {upcoming.slice(0, 4).map((s) => (
                  <ScrimCard key={s.id} scrim={s} team={teamById.get(s.teamId)} opponent={s.opponentTeamId ? teamById.get(s.opponentTeamId) : undefined} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right rail */}
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="My teams"
              action={
                <Link href="/teams/new" className="grid size-7 place-items-center rounded-md border border-line text-muted hover:border-accent hover:text-accent" aria-label="Create team">
                  <Plus className="size-4" />
                </Link>
              }
            />
            <div className="space-y-1 p-3">
              {myTeams.length === 0 ? (
                <div className="p-3 text-sm text-muted">
                  You&apos;re not on a team yet.{" "}
                  <Link href="/teams" className="text-accent">
                    Browse teams
                  </Link>{" "}
                  or{" "}
                  <Link href="/teams/new" className="text-accent">
                    create one
                  </Link>
                  .
                </div>
              ) : (
                myTeams.map((t) => (
                  <Link key={t.id} href={`/teams/view?id=${t.id}`} className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-surface-2">
                    <TeamLogo tag={t.tag} hue={t.hue} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{t.name}</p>
                      <p className="text-xs text-faint">
                        {t.members.length}/5 · {t.openRoles.length ? `Needs ${t.openRoles.join(", ")}` : "Roster set"}
                      </p>
                    </div>
                    {capIds.has(t.id) && <Badge>Captain</Badge>}
                  </Link>
                ))
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Suggested players" description={`LFT in ${me.region}, matching your schedule`} />
            <div className="space-y-1 p-3">
              {suggestions.map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-surface-2">
                  <Link href={`/players/view?id=${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <Avatar name={p.displayName} hue={p.hue} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{p.displayName}</p>
                      <div className="mt-0.5 flex gap-1">
                        <RankBadge rank={p.rank} tier={p.rankTier} size="sm" />
                        {p.roles[0] && <RolePill role={p.roles[0]} size="sm" main />}
                      </div>
                    </div>
                  </Link>
                  <Button size="sm" variant="outline" onClick={() => setInvitee(p)}>
                    Invite
                  </Button>
                </div>
              ))}
              {!suggestions.length && <p className="p-3 text-sm text-muted">No LFT players in your region right now.</p>}
            </div>
          </Card>

          <Card>
            <CardHeader title="Activity" description="Across the community" />
            <ol className="relative space-y-4 p-5 pt-4 before:absolute before:bottom-5 before:left-[27px] before:top-4 before:w-px before:bg-line">
              {db.activity.slice(0, 7).map((a) => {
                const actor = profileById.get(a.actorId);
                return (
                  <li key={a.id} className="relative flex gap-3">
                    <span className="relative z-10 mt-1 grid size-4 shrink-0 place-items-center rounded-full border border-line-strong bg-surface">
                      <span className={`size-1.5 rounded-full ${a.kind === "scrim_scheduled" ? "bg-accent" : a.kind === "member_joined" ? "bg-emerald-400" : "bg-muted"}`} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm text-fg">{a.text}</p>
                      <p className="text-xs text-faint">
                        {actor?.displayName} · {timeAgo(a.createdAt, now)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>
      </div>

      <PostScrimModal open={postOpen} onClose={() => setPostOpen(false)} />
      <InvitePlayerModal player={invitee} open={!!invitee} onClose={() => setInvitee(null)} />
    </>
  );
}
