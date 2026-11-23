"use client";

import { useMemo, useState } from "react";
import { Plus, Search, UsersRound } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { EmptyState, PageHeader, Tabs } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { ChipGroup, Input, Toggle } from "@/components/ui/field";
import { TeamCard } from "@/components/game/team-card";
import { RoleIcon } from "@/components/game/role-icon";
import { REGIONS, ROLES, type Region, type Role } from "@/lib/types";

export default function TeamsPage() {
  const { db, myTeams, profileById } = useApp();
  const [tab, setTab] = useState<"browse" | "mine">("browse");
  const [q, setQ] = useState("");
  const [regions, setRegions] = useState<Region[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [recruitingOnly, setRecruitingOnly] = useState(false);
  const myIds = useMemo(() => new Set(myTeams.map((t) => t.id)), [myTeams]);

  const list = useMemo(() => {
    const source = tab === "mine" ? myTeams : db.teams;
    const query = q.trim().toLowerCase();
    return source
      .filter((t) => !query || `${t.name} ${t.tag}`.toLowerCase().includes(query))
      .filter((t) => !regions.length || regions.includes(t.region))
      .filter((t) => !roles.length || t.openRoles.some((r) => roles.includes(r)))
      .filter((t) => !recruitingOnly || t.recruiting)
      .sort((a, b) => Number(b.recruiting) - Number(a.recruiting) || b.record.wins - a.record.wins);
  }, [tab, myTeams, db.teams, q, regions, roles, recruitingOnly]);

  return (
    <>
      <PageHeader
        eyebrow="Rosters"
        title="Teams"
        description="Browse rosters that are recruiting, or build your own and start filling roles."
        actions={
          <ButtonLink href="/teams/new">
            <Plus className="size-4" /> Create team
          </ButtonLink>
        }
      />

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "browse", label: "Browse", count: db.teams.length },
            { value: "mine", label: "My teams", count: myTeams.length },
          ]}
        />
        <div className="w-full lg:max-w-xs">
          <Input icon={<Search className="size-4" />} placeholder="Search team or tag…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 xl:flex-row xl:items-center xl:gap-8">
        <ChipGroup options={REGIONS} value={regions} onChange={setRegions} size="sm" />
        <div className="hidden h-6 w-px bg-line xl:block" />
        <ChipGroup
          options={ROLES}
          value={roles}
          onChange={setRoles}
          size="sm"
          render={(r) => (
            <>
              <RoleIcon role={r} className="size-3" />
              Needs {r}
            </>
          )}
        />
        <div className="xl:ml-auto">
          <Toggle checked={recruitingOnly} onChange={setRecruitingOnly} label="Recruiting only" />
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={<UsersRound className="size-5" />}
          title={tab === "mine" ? "No teams yet" : "No teams match"}
          description={tab === "mine" ? "Create a team or apply to one that's recruiting." : "Try clearing a filter."}
          action={tab === "mine" ? <ButtonLink href="/teams/new">Create team</ButtonLink> : undefined}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {list.map((t, i) => (
            <div key={t.id} className="min-w-0 animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
              <TeamCard team={t} profiles={profileById} mine={myIds.has(t.id)} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
