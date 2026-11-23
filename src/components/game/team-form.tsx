"use client";

import { useState } from "react";
import { RANKS, REGIONS, ROLES, type Rank, type Region, type Role } from "@/lib/types";
import { ChipGroup, FieldError, Input, Label, Select, Textarea, Toggle } from "../ui/field";
import { Button } from "../ui/button";
import { RoleIcon } from "./role-icon";
import { TeamLogo } from "./avatar";

export interface TeamDraft {
  name: string;
  tag: string;
  region: Region;
  description: string;
  recruiting: boolean;
  openRoles: Role[];
  minRank: Rank;
  ownerRole: Role;
}

export function TeamForm({
  initial,
  submitLabel,
  onSubmit,
  showOwnerRole = true,
  onCancel,
}: {
  initial: TeamDraft;
  submitLabel: string;
  onSubmit: (d: TeamDraft) => Promise<void>;
  showOwnerRole?: boolean;
  onCancel?: () => void;
}) {
  const [d, setD] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof TeamDraft>(k: K, v: TeamDraft[K]) => setD((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (d.name.trim().length < 3) errs.name = "At least 3 characters.";
    if (!/^[A-Za-z0-9]{2,5}$/.test(d.tag)) errs.tag = "2–5 letters or numbers.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    await onSubmit({ ...d, name: d.name.trim(), tag: d.tag.toUpperCase() });
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="flex items-center gap-4 rounded-xl border border-line bg-surface-2/50 p-4">
        <TeamLogo tag={(d.tag || "TAG").toUpperCase()} hue={[...d.name].reduce((h, c) => (h * 33 + c.charCodeAt(0)) % 360, 0)} size="lg" />
        <div className="min-w-0">
          <p className="truncate font-display text-xl font-bold">{d.name || "Your team name"}</p>
          <p className="font-mono text-xs text-faint">
            [{(d.tag || "TAG").toUpperCase()}] · {d.region}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_140px_140px]">
        <div>
          <Label htmlFor="tname">Team name</Label>
          <Input id="tname" value={d.name} maxLength={32} onChange={(e) => set("name", e.target.value)} />
          <FieldError>{errors.name}</FieldError>
        </div>
        <div>
          <Label htmlFor="ttag">Tag</Label>
          <Input id="ttag" value={d.tag} maxLength={5} className="font-mono uppercase" onChange={(e) => set("tag", e.target.value.replace(/[^a-z0-9]/gi, ""))} />
          <FieldError>{errors.tag}</FieldError>
        </div>
        <div>
          <Label htmlFor="treg">Region</Label>
          <Select id="treg" value={d.region} onChange={(e) => set("region", e.target.value as Region)}>
            {REGIONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </Select>
        </div>
      </div>

      <div>
        <Label hint={`${d.description.length}/300`}>Description</Label>
        <Textarea
          value={d.description}
          maxLength={300}
          placeholder="Goals, practice schedule, comms language, what you're about…"
          onChange={(e) => set("description", e.target.value)}
        />
      </div>

      {showOwnerRole && (
        <div>
          <Label>Your role on the team</Label>
          <ChipGroup
            options={ROLES}
            value={[d.ownerRole]}
            onChange={(v) => v.length && set("ownerRole", v[v.length - 1])}
            render={(r) => (
              <>
                <RoleIcon role={r} className="size-3.5" />
                {r}
              </>
            )}
          />
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-[1fr_200px]">
        <div>
          <Label>Open roles</Label>
          <ChipGroup
            options={ROLES}
            value={d.openRoles}
            onChange={(v) => set("openRoles", v)}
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
          <Label>Minimum rank</Label>
          <Select value={d.minRank} onChange={(e) => set("minRank", e.target.value as Rank)}>
            {RANKS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </Select>
        </div>
      </div>

      <Toggle checked={d.recruiting} onChange={(v) => set("recruiting", v)} label="Open to applications" />

      <div className="flex justify-end gap-2 border-t border-line pt-6">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={busy} size="lg">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
