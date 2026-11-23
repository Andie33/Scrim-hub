"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import type { Profile, Team } from "@/lib/types";
import { teamAverageRank } from "@/lib/utils";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Avatar, TeamLogo } from "./avatar";
import { RankBadge } from "./rank-badge";
import { RoleIcon, ROLE_COLORS } from "./role-icon";

export function TeamCard({ team, profiles, mine }: { team: Team; profiles: Map<string, Profile>; mine?: boolean }) {
  const avg = teamAverageRank(team, profiles);
  const total = team.record.wins + team.record.losses;
  const wr = total ? Math.round((team.record.wins / total) * 100) : 0;
  return (
    <Link href={`/teams/view?id=${team.id}`} className="block min-w-0">
      <Card interactive className="group h-full overflow-hidden p-5">
        <div
          className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full opacity-30 blur-3xl transition-opacity group-hover:opacity-60"
          style={{ background: `hsl(${team.hue} 80% 50%)` }}
        />
        <div className="relative flex items-start gap-3">
          <TeamLogo tag={team.tag} hue={team.hue} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <p className="min-w-0 max-w-full truncate font-display text-lg font-bold">{team.name}</p>
              {mine && <Badge tone="info">Your team</Badge>}
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-faint">
              <span className="font-mono">[{team.tag}]</span>·<span>{team.region}</span>·
              <span className="inline-flex items-center gap-1">
                <Users className="size-3" />
                {team.members.length}/5
              </span>
            </div>
          </div>
          <div className="shrink-0">{team.recruiting ? <Badge tone="accent" dot>Recruiting</Badge> : <Badge>Full</Badge>}</div>
        </div>

        <p className="relative mt-4 line-clamp-2 min-h-10 text-sm text-muted">{team.description}</p>

        <div className="relative mt-4 flex items-center justify-between">
          <div className="flex -space-x-2">
            {team.members.slice(0, 5).map((m) => {
              const p = profiles.get(m.profileId);
              return p ? <Avatar key={m.profileId} name={p.displayName} hue={p.hue} size="xs" className="ring-2 ring-surface" /> : null;
            })}
            {Array.from({ length: Math.max(0, 5 - team.members.length) }).map((_, i) => (
              <span key={i} className="grid size-7 place-items-center rounded-xl border border-dashed border-line-strong bg-surface text-[10px] text-faint ring-2 ring-surface">
                +
              </span>
            ))}
          </div>
          {avg && <RankBadge rank={avg.rank} tier={avg.rankTier} size="sm" />}
        </div>

        <div className="relative mt-4 flex items-center justify-between border-t border-line pt-4">
          <div className="flex gap-1.5">
            {team.openRoles.length ? (
              team.openRoles.map((r) => (
                <span key={r} title={`Needs ${r}`} className="grid size-7 place-items-center rounded-md border border-line bg-surface-2" style={{ color: ROLE_COLORS[r] }}>
                  <RoleIcon role={r} className="size-3.5" />
                </span>
              ))
            ) : (
              <span className="text-xs text-faint">No open roles</span>
            )}
          </div>
          <div className="text-right">
            <p className="font-mono text-xs text-muted">
              <span className="text-emerald-400">{team.record.wins}W</span> – <span className="text-accent-hot">{team.record.losses}L</span>
            </p>
            <p className="text-[10px] uppercase tracking-wider text-faint">{wr}% scrim WR</p>
          </div>
        </div>
      </Card>
    </Link>
  );
}
