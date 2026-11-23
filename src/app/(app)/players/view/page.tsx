"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft, Check, Copy, Pencil, UserPlus, UserX } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState, Stat } from "@/components/ui/misc";
import { Avatar, TeamLogo } from "@/components/game/avatar";
import { RankBadge, RankEmblem, RANK_COLORS } from "@/components/game/rank-badge";
import { RolePill } from "@/components/game/role-icon";
import { AvailabilityStrip } from "@/components/game/availability";
import { InvitePlayerModal } from "@/components/game/action-modals";
import { rankLabel } from "@/lib/utils";

function PlayerProfile({ id }: { id: string }) {
  const { profileById, db, me } = useApp();
  const [copied, setCopied] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const p = profileById.get(id);

  if (!p)
    return (
      <EmptyState
        icon={<UserX className="size-5" />}
        title="Player not found"
        description="This profile may have been removed."
        action={<ButtonLink href="/players">Back to players</ButtonLink>}
      />
    );

  const isMe = me?.id === p.id;
  const teams = db.teams.filter((t) => t.members.some((m) => m.profileId === p.id));
  const color = RANK_COLORS[p.rank];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(p.riotId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <>
      <Link href="/players" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> All players
      </Link>

      {/* Banner */}
      <div className="relative mb-6 animate-fade-up overflow-hidden rounded-2xl border border-line bg-surface">
        <div
          className="h-36 sm:h-44"
          style={{
            background: `linear-gradient(120deg, hsl(${p.hue} 60% 22%), #111115 55%), radial-gradient(circle at 80% 20%, ${color}40, transparent 50%)`,
          }}
        >
          <div className="h-full w-full bg-grid opacity-50" />
        </div>
        <div className="pointer-events-none absolute right-6 top-6 opacity-30 sm:right-10">
          <RankEmblem rank={p.rank} tier={p.rankTier} size={120} />
        </div>
        <div className="relative -mt-12 flex flex-col gap-5 px-6 pb-6 sm:flex-row sm:items-end sm:px-8">
          <Avatar name={p.displayName} hue={p.hue} size="xl" className="ring-4 ring-surface" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold uppercase sm:text-4xl">{p.displayName}</h1>
              {p.lookingForTeam && (
                <Badge tone="success" dot>
                  Looking for team
                </Badge>
              )}
            </div>
            <button onClick={copy} className="mt-1 inline-flex items-center gap-2 font-mono text-sm text-muted hover:text-fg cursor-pointer" title="Copy Riot ID">
              {p.riotId}
              {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
            </button>
            <div className="mt-3 flex flex-wrap gap-2">
              <RankBadge rank={p.rank} tier={p.rankTier} />
              <span className="rounded-md border border-line-strong bg-surface-2 px-2 py-1 font-mono text-xs">{p.region}</span>
              {p.roles.map((r, i) => (
                <RolePill key={r} role={r} main={i === 0} />
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            {isMe ? (
              <ButtonLink href="/profile" variant="outline">
                <Pencil className="size-4" /> Edit profile
              </ButtonLink>
            ) : (
              <Button onClick={() => setInviteOpen(true)}>
                <UserPlus className="size-4" /> Invite to team
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Performance" description="Last 50 competitive matches (sample)" />
            <div className="grid grid-cols-2 gap-6 p-5 sm:grid-cols-4">
              <Stat label="Win rate" value={`${p.stats.winRate}%`} />
              <Stat label="K/D" value={p.stats.kd.toFixed(2)} />
              <Stat label="Headshot" value={`${p.stats.hsPercent}%`} />
              <Stat label="ACS" value={p.stats.acs} />
            </div>
            <div className="px-5 pb-5">
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
                <div className="h-full rounded-full bg-gradient-to-r from-accent-deep to-accent" style={{ width: `${p.stats.winRate}%` }} />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="About" />
            <p className="p-5 pt-3 text-muted">{p.bio || "No bio yet."}</p>
          </Card>

          <Card>
            <CardHeader title="Agent pool" />
            <div className="flex flex-wrap gap-2 p-5 pt-4">
              {p.agents.length ? (
                p.agents.map((a, i) => (
                  <span
                    key={a}
                    className={`rounded-lg border px-3 py-2 font-display text-sm font-semibold uppercase tracking-wide ${i === 0 ? "border-accent/50 bg-accent/10 text-white" : "border-line bg-surface-2 text-muted"}`}
                  >
                    {i === 0 && <span className="mr-2 text-[10px] text-accent">MAIN</span>}
                    {a}
                  </span>
                ))
              ) : (
                <span className="text-sm text-muted">No agents listed.</span>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Availability" />
            <div className="p-5 pt-4">
              <AvailabilityStrip availability={p.availability} />
            </div>
          </Card>
          <Card>
            <CardHeader title="Teams" />
            <div className="space-y-1 p-3">
              {teams.length ? (
                teams.map((t) => {
                  const mem = t.members.find((m) => m.profileId === p.id)!;
                  return (
                    <Link key={t.id} href={`/teams/view?id=${t.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-2">
                      <TeamLogo tag={t.tag} hue={t.hue} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{t.name}</p>
                        <p className="text-xs text-faint">
                          {mem.role}
                          {mem.isCaptain ? " · Captain" : ""}
                        </p>
                      </div>
                    </Link>
                  );
                })
              ) : (
                <p className="p-2 text-sm text-muted">Free agent.</p>
              )}
            </div>
          </Card>
          <Card className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Member since</p>
            <p className="mt-1 font-display text-lg font-bold">{new Date(p.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Current rank</p>
            <p className="mt-1 font-display text-lg font-bold" style={{ color }}>
              {rankLabel(p)}
            </p>
          </Card>
        </div>
      </div>

      <InvitePlayerModal player={p} open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </>
  );
}

function PlayerFromQuery() {
  const id = useSearchParams().get("id") ?? "";
  return <PlayerProfile key={id} id={id} />;
}

export default function PlayerProfilePage() {
  return (
    <Suspense>
      <PlayerFromQuery />
    </Suspense>
  );
}
