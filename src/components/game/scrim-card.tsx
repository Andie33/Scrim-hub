"use client";

import Link from "next/link";
import { Clock, MapPin, Swords } from "lucide-react";
import type { ScrimPost, Team } from "@/lib/types";
import { cn, countdown, formatScrimDate } from "@/lib/utils";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { TeamLogo } from "./avatar";
import { RANK_COLORS } from "./rank-badge";

const statusTone = { open: "success", scheduled: "accent", completed: "neutral", cancelled: "neutral" } as const;

export function ScrimCard({
  scrim,
  team,
  opponent,
  action,
  footer,
}: {
  scrim: ScrimPost;
  team?: Team;
  opponent?: Team;
  action?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const d = formatScrimDate(scrim.scheduledAt);
  return (
    <Card interactive className={cn("group overflow-hidden", scrim.status === "cancelled" && "opacity-60")}>
      <div className="flex">
        <div className="flex w-20 shrink-0 flex-col items-center justify-center border-r border-line bg-surface-2/60 px-2 py-4 text-center sm:w-24">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">{d.day}</span>
          <span className="font-display text-xl font-bold leading-tight">{d.date}</span>
          <span className="mt-1 font-mono text-[11px] text-muted">{d.time}</span>
        </div>
        <div className="min-w-0 flex-1 p-4">
          <div className="flex flex-wrap items-center gap-2">
            {team && (
              <Link href={`/teams/view?id=${team.id}`} className="flex min-w-0 items-center gap-2 hover:text-accent-hot">
                <TeamLogo tag={team.tag} hue={team.hue} size="xs" />
                <span className="truncate font-display font-bold">{team.name}</span>
              </Link>
            )}
            {opponent && (
              <>
                <Swords className="size-4 text-accent" />
                <Link href={`/teams/view?id=${opponent.id}`} className="flex min-w-0 items-center gap-2 hover:text-accent-hot">
                  <TeamLogo tag={opponent.tag} hue={opponent.hue} size="xs" />
                  <span className="truncate font-display font-bold">{opponent.name}</span>
                </Link>
              </>
            )}
            <Badge tone={statusTone[scrim.status]} className="ml-auto" dot={scrim.status === "open"}>
              {scrim.status}
            </Badge>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
            <span className="rounded bg-surface-3 px-1.5 py-0.5 font-display font-semibold uppercase tracking-wider text-fg">{scrim.format}</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" />
              {scrim.maps.length ? scrim.maps.join(" · ") : "Any map"}
            </span>
            <span className="font-mono">{scrim.region}</span>
            <span>
              <span style={{ color: RANK_COLORS[scrim.minRank] }}>{scrim.minRank}</span>
              <span className="text-faint"> → </span>
              <span style={{ color: RANK_COLORS[scrim.maxRank] }}>{scrim.maxRank}</span>
            </span>
            {(scrim.status === "open" || scrim.status === "scheduled") && (
              <span className="inline-flex items-center gap-1 text-fg">
                <Clock className="size-3.5 text-accent" />
                {countdown(scrim.scheduledAt)}
              </span>
            )}
          </div>

          {scrim.notes && <p className="mt-2 line-clamp-2 text-sm text-muted">{scrim.notes}</p>}

          {action && <div className="mt-3 flex flex-wrap gap-2">{action}</div>}
        </div>
      </div>
      {footer && <div className="border-t border-line bg-surface-2/40 px-4 py-3">{footer}</div>}
    </Card>
  );
}
