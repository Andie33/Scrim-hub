"use client";

import { AGENTS, DAYS, RANKS, REGIONS, ROLES, type Day, type ProfileInput, type Rank, type Region, type Role } from "@/lib/types";
import { ChipGroup, FieldError, Input, Label, Select, Textarea, Toggle } from "../ui/field";
import { RoleIcon } from "./role-icon";
import { RankEmblem, RANK_COLORS } from "./rank-badge";
import { cn, isValidRiotId } from "@/lib/utils";

export type ProfileDraft = Omit<ProfileInput, "displayName"> & { displayName: string };

export function defaultDraft(displayName = ""): ProfileDraft {
  return {
    displayName,
    riotId: "",
    rank: "Gold",
    rankTier: 1,
    region: "NA",
    roles: [],
    agents: [],
    availability: {
      days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      from: "19:00",
      to: "23:00",
      timezone: typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC",
    },
    bio: "",
    lookingForTeam: true,
  };
}

export function validateDraft(d: ProfileDraft) {
  const errors: Partial<Record<keyof ProfileDraft, string>> = {};
  if (d.displayName.trim().length < 2) errors.displayName = "At least 2 characters.";
  if (!isValidRiotId(d.riotId)) errors.riotId = "Use the format Name#TAG (e.g. Toofan#0001).";
  if (!d.roles.length) errors.roles = "Pick at least one role.";
  if (!d.availability.days.length) errors.availability = "Pick at least one day.";
  return errors;
}

/** Shared player-profile form fields, used by sign-up and profile editing. */
export function ProfileFields({
  draft,
  onChange,
  errors = {},
  showDisplayName = true,
}: {
  draft: ProfileDraft;
  onChange: (d: ProfileDraft) => void;
  errors?: Partial<Record<keyof ProfileDraft, string>>;
  showDisplayName?: boolean;
}) {
  const set = <K extends keyof ProfileDraft>(k: K, v: ProfileDraft[K]) => onChange({ ...draft, [k]: v });
  const agentPool = draft.roles.length
    ? Array.from(new Set(draft.roles.flatMap((r) => (r === "Flex" ? Object.values(AGENTS).flat() : AGENTS[r]))))
    : Object.values(AGENTS).flat();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {showDisplayName && (
          <div>
            <Label htmlFor="displayName">Display name</Label>
            <Input id="displayName" value={draft.displayName} maxLength={24} onChange={(e) => set("displayName", e.target.value)} />
            <FieldError>{errors.displayName}</FieldError>
          </div>
        )}
        <div>
          <Label htmlFor="riotId" hint="Name#TAG">
            Riot ID
          </Label>
          <Input id="riotId" placeholder="Toofan#0001" value={draft.riotId} onChange={(e) => set("riotId", e.target.value)} className="font-mono" />
          <FieldError>{errors.riotId}</FieldError>
        </div>
        <div>
          <Label htmlFor="region">Region</Label>
          <Select id="region" value={draft.region} onChange={(e) => set("region", e.target.value as Region)}>
            {REGIONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </Select>
        </div>
      </div>

      <div>
        <Label>Current rank</Label>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-9">
          {RANKS.map((r) => {
            const active = draft.rank === r;
            return (
              <button
                type="button"
                key={r}
                onClick={() => onChange({ ...draft, rank: r, rankTier: r === "Radiant" ? null : draft.rankTier ?? 1 })}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg border px-1 py-2 transition-all cursor-pointer",
                  active ? "bg-surface-3" : "border-line bg-surface-2 opacity-70 hover:opacity-100",
                )}
                style={active ? { borderColor: RANK_COLORS[r], boxShadow: `0 0 20px -6px ${RANK_COLORS[r]}` } : undefined}
              >
                <RankEmblem rank={r as Rank} tier={3} size={22} />
                <span className="text-[10px] font-semibold uppercase tracking-wide">{r}</span>
              </button>
            );
          })}
        </div>
        {draft.rank !== "Radiant" && (
          <div className="mt-2 flex gap-2">
            {([1, 2, 3] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => set("rankTier", t)}
                className={cn(
                  "h-8 w-12 rounded-md border font-display text-sm font-bold transition-colors cursor-pointer",
                  draft.rankTier === t ? "border-accent bg-accent/15 text-white" : "border-line bg-surface-2 text-muted hover:text-fg",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <Label hint="First pick = main role">Roles</Label>
        <ChipGroup
          options={ROLES}
          value={draft.roles}
          onChange={(v) => set("roles", v as Role[])}
          max={3}
          render={(r) => (
            <>
              <RoleIcon role={r} className="size-3.5" />
              {r}
            </>
          )}
        />
        <FieldError>{errors.roles}</FieldError>
      </div>

      <div>
        <Label hint={`${draft.agents.length}/5`}>Preferred agents</Label>
        <ChipGroup options={agentPool} value={draft.agents} onChange={(v) => set("agents", v)} max={5} size="sm" />
      </div>

      <div>
        <Label>Availability</Label>
        <ChipGroup
          options={DAYS}
          value={draft.availability.days}
          onChange={(v) => set("availability", { ...draft.availability, days: DAYS.filter((d) => v.includes(d)) as Day[] })}
          size="sm"
        />
        <div className="mt-3 grid grid-cols-2 gap-3 sm:max-w-sm">
          <Input type="time" aria-label="From" value={draft.availability.from} onChange={(e) => set("availability", { ...draft.availability, from: e.target.value })} />
          <Input type="time" aria-label="To" value={draft.availability.to} onChange={(e) => set("availability", { ...draft.availability, to: e.target.value })} />
        </div>
        <p className="mt-1.5 font-mono text-[11px] text-faint">Timezone: {draft.availability.timezone}</p>
        <FieldError>{errors.availability}</FieldError>
      </div>

      <div>
        <Label hint={`${draft.bio.length}/240`}>Bio</Label>
        <Textarea value={draft.bio} maxLength={240} placeholder="Playstyle, experience, what you're looking for…" onChange={(e) => set("bio", e.target.value)} />
      </div>

      <Toggle checked={draft.lookingForTeam} onChange={(v) => set("lookingForTeam", v)} label="I'm looking for a team (show me as LFT)" />
    </div>
  );
}
