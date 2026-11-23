"use client";

import { useEffect, useState } from "react";
import { useApp } from "../providers/app-provider";
import { Modal } from "../ui/modal";
import { Button, ButtonLink } from "../ui/button";
import { ChipGroup, FieldError, Input, Label, Select, Textarea } from "../ui/field";
import { MAPS, RANKS, REGIONS, ROLES, SCRIM_FORMATS, type Profile, type Rank, type Region, type Role, type ScrimFormat, type Team } from "@/lib/types";
import { rankIndex } from "@/lib/utils";
import { TeamLogo } from "./avatar";

function NeedCaptain({ onClose }: { onClose: () => void }) {
  return (
    <div className="text-center">
      <p className="text-muted">You need to captain a team to do this.</p>
      <div className="mt-5 flex justify-center gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <ButtonLink href="/teams/new">Create a team</ButtonLink>
      </div>
    </div>
  );
}

export function InvitePlayerModal({
  player,
  open,
  onClose,
  defaultTeamId,
}: {
  player: Profile | null;
  open: boolean;
  onClose: () => void;
  defaultTeamId?: string;
}) {
  const { captainTeams, sendInvitation } = useApp();
  const [teamId, setTeamId] = useState("");
  const [role, setRole] = useState<Role>("Flex");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open || !player) return;
    const t =
      captainTeams.find((t) => t.id === defaultTeamId) ??
      captainTeams.find((t) => t.openRoles.some((r) => player.roles.includes(r))) ??
      captainTeams[0];
    setTeamId(t?.id ?? "");
    setRole(player.roles.find((r) => t?.openRoles.includes(r)) ?? player.roles[0] ?? "Flex");
    setMessage(`Hey ${player.displayName}! We like your ${player.roles[0] ?? ""} play — want to trial with us?`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, player]);

  const submit = async () => {
    if (!player || !teamId) return;
    setBusy(true);
    const ok = await sendInvitation({ teamId, profileId: player.id, kind: "invite", role, message });
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={`Invite ${player?.displayName ?? ""}`} description={player?.riotId}>
      {!captainTeams.length ? (
        <NeedCaptain onClose={onClose} />
      ) : (
        <div className="space-y-4">
          <div>
            <Label>Team</Label>
            <Select value={teamId} onChange={(e) => setTeamId(e.target.value)}>
              {captainTeams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} [{t.tag}]
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Trial role</Label>
            <ChipGroup options={ROLES} value={[role]} onChange={(v) => v.length && setRole(v[v.length - 1])} />
          </div>
          <div>
            <Label hint={`${message.length}/280`}>Message</Label>
            <Textarea value={message} maxLength={280} onChange={(e) => setMessage(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={submit} loading={busy}>
              Send invite
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

export function ApplyToTeamModal({ team, open, onClose }: { team: Team; open: boolean; onClose: () => void }) {
  const { me, sendInvitation } = useApp();
  const [role, setRole] = useState<Role>(team.openRoles[0] ?? me?.roles[0] ?? "Flex");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!me) return;
    setBusy(true);
    const ok = await sendInvitation({ teamId: team.id, profileId: me.id, kind: "application", role, message });
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={`Apply to ${team.name}`} description="Captains see your full profile with your application.">
      <div className="space-y-4">
        <div>
          <Label>Role</Label>
          <ChipGroup options={ROLES} value={[role]} onChange={(v) => v.length && setRole(v[v.length - 1])} />
          {team.openRoles.length > 0 && !team.openRoles.includes(role) && (
            <p className="mt-2 text-xs text-amber-300">Heads up: {team.name} is looking for {team.openRoles.join(", ")}.</p>
          )}
        </div>
        <div>
          <Label hint={`${message.length}/280`}>Why you?</Label>
          <Textarea
            value={message}
            maxLength={280}
            placeholder="Experience, availability, what you bring to the server…"
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={busy}>
            Send application
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function RequestScrimModal({ scrimId, hostTeam, open, onClose }: { scrimId: string | null; hostTeam?: Team; open: boolean; onClose: () => void }) {
  const { captainTeams, requestScrim } = useApp();
  const eligible = captainTeams.filter((t) => t.id !== hostTeam?.id);
  const [teamId, setTeamId] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setTeamId(eligible[0]?.id ?? "");
      setMessage("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const submit = async () => {
    if (!scrimId || !teamId) return;
    setBusy(true);
    const ok = await requestScrim(scrimId, teamId, message);
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Request scrim" description={hostTeam ? `Challenge ${hostTeam.name}` : undefined}>
      {!eligible.length ? (
        <NeedCaptain onClose={onClose} />
      ) : (
        <div className="space-y-4">
          <div>
            <Label>Play as</Label>
            <div className="grid gap-2">
              {eligible.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTeamId(t.id)}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    teamId === t.id ? "border-accent bg-accent/10" : "border-line bg-surface hover:border-line-strong"
                  }`}
                >
                  <TeamLogo tag={t.tag} hue={t.hue} size="sm" />
                  <div>
                    <p className="font-display font-bold">{t.name}</p>
                    <p className="text-xs text-faint">
                      {t.members.length} players · {t.region}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label>Message (optional)</Label>
            <Textarea value={message} maxLength={280} placeholder="Server preference, comms language, anything the host should know…" onChange={(e) => setMessage(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={submit} loading={busy}>
              Send request
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function defaultScrimTime() {
  const d = new Date(Date.now() + 86_400_000);
  d.setHours(20, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function PostScrimModal({ open, onClose, defaultTeamId }: { open: boolean; onClose: () => void; defaultTeamId?: string }) {
  const { captainTeams, createScrim } = useApp();
  const [teamId, setTeamId] = useState("");
  const [when, setWhen] = useState(defaultScrimTime);
  const [format, setFormat] = useState<ScrimFormat>("Bo3");
  const [maps, setMaps] = useState<string[]>([]);
  const [region, setRegion] = useState<Region>("NA");
  const [minRank, setMinRank] = useState<Rank>("Diamond");
  const [maxRank, setMaxRank] = useState<Rank>("Immortal");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    const t = captainTeams.find((x) => x.id === defaultTeamId) ?? captainTeams[0];
    setTeamId(t?.id ?? "");
    if (t) {
      setRegion(t.region);
      setMinRank(t.minRank);
    }
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, defaultTeamId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const date = new Date(when);
    if (Number.isNaN(date.getTime()) || date.getTime() < Date.now()) return setError("Pick a time in the future.");
    if (rankIndex(minRank) > rankIndex(maxRank)) return setError("Minimum rank can't be above maximum rank.");
    setBusy(true);
    const id = await createScrim({ teamId, scheduledAt: date.toISOString(), format, maps, region, minRank, maxRank, notes });
    setBusy(false);
    if (id) {
      onClose();
      setNotes("");
      setMaps([]);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Post a scrim" description="Teams in range can request to play you." className="sm:max-w-2xl">
      {!captainTeams.length ? (
        <NeedCaptain onClose={onClose} />
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Hosting team</Label>
              <Select value={teamId} onChange={(e) => setTeamId(e.target.value)}>
                {captainTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} [{t.tag}]
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Date & time</Label>
              <Input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} required />
            </div>
          </div>
          <div>
            <Label>Format</Label>
            <ChipGroup options={SCRIM_FORMATS} value={[format]} onChange={(v) => v.length && setFormat(v[v.length - 1])} />
          </div>
          <div>
            <Label hint={maps.length ? `${maps.length} selected` : "None = any map"}>Maps</Label>
            <ChipGroup options={MAPS} value={maps} onChange={setMaps} size="sm" max={5} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label>Region</Label>
              <Select value={region} onChange={(e) => setRegion(e.target.value as Region)}>
                {REGIONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Min rank</Label>
              <Select value={minRank} onChange={(e) => setMinRank(e.target.value as Rank)}>
                {RANKS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Max rank</Label>
              <Select value={maxRank} onChange={(e) => setMaxRank(e.target.value as Rank)}>
                {RANKS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </Select>
            </div>
          </div>
          <div>
            <Label>Notes</Label>
            <Textarea value={notes} maxLength={400} placeholder="Server, comms, what you're practicing…" onChange={(e) => setNotes(e.target.value)} />
          </div>
          <FieldError>{error}</FieldError>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              Post scrim
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
