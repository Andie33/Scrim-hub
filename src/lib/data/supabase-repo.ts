import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Activity,
  Database,
  Invitation,
  Profile,
  ProfileInput,
  Role,
  ScrimPost,
  ScrimRequest,
  Team,
} from "../types";
import type { NewInvitation, NewScrim, NewTeam, Repo, TeamPatch } from "./repo";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

const toProfile = (r: Row): Profile => ({
  id: r.id,
  displayName: r.display_name,
  riotId: r.riot_id,
  rank: r.rank,
  rankTier: r.rank_tier,
  region: r.region,
  roles: r.roles ?? [],
  agents: r.agents ?? [],
  availability: r.availability,
  bio: r.bio ?? "",
  lookingForTeam: r.looking_for_team,
  hue: r.hue ?? 0,
  stats: r.stats ?? { winRate: 50, kd: 1, hsPercent: 20, acs: 200 },
  createdAt: r.created_at,
});

const fromProfileInput = (p: Partial<ProfileInput>): Row => {
  const out: Row = {};
  if (p.displayName !== undefined) out.display_name = p.displayName;
  if (p.riotId !== undefined) out.riot_id = p.riotId;
  if (p.rank !== undefined) out.rank = p.rank;
  if (p.rankTier !== undefined) out.rank_tier = p.rankTier;
  if (p.region !== undefined) out.region = p.region;
  if (p.roles !== undefined) out.roles = p.roles;
  if (p.agents !== undefined) out.agents = p.agents;
  if (p.availability !== undefined) out.availability = p.availability;
  if (p.bio !== undefined) out.bio = p.bio;
  if (p.lookingForTeam !== undefined) out.looking_for_team = p.lookingForTeam;
  return out;
};

const fromTeamPatch = (p: TeamPatch): Row => {
  const out: Row = {};
  if (p.name !== undefined) out.name = p.name;
  if (p.tag !== undefined) out.tag = p.tag.toUpperCase();
  if (p.region !== undefined) out.region = p.region;
  if (p.description !== undefined) out.description = p.description;
  if (p.recruiting !== undefined) out.recruiting = p.recruiting;
  if (p.openRoles !== undefined) out.open_roles = p.openRoles;
  if (p.minRank !== undefined) out.min_rank = p.minRank;
  return out;
};

/** Turn Postgres constraint errors into the same messages demo mode shows. */
const FRIENDLY: [RegExp, string][] = [
  [/teams_tag_key/, "That team tag is already taken"],
  [/profiles_riot_id_key/, "That Riot ID is already registered"],
  [/invitations_one_pending/, "An invite or application is already pending for this player"],
  [/scrim_requests_one_pending/, "You already requested this scrim"],
  [/team_members_pkey/, "Player is already on this team"],
  [/teams_tag_check/, "Tags are 2–5 letters or numbers"],
  [/row-level security|permission denied/, "You don't have permission to do that"],
];

export function friendlyError(message: string) {
  return FRIENDLY.find(([re]) => re.test(message))?.[1] ?? message;
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(friendlyError(res.error.message));
  return res.data;
}

/** Production repository backed by Supabase Postgres + RLS (see supabase/schema.sql). */
export class SupabaseRepo implements Repo {
  constructor(private sb: SupabaseClient) {}

  async load(): Promise<Database> {
    const [profiles, teams, members, invitations, scrims, requests, activity] = await Promise.all([
      this.sb.from("profiles").select("*"),
      this.sb.from("teams").select("*"),
      this.sb.from("team_members").select("*"),
      this.sb.from("invitations").select("*").order("created_at", { ascending: false }),
      this.sb.from("scrims").select("*").order("scheduled_at"),
      this.sb.from("scrim_requests").select("*").order("created_at", { ascending: false }),
      this.sb.from("activity").select("*").order("created_at", { ascending: false }).limit(60),
    ]);
    const memberRows = check(members) as Row[];
    return {
      profiles: (check(profiles) as Row[]).map(toProfile),
      teams: (check(teams) as Row[]).map(
        (r): Team => ({
          id: r.id,
          name: r.name,
          tag: r.tag,
          region: r.region,
          description: r.description ?? "",
          ownerId: r.owner_id,
          recruiting: r.recruiting,
          openRoles: r.open_roles ?? [],
          minRank: r.min_rank,
          record: { wins: r.wins ?? 0, losses: r.losses ?? 0 },
          hue: r.hue ?? 0,
          createdAt: r.created_at,
          members: memberRows
            .filter((m) => m.team_id === r.id)
            .map((m) => ({ profileId: m.profile_id, role: m.role, isCaptain: m.is_captain, joinedAt: m.joined_at })),
        }),
      ),
      invitations: (check(invitations) as Row[]).map(
        (r): Invitation => ({
          id: r.id,
          teamId: r.team_id,
          profileId: r.profile_id,
          kind: r.kind,
          role: r.role,
          message: r.message ?? "",
          status: r.status,
          createdAt: r.created_at,
        }),
      ),
      scrims: (check(scrims) as Row[]).map(
        (r): ScrimPost => ({
          id: r.id,
          teamId: r.team_id,
          createdBy: r.created_by,
          scheduledAt: r.scheduled_at,
          format: r.format,
          maps: r.maps ?? [],
          region: r.region,
          minRank: r.min_rank,
          maxRank: r.max_rank,
          notes: r.notes ?? "",
          status: r.status,
          opponentTeamId: r.opponent_team_id,
          createdAt: r.created_at,
        }),
      ),
      scrimRequests: (check(requests) as Row[]).map(
        (r): ScrimRequest => ({
          id: r.id,
          postId: r.scrim_id,
          teamId: r.team_id,
          message: r.message ?? "",
          status: r.status,
          createdAt: r.created_at,
        }),
      ),
      activity: (check(activity) as Row[]).map(
        (r): Activity => ({ id: r.id, kind: r.kind, actorId: r.actor_id, teamId: r.team_id, text: r.text, createdAt: r.created_at }),
      ),
    };
  }

