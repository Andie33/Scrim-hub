"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, UserX, X } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { PageHeader, EmptyState } from "@/components/ui/misc";
import { ChipGroup, Input, Label, Select, Toggle } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { PlayerCard } from "@/components/game/player-card";
import { InvitePlayerModal } from "@/components/game/action-modals";
import { RoleIcon } from "@/components/game/role-icon";
import { DAYS, RANKS, REGIONS, ROLES, type Day, type Profile, type Rank, type Region, type Role } from "@/lib/types";
import { cn, rankIndex, rankScore } from "@/lib/utils";

type Sort = "rank" | "newest" | "name";

interface Filters {
  q: string;
  minRank: Rank;
  maxRank: Rank;
  regions: Region[];
  roles: Role[];
  days: Day[];
  lftOnly: boolean;
}

const DEFAULTS: Filters = { q: "", minRank: "Iron", maxRank: "Radiant", regions: [], roles: [], days: [], lftOnly: false };

export default function FindPlayersPage() {
  const { db, me } = useApp();
  const [f, setF] = useState<Filters>(DEFAULTS);
  const [sort, setSort] = useState<Sort>("rank");
  const [showFilters, setShowFilters] = useState(false);
  const [invitee, setInvitee] = useState<Profile | null>(null);
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((prev) => ({ ...prev, [k]: v }));

  const teamOf = useMemo(() => {
    const m = new Map<string, string>();
    db.teams.forEach((t) => t.members.forEach((mem) => !m.has(mem.profileId) && m.set(mem.profileId, t.name)));
    return m;
  }, [db.teams]);

  const results = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const out = db.profiles.filter((p) => {
      if (q && !`${p.displayName} ${p.riotId} ${p.agents.join(" ")}`.toLowerCase().includes(q)) return false;
      const ri = rankIndex(p.rank);
      if (ri < rankIndex(f.minRank) || ri > rankIndex(f.maxRank)) return false;
      if (f.regions.length && !f.regions.includes(p.region)) return false;
      if (f.roles.length && !p.roles.some((r) => f.roles.includes(r))) return false;
      if (f.days.length && !f.days.every((d) => p.availability.days.includes(d))) return false;
      if (f.lftOnly && !p.lookingForTeam) return false;
      return true;
    });
    return out.sort((a, b) =>
      sort === "rank" ? rankScore(b) - rankScore(a) : sort === "newest" ? b.createdAt.localeCompare(a.createdAt) : a.displayName.localeCompare(b.displayName),
    );
  }, [db.profiles, f, sort]);

  const activeCount =
    (f.minRank !== "Iron" || f.maxRank !== "Radiant" ? 1 : 0) + f.regions.length + f.roles.length + f.days.length + (f.lftOnly ? 1 : 0);

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <Label>Rank range</Label>
        <div className="grid grid-cols-2 gap-2">
          <Select value={f.minRank} onChange={(e) => set("minRank", e.target.value as Rank)} aria-label="Minimum rank">
            {RANKS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </Select>
          <Select value={f.maxRank} onChange={(e) => set("maxRank", e.target.value as Rank)} aria-label="Maximum rank">
            {RANKS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </Select>
        </div>
      </div>
      <div>
        <Label>Region</Label>
        <ChipGroup options={REGIONS} value={f.regions} onChange={(v) => set("regions", v)} size="sm" />
      </div>
      <div>
        <Label>Role</Label>
        <ChipGroup
          options={ROLES}
          value={f.roles}
          onChange={(v) => set("roles", v)}
          size="sm"
          render={(r) => (
            <>
              <RoleIcon role={r} className="size-3" />
              {r}
            </>
          )}
        />
      </div>
      <div>
        <Label hint="Plays on all selected">Availability</Label>
        <ChipGroup options={DAYS} value={f.days} onChange={(v) => set("days", v)} size="sm" />
      </div>
      <Toggle checked={f.lftOnly} onChange={(v) => set("lftOnly", v)} label="Looking for team only" />
      {activeCount > 0 && (
        <button onClick={() => setF({ ...DEFAULTS, q: f.q })} className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-accent cursor-pointer">
          <X className="size-3.5" /> Clear filters
        </button>
      )}
    </div>
  );

  return (
    <>
      <PageHeader eyebrow="Scout" title="Find players" description="Search the player base by rank, region, role and when they actually play." />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <Input
            icon={<Search className="size-4" />}
            placeholder="Search name, Riot ID or agent…"
            value={f.q}
            onChange={(e) => set("q", e.target.value)}
            className="h-11"
          />
        </div>
        <div className="flex gap-2">
          <Select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 min-w-40" aria-label="Sort">
            <option value="rank">Highest rank</option>
            <option value="newest">Newest</option>
            <option value="name">Name A–Z</option>
          </Select>
          <Button variant="secondary" className="h-11 lg:hidden" onClick={() => setShowFilters((s) => !s)}>
            <SlidersHorizontal className="size-4" /> Filters {activeCount > 0 && `(${activeCount})`}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        <aside className={cn("lg:block", showFilters ? "block" : "hidden")}>
          <div className="rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-24">{filterPanel}</div>
        </aside>

        <div>
          <p className="mb-4 font-mono text-xs uppercase tracking-wider text-faint">
            <span className="text-accent">{results.length}</span> players found
          </p>
          {results.length === 0 ? (
            <EmptyState
              icon={<UserX className="size-5" />}
              title="No players match"
              description="Try widening the rank range or removing a filter."
              action={
                <Button variant="outline" onClick={() => setF(DEFAULTS)}>
                  Reset filters
                </Button>
              }
            />
          ) : (
            <motion.div layout className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {results.map((p) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PlayerCard
                      player={p}
                      isMe={p.id === me?.id}
                      teamName={teamOf.get(p.id)}
                      onInvite={() => setInvitee(p)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>

      <InvitePlayerModal player={invitee} open={!!invitee} onClose={() => setInvitee(null)} />
    </>
  );
}
