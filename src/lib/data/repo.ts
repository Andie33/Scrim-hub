import type {
  Database,
  Invitation,
  Profile,
  ProfileInput,
  Role,
  ScrimPost,
  Team,
} from "../types";

export type NewTeam = Pick<
  Team,
  "name" | "tag" | "region" | "description" | "recruiting" | "openRoles" | "minRank"
> & { ownerRole: Role };

export type TeamPatch = Partial<
  Pick<Team, "name" | "tag" | "region" | "description" | "recruiting" | "openRoles" | "minRank">
>;

export type NewInvitation = Pick<Invitation, "teamId" | "profileId" | "kind" | "role" | "message">;

export type NewScrim = Pick<
  ScrimPost,
  "teamId" | "scheduledAt" | "format" | "maps" | "region" | "minRank" | "maxRank" | "notes"
>;

/**
 * Storage-agnostic data access. `LocalRepo` powers demo mode (sample data in
 * localStorage); `SupabaseRepo` talks to Postgres via Supabase. The UI only
 * depends on this interface.
 */
export interface Repo {
  load(): Promise<Database>;
  createProfile(id: string, input: ProfileInput): Promise<void>;
  updateProfile(id: string, patch: Partial<ProfileInput>): Promise<void>;

  createTeam(actorId: string, input: NewTeam): Promise<string>;
  updateTeam(actorId: string, teamId: string, patch: TeamPatch): Promise<void>;
  deleteTeam(actorId: string, teamId: string): Promise<void>;
  removeMember(actorId: string, teamId: string, profileId: string): Promise<void>;
  setMemberRole(actorId: string, teamId: string, profileId: string, role: Role): Promise<void>;

  sendInvitation(actorId: string, input: NewInvitation): Promise<void>;
  respondInvitation(actorId: string, invitationId: string, accept: boolean): Promise<void>;
  cancelInvitation(actorId: string, invitationId: string): Promise<void>;

  createScrim(actorId: string, input: NewScrim): Promise<string>;
  cancelScrim(actorId: string, scrimId: string): Promise<void>;
  requestScrim(actorId: string, scrimId: string, teamId: string, message: string): Promise<void>;
  respondScrimRequest(actorId: string, requestId: string, accept: boolean): Promise<void>;
}

export type { Profile };