  private async log(a: Omit<Activity, "id" | "createdAt">) {
    // Activity is best-effort; never fail the main action because of it.
    await this.sb.from("activity").insert({ kind: a.kind, actor_id: a.actorId, team_id: a.teamId, text: a.text });
  }

  async createProfile(id: string, input: ProfileInput) {
    check(await this.sb.from("profiles").upsert({ id, ...fromProfileInput(input) }));
  }

  async updateProfile(id: string, patch: Partial<ProfileInput>) {
    check(await this.sb.from("profiles").update(fromProfileInput(patch)).eq("id", id));
  }

  async createTeam(actorId: string, input: NewTeam) {
    const { ownerRole, ...rest } = input;
    const team = check(
      await this.sb
        .from("teams")
        .insert({ ...fromTeamPatch(rest), owner_id: actorId })
        .select("id")
        .single(),
    ) as Row;
    check(await this.sb.from("team_members").insert({ team_id: team.id, profile_id: actorId, role: ownerRole, is_captain: true }));
    await this.log({ kind: "team_created", actorId, teamId: team.id, text: `${input.name} [${input.tag.toUpperCase()}] was founded` });
    return team.id as string;
  }

  async updateTeam(_actorId: string, teamId: string, patch: TeamPatch) {
    check(await this.sb.from("teams").update(fromTeamPatch(patch)).eq("id", teamId));
  }

  async deleteTeam(_actorId: string, teamId: string) {
    check(await this.sb.from("teams").delete().eq("id", teamId));
  }

  async removeMember(_actorId: string, teamId: string, profileId: string) {
    check(await this.sb.from("team_members").delete().eq("team_id", teamId).eq("profile_id", profileId));
  }

  async setMemberRole(_actorId: string, teamId: string, profileId: string, role: Role) {
    check(await this.sb.from("team_members").update({ role }).eq("team_id", teamId).eq("profile_id", profileId));
  }

  async sendInvitation(actorId: string, input: NewInvitation) {
    check(
      await this.sb.from("invitations").insert({
        team_id: input.teamId,
        profile_id: input.profileId,
        kind: input.kind,
        role: input.role,
        message: input.message,
      }),
    );
    if (input.kind === "invite") {
      await this.log({ kind: "invite_sent", actorId, teamId: input.teamId, text: `A new ${input.role} was invited to trial` });
    }
  }

  async respondInvitation(_actorId: string, invitationId: string, accept: boolean) {
    check(await this.sb.rpc("respond_invitation", { inv_id: invitationId, accept }));
  }

  async cancelInvitation(_actorId: string, invitationId: string) {
    check(await this.sb.from("invitations").delete().eq("id", invitationId));
  }

  async createScrim(actorId: string, input: NewScrim) {
    const row = check(
      await this.sb
        .from("scrims")
        .insert({
          team_id: input.teamId,
          created_by: actorId,
          scheduled_at: input.scheduledAt,
          format: input.format,
          maps: input.maps,
          region: input.region,
          min_rank: input.minRank,
          max_rank: input.maxRank,
          notes: input.notes,
        })
        .select("id")
        .single(),
    ) as Row;
    await this.log({ kind: "scrim_posted", actorId, teamId: input.teamId, text: `A ${input.format} scrim was posted` });
    return row.id as string;
  }

  async cancelScrim(_actorId: string, scrimId: string) {
    check(await this.sb.from("scrims").update({ status: "cancelled" }).eq("id", scrimId));
  }

  async requestScrim(_actorId: string, scrimId: string, teamId: string, message: string) {
    check(await this.sb.from("scrim_requests").insert({ scrim_id: scrimId, team_id: teamId, message }));
  }

  async respondScrimRequest(_actorId: string, requestId: string, accept: boolean) {
    check(await this.sb.rpc("respond_scrim_request", { req_id: requestId, accept }));
  }
}
