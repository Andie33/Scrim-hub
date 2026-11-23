export const RANKS = [
  "Iron",
  "Bronze",
  "Silver",
  "Gold",
  "Platinum",
  "Diamond",
  "Ascendant",
  "Immortal",
  "Radiant",
] as const;
export type Rank = (typeof RANKS)[number];

export const REGIONS = ["NA", "EU", "AP", "KR", "LATAM", "BR"] as const;
export type Region = (typeof REGIONS)[number];

export const ROLES = ["Duelist", "Initiator", "Controller", "Sentinel", "Flex"] as const;
export type Role = (typeof ROLES)[number];

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type Day = (typeof DAYS)[number];

export const AGENTS: Record<Exclude<Role, "Flex">, string[]> = {
  Duelist: ["Jett", "Raze", "Reyna", "Phoenix", "Neon", "Yoru", "Iso", "Waylay"],
  Initiator: ["Sova", "Skye", "Breach", "KAY/O", "Fade", "Gekko", "Tejo"],
  Controller: ["Omen", "Brimstone", "Viper", "Astra", "Harbor", "Clove"],
  Sentinel: ["Killjoy", "Cypher", "Sage", "Chamber", "Deadlock", "Vyse"],
};
export const ALL_AGENTS = Object.values(AGENTS).flat();

export const MAPS = [
  "Ascent",
  "Bind",
  "Haven",
  "Split",
  "Lotus",
  "Sunset",
  "Icebox",
  "Breeze",
  "Pearl",
  "Abyss",
  "Fracture",
  "Corrode",
] as const;

export const SCRIM_FORMATS = ["Bo1", "Bo3", "2 Maps", "24 Rounds", "Full Match"] as const;
export type ScrimFormat = (typeof SCRIM_FORMATS)[number];

export interface Availability {
  days: Day[];
  /** 24h "HH:MM" local to the player's timezone */
  from: string;
  to: string;
  timezone: string;
}

export interface PlayerStats {
  winRate: number;
  kd: number;
  hsPercent: number;
  acs: number;
}

export interface Profile {
  id: string;
  displayName: string;
  riotId: string; // Name#TAG
  rank: Rank;
  rankTier: 1 | 2 | 3 | null; // null for Radiant
  region: Region;
  roles: Role[]; // first = main role
  agents: string[];
  availability: Availability;
  bio: string;
  lookingForTeam: boolean;
  hue: number; // avatar accent
  stats: PlayerStats;
  createdAt: string;
}

export interface TeamMember {
  profileId: string;
  role: Role;
  isCaptain: boolean;
  joinedAt: string;
}

export interface Team {
  id: string;
  name: string;
  tag: string;
  region: Region;
  description: string;
  ownerId: string;
  recruiting: boolean;
  openRoles: Role[];
  minRank: Rank;
  members: TeamMember[];
  record: { wins: number; losses: number };
  hue: number;
  createdAt: string;
}

export type InvitationKind = "invite" | "application";
export type RequestStatus = "pending" | "accepted" | "declined";

export interface Invitation {
  id: string;
  teamId: string;
  profileId: string; // the player being invited / applying
  kind: InvitationKind;
  role: Role;
  message: string;
  status: RequestStatus;
  createdAt: string;
}

export type ScrimStatus = "open" | "scheduled" | "completed" | "cancelled";

export interface ScrimPost {
  id: string;
  teamId: string;
  createdBy: string;
  scheduledAt: string; // ISO
  format: ScrimFormat;
  maps: string[]; // empty = any
  region: Region;
  minRank: Rank;
  maxRank: Rank;
  notes: string;
  status: ScrimStatus;
  opponentTeamId: string | null;
  createdAt: string;
}

export interface ScrimRequest {
  id: string;
  postId: string;
  teamId: string;
  message: string;
  status: RequestStatus;
  createdAt: string;
}

export type ActivityKind =
  | "team_created"
  | "member_joined"
  | "scrim_posted"
  | "scrim_scheduled"
  | "invite_sent"
  | "profile_updated";

export interface Activity {
  id: string;
  kind: ActivityKind;
  actorId: string;
  teamId: string | null;
  text: string;
  createdAt: string;
}

export interface Database {
  profiles: Profile[];
  teams: Team[];
  invitations: Invitation[];
  scrims: ScrimPost[];
  scrimRequests: ScrimRequest[];
  activity: Activity[];
}

export type ProfileInput = Omit<Profile, "id" | "createdAt" | "stats" | "hue">;
