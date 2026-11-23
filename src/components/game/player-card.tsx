"use client";

import Link from "next/link";
import { UserPlus } from "lucide-react";
import type { Profile } from "@/lib/types";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Avatar } from "./avatar";
import { RankBadge } from "./rank-badge";
import { RolePill } from "./role-icon";
import { AvailabilityStrip } from "./availability";

export function PlayerCard({
  player,
  teamName,
  onInvite,
  isMe,
}: {
  player: Profile;
  teamName?: string;
  onInvite?: () => void;
  isMe?: boolean;
}) {
  return (
    <Card interactive className="group flex flex-col overflow-hidden">
      <div
        className="absolute inset-x-0 top-0 h-20 opacity-60 transition-opacity group-hover:opacity-100"
        style={{ background: `radial-gradient(120% 100% at 0% 0%, hsl(${player.hue} 70% 40% / 0.25), transparent 60%)` }}
      />
      <Link href={`/players/view?id=${player.id}`} className="relative flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3">
          <Avatar name={player.displayName} hue={player.hue} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate font-display text-lg font-bold leading-tight">{player.displayName}</p>
              {isMe && <Badge tone="info">You</Badge>}
            </div>
            <p className="truncate font-mono text-xs text-faint">{player.riotId}</p>
          </div>
          <span className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">{player.region}</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <RankBadge rank={player.rank} tier={player.rankTier} size="sm" />
          {player.roles.map((r, i) => (
            <RolePill key={r} role={r} main={i === 0} size="sm" />
          ))}
        </div>

        <p className="mt-3 line-clamp-2 min-h-10 text-sm text-muted">{player.bio}</p>

        <div className="mt-3 flex flex-wrap gap-1">
          {player.agents.slice(0, 4).map((a) => (
            <span key={a} className="rounded bg-surface-3 px-1.5 py-0.5 text-[11px] text-muted">
              {a}
            </span>
          ))}
        </div>

        <div className="mt-4">
          <AvailabilityStrip availability={player.availability} compact />
        </div>
      </Link>

      <div className="relative flex items-center justify-between gap-2 border-t border-line px-5 py-3">
        {player.lookingForTeam ? (
          <Badge tone="success" dot>
            LFT
          </Badge>
        ) : (
          <span className="truncate text-xs text-faint">{teamName ? `On ${teamName}` : "Not looking"}</span>
        )}
        {onInvite && !isMe && (
          <button
            onClick={onInvite}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold uppercase tracking-wider text-accent transition-colors hover:bg-accent/10 cursor-pointer"
          >
            <UserPlus className="size-3.5" /> Invite
          </button>
        )}
      </div>
    </Card>
  );
}
