import { createSampleDatabase } from "../sample-data";
import type { Activity, Database, ProfileInput } from "../types";
import { uid } from "../utils";
import type { NewInvitation, NewScrim, NewTeam, Repo, TeamPatch } from "./repo";

const KEY = "scrimhub:db:v1";

const TABLES = ["profiles", "teams", "invitations", "scrims", "scrimRequests", "activity"] as const;

/** Guard against corrupted or outdated localStorage payloads. */
function isDatabase(v: unknown): v is Database {
  return !!v && typeof v === "object" && TABLES.every((k) => Array.isArray((v as Record<string, unknown>)[k]));
}

function hueFrom(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) % 360;
  return h;
}

/** Demo-mode repository: sample data persisted to localStorage. */
export class LocalRepo implements Repo {
  private db: Database | null = null;

  private read(): Database {
    if (this.db) return this.db;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Database;
        if (isDatabase(parsed)) {
          this.db = parsed;
          return this.db;
        }
      }
    } catch {
      /* storage unavailable — fall through to fresh seed */
    }
    this.db = createSampleDatabase();
    this.save();
    return this.db;
  }

  private save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.db));
    } catch {
      /* ignore quota / private mode */
    }
  }

  private mutate(fn: (db: Database) => void) {
    const db = structuredClone(this.read());
    fn(db);
    this.db = db;
    this.save();
  }

  private log(db: Database, a: Omit<Activity, "id" | "createdAt">) {
    db.activity.unshift({ ...a, id: uid("a"), createdAt: new Date().toISOString() });
    db.activity = db.activity.slice(0, 60);
  }

  private assertCaptain(db: Database, actorId: string, teamId: string) {
    const team = db.teams.find((t) => t.id === teamId);
    if (!team) throw new Error("Team not found");
    const isCap = team.ownerId === actorId || team.members.some((m) => m.profileId === actorId && m.isCaptain);
    if (!isCap) throw new Error("Only team captains can do that");
    return team;
  }

  /**
   * Restore the sample data. Profiles created through sign-up are kept so
   * local accounts keep working after a reset.
   */
  static reset() {
    try {
      const fresh = createSampleDatabase();
      const sampleIds = new Set(fresh.profiles.map((p) => p.id));
      const raw = localStorage.getItem(KEY);
      const old = raw ? (JSON.parse(raw) as unknown) : null;
      if (isDatabase(old)) fresh.profiles.push(...old.profiles.filter((p) => !sampleIds.has(p.id)));
      localStorage.setItem(KEY, JSON.stringify(fresh));
    } catch {
      try {
        localStorage.removeItem(KEY);
      } catch {
        /* storage unavailable */
      }
    }
  }

  async load() {
    return structuredClone(this.read());
  }

  async createProfile(id: string, input: ProfileInput) {
    this.mutate((db) => {
      db.profiles.push({
        ...input,
        id,
        hue: hueFrom(id),
        stats: { winRate: 50, kd: 1, hsPercent: 20, acs: 200 },
        createdAt: new Date().toISOString(),
      });
    });
  }

  async updateProfile(id: string, patch: Partial<ProfileInput>) {
    this.mutate((db) => {
      const p = db.profiles.find((x) => x.id === id);
      if (!p) throw new Error("Profile not found");
      if (patch.riotId && db.profiles.some((x) => x.id !== id && x.riotId.toLowerCase() === patch.riotId!.toLowerCase()))
        throw new Error("That Riot ID is already registered");
      Object.assign(p, patch);
    });
  }

  async createTeam(actorId: string, input: NewTeam) {
    const id = uid("t");
    this.mutate((db) => {
      if (db.teams.some((t) => t.tag.toUpperCase() === input.tag.toUpperCase()))
        throw new Error(`Tag [${input.tag}] is already taken`);
      const { ownerRole, ...rest } = input;
      const now = new Date().toISOString();
      db.teams.push({
        ...rest,
        tag: rest.tag.toUpperCase(),
        id,
        ownerId: actorId,
        members: [{ profileId: actorId, role: ownerRole, isCaptain: true, joinedAt: now }],
        record: { wins: 0, losses: 0 },
        hue: hueFrom(input.name),
        createdAt: now,
      });
      this.log(db, { kind: "team_created", actorId, teamId: id, text: `${input.name} [${rest.tag.toUpperCase()}] was founded` });
    });
    return id;
  }

  async updateTeam(actorId: string, teamId: string, patch: TeamPatch) {
    this.mutate((db) => {
      const team = this.assertCaptain(db, actorId, teamId);
      Object.assign(team, patch);
    });
  }

  async deleteTeam(actorId: string, teamId: string) {
    this.mutate((db) => {
      const team = this.assertCaptain(db, actorId, teamId);
      if (team.ownerId !== actorId) throw new Error("Only the owner can disband the team");
      db.teams = db.teams.filter((t) => t.id !== teamId);
      db.invitations = db.invitations.filter((i) => i.teamId !== teamId);
      const scrimIds = new Set(db.scrims.filter((s) => s.teamId === teamId).map((s) => s.id));
      db.scrims = db.scrims.filter((s) => !scrimIds.has(s.id));
      db.scrimRequests = db.scrimRequests.filter((r) => !scrimIds.has(r.postId) && r.teamId !== teamId);
    });
  }

  async removeMember(actorId: string, teamId: string, profileId: string) {
    this.mutate((db) => {
      const team = db.teams.find((t) => t.id === teamId);
      if (!team) throw new Error("Team not found");
      if (actorId !== profileId) this.assertCaptain(db, actorId, teamId);
      if (team.ownerId === profileId) throw new Error("The owner can't leave — disband or transfer the team first");
      team.members = team.members.filter((m) => m.profileId !== profileId);
    });
  }

  async setMemberRole(actorId: string, teamId: string, profileId: string, role: NewTeam["ownerRole"]) {
    this.mutate((db) => {
      const team = this.assertCaptain(db, actorId, teamId);
      const member = team.members.find((m) => m.profileId === profileId);
      if (member) member.role = role;
    });
  }

  async sendInvitation(actorId: string, input: NewInvitation) {
    this.mutate((db) => {
      const team = db.teams.find((t) => t.id === input.teamId);
      if (!team) throw new Error("Team not found");
      if (input.kind === "invite") this.assertCaptain(db, actorId, input.teamId);
      else if (input.profileId !== actorId) throw new Error("You can only apply for yourself");
      if (team.members.some((m) => m.profileId === input.profileId)) throw new Error("Player is already on this team");
      if (team.members.length >= 7) throw new Error("Roster is full (max 7 incl. subs)");
      const dup = db.invitations.find(
        (i) => i.teamId === input.teamId && i.profileId === input.profileId && i.status === "pending",
      );
      if (dup) throw new Error(dup.kind === "invite" ? "An invite is already pending" : "An application is already pending");
      db.invitations.unshift({ ...input, id: uid("i"), status: "pending", createdAt: new Date().toISOString() });
      if (input.kind === "invite") {
        const p = db.profiles.find((x) => x.id === input.profileId);
        this.log(db, { kind: "invite_sent", actorId, teamId: team.id, text: `${team.name} invited ${p?.displayName ?? "a player"} to trial as ${input.role}` });
      }
    });
  }

  async respondInvitation(actorId: string, invitationId: string, accept: boolean) {
    this.mutate((db) => {
      const inv = db.invitations.find((i) => i.id === invitationId);
      if (!inv || inv.status !== "pending") throw new Error("Invitation is no longer pending");
      // Invites are answered by the player; applications by a team captain.
      if (inv.kind === "invite" && inv.profileId !== actorId) throw new Error("Not your invitation");
      if (inv.kind === "application") this.assertCaptain(db, actorId, inv.teamId);
      inv.status = accept ? "accepted" : "declined";
      if (!accept) return;
      const team = db.teams.find((t) => t.id === inv.teamId)!;
      if (team.members.length >= 7) throw new Error("Roster is full");
      if (!team.members.some((m) => m.profileId === inv.profileId)) {
        team.members.push({ profileId: inv.profileId, role: inv.role, isCaptain: false, joinedAt: new Date().toISOString() });
      }
      team.openRoles = team.openRoles.filter((r) => r !== inv.role);
      const p = db.profiles.find((x) => x.id === inv.profileId);
      if (p) p.lookingForTeam = false;
      this.log(db, { kind: "member_joined", actorId: inv.profileId, teamId: team.id, text: `${p?.displayName ?? "A player"} joined ${team.name} as ${inv.role}` });
    });
  }

  async cancelInvitation(actorId: string, invitationId: string) {
    this.mutate((db) => {
      const inv = db.invitations.find((i) => i.id === invitationId);
      if (!inv) return;
      if (inv.kind === "invite") this.assertCaptain(db, actorId, inv.teamId);
      else if (inv.profileId !== actorId) throw new Error("Not your application");
      db.invitations = db.invitations.filter((i) => i.id !== invitationId);
    });
  }

  async createScrim(actorId: string, input: NewScrim) {
    const id = uid("s");
    this.mutate((db) => {
      const team = this.assertCaptain(db, actorId, input.teamId);
      db.scrims.unshift({ ...input, id, createdBy: actorId, status: "open", opponentTeamId: null, createdAt: new Date().toISOString() });
      this.log(db, { kind: "scrim_posted", actorId, teamId: team.id, text: `${team.name} posted a ${input.format} scrim${input.maps.length ? ` on ${input.maps.join(", ")}` : ""}` });
    });
    return id;
  }

  async cancelScrim(actorId: string, scrimId: string) {
    this.mutate((db) => {
      const s = db.scrims.find((x) => x.id === scrimId);
      if (!s) return;
      this.assertCaptain(db, actorId, s.teamId);
      s.status = "cancelled";
      db.scrimRequests.forEach((r) => {
        if (r.postId === scrimId && r.status === "pending") r.status = "declined";
      });
    });
  }

  async requestScrim(actorId: string, scrimId: string, teamId: string, message: string) {
    this.mutate((db) => {
      const s = db.scrims.find((x) => x.id === scrimId);
      if (!s || s.status !== "open") throw new Error("This scrim is no longer open");
      if (s.teamId === teamId) throw new Error("You can't scrim your own team");
      this.assertCaptain(db, actorId, teamId);
      if (db.scrimRequests.some((r) => r.postId === scrimId && r.teamId === teamId && r.status === "pending"))
        throw new Error("You already requested this scrim");
      db.scrimRequests.unshift({ id: uid("sr"), postId: scrimId, teamId, message, status: "pending", createdAt: new Date().toISOString() });
    });
  }

  async respondScrimRequest(actorId: string, requestId: string, accept: boolean) {
    this.mutate((db) => {
      const req = db.scrimRequests.find((r) => r.id === requestId);
      if (!req || req.status !== "pending") throw new Error("Request is no longer pending");
      const s = db.scrims.find((x) => x.id === req.postId)!;
      const host = this.assertCaptain(db, actorId, s.teamId);
      req.status = accept ? "accepted" : "declined";
      if (!accept) return;
      s.status = "scheduled";
      s.opponentTeamId = req.teamId;
      db.scrimRequests.forEach((r) => {
        if (r.postId === s.id && r.id !== req.id && r.status === "pending") r.status = "declined";
      });
      const opp = db.teams.find((t) => t.id === req.teamId);
      this.log(db, { kind: "scrim_scheduled", actorId, teamId: host.id, text: `${host.name} locked in a ${s.format} vs ${opp?.name ?? "an opponent"}` });
    });
  }
}
