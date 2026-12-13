import type {
  Activity,
  Database,
  Day,
  Invitation,
  Profile,
  Rank,
  Region,
  Role,
  ScrimPost,
  ScrimRequest,
  Team,
} from "./types";

export const DEMO_PROFILE_ID = "p_demo";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

type Seed = [
  id: string,
  name: string,
  tag: string,
  rank: Rank,
  tier: 1 | 2 | 3 | null,
  region: Region,
  roles: Role[],
  agents: string[],
  days: Day[],
  from: string,
  to: string,
  lft: boolean,
  bio: string,
];

const WEEKNIGHTS: Day[] = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const WEEKEND: Day[] = ["Sat", "Sun"];
const ALL: Day[] = [...WEEKNIGHTS, ...WEEKEND];

const PLAYER_SEEDS: Seed[] = [
  [DEMO_PROFILE_ID, "Shaheen", "CRP", "Immortal", 1, "NA", ["Initiator", "Controller"], ["Sova", "Fade", "Omen"], WEEKNIGHTS, "19:00", "23:30", false, "IGL for Crimson Protocol. Info-first, utility-heavy, comms clean. Grinding for Premier Contender."],
  ["p_01", "Toofan", "0001", "Immortal", 3, "NA", ["Duelist"], ["Jett", "Raze", "Neon"], ALL, "18:00", "01:00", false, "Entry with ex-T2 experience. I take first contact so you don't have to."],
  ["p_02", "zoya", "lux", "Ascendant", 3, "NA", ["Controller"], ["Viper", "Astra", "Harbor"], WEEKNIGHTS, "20:00", "00:00", false, "Viper main. Lineups on every map, lurk-friendly smokes."],
  ["p_03", "Qila", "777", "Immortal", 2, "NA", ["Sentinel", "Flex"], ["Killjoy", "Cypher", "Chamber"], ALL, "17:00", "23:00", false, "Anchor. Patient, setup-heavy, loves retakes."],
  ["p_04", "Hamza", "khi", "Diamond", 3, "NA", ["Initiator"], ["Skye", "KAY/O", "Breach"], WEEKEND, "12:00", "20:00", true, "Flash-for-entry initiator from Karachi. Looking for a consistent weekend stack."],
  ["p_05", "Sukoon", "heal", "Ascendant", 1, "NA", ["Sentinel"], ["Sage", "Deadlock", "Vyse"], WEEKNIGHTS, "19:00", "23:00", true, "Calm comms, good mid-round calls. Open to IGL."],
  ["p_06", "Mahnoor", "LHR", "Immortal", 1, "EU", ["Duelist", "Initiator"], ["Reyna", "Iso", "Fade"], ALL, "18:00", "23:00", true, "Aggressive duelist, Lahori in Berlin. Fluent EN/DE/Urdu."],
  ["p_07", "Zehar", "vip", "Diamond", 2, "EU", ["Controller"], ["Viper", "Brimstone", "Clove"], WEEKNIGHTS, "19:30", "23:30", true, "Controller mains are rare. I'm one. Chai pe baat karein?"],
  ["p_08", "Baadshah", "333", "Radiant", null, "EU", ["Duelist"], ["Jett", "Raze"], ALL, "16:00", "02:00", false, "Radiant op/duelist. Only serious teams please."],
  ["p_09", "Noor", "ttv", "Ascendant", 2, "EU", ["Initiator", "Flex"], ["Sova", "Gekko", "Tejo"], WEEKEND, "14:00", "22:00", true, "Streamer, initiator flex. Positive vibes only."],
  ["p_10", "Kashif", "isb", "Immortal", 2, "AP", ["Sentinel"], ["Cypher", "Killjoy"], WEEKNIGHTS, "20:00", "01:00", true, "Info sentinel from Islamabad. Low ping to Mumbai/Bahrain servers."],
  ["p_11", "Bilal", "sea", "Diamond", 1, "AP", ["Duelist", "Flex"], ["Phoenix", "Yoru", "Raze"], ALL, "19:00", "00:00", true, "Yoru one-trick in recovery. Can flex anything."],
  ["p_12", "Sitara", "kr", "Immortal", 3, "KR", ["Controller", "Initiator"], ["Astra", "Omen", "Fade"], ALL, "21:00", "03:00", false, "Astra main. Strict practice schedule."],
  ["p_13", "Junaid", "pro", "Radiant", null, "KR", ["Duelist"], ["Neon", "Jett", "Iso"], WEEKNIGHTS, "20:00", "02:00", true, "Ex-academy. Looking for Challengers-bound team."],
  ["p_14", "Hira", "lat", "Ascendant", 3, "LATAM", ["Sentinel", "Controller"], ["Chamber", "Omen", "Sage"], ALL, "18:00", "23:00", true, "Salaam! Karachi-born, now in LATAM. Sentinel/controller flex."],
  ["p_15", "Bijli", "mx", "Diamond", 3, "LATAM", ["Initiator"], ["Breach", "Skye"], WEEKEND, "13:00", "21:00", true, "Breach stuns win rounds."],
  ["p_16", "Patakha", "br1", "Immortal", 1, "BR", ["Duelist"], ["Raze", "Phoenix", "Neon"], ALL, "19:00", "01:00", true, "Raze satchels > your aim. Patakha by name, patakha by nature."],
  ["p_17", "Laiba", "br", "Ascendant", 2, "BR", ["Controller"], ["Harbor", "Clove", "Astra"], WEEKNIGHTS, "20:00", "00:00", false, "Clove main, IGL experience in Game Changers qualifiers."],
  ["p_18", "Goonj", "404", "Platinum", 3, "NA", ["Flex"], ["Sage", "Sova", "Omen", "Reyna"], ALL, "16:00", "22:00", true, "Grinding up. Fill anything, learn fast, coachable."],
  ["p_19", "Saaya", "sh", "Ascendant", 1, "NA", ["Sentinel"], ["Cypher", "Vyse"], WEEKNIGHTS, "21:00", "01:00", true, "Cypher cams everywhere. Night owl."],
  ["p_20", "Angaar", "fire", "Diamond", 1, "NA", ["Duelist"], ["Phoenix", "Reyna", "Waylay"], WEEKEND, "11:00", "19:00", true, "Self-sufficient duelist, weekend warrior."],
  ["p_21", "Qalam", "ink", "Gold", 2, "EU", ["Initiator"], ["Sova", "Skye"], ALL, "18:00", "22:00", true, "Learning lineups every day. Looking for a chill team to grow with."],
  ["p_22", "Naqsha", "map", "Immortal", 1, "EU", ["Controller", "Sentinel"], ["Omen", "Killjoy"], WEEKNIGHTS, "19:00", "23:00", false, "Shotcaller. Structure over chaos."],
  ["p_23", "Daniyal", "8bit", "Ascendant", 1, "NA", ["Initiator", "Duelist"], ["KAY/O", "Gekko", "Jett"], ALL, "17:00", "00:00", true, "Mechanical initiator, comfortable on entry."],
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function stats(id: string, rank: Rank) {
  const h = hash(id);
  const rankBoost = ["Iron", "Bronze", "Silver", "Gold", "Platinum", "Diamond", "Ascendant", "Immortal", "Radiant"].indexOf(rank);
  return {
    winRate: 48 + (h % 12),
    kd: Math.round((0.95 + ((h >>> 3) % 40) / 100 + rankBoost * 0.02) * 100) / 100,
    hsPercent: 18 + ((h >>> 5) % 14),
    acs: 190 + ((h >>> 7) % 70) + rankBoost * 4,
  };
}

function iso(offsetMs: number, now: number) {
  return new Date(now + offsetMs).toISOString();
}

/** Round a timestamp to the next half hour for realistic scrim times. */
function slot(now: number, days: number, hour: number) {
  const d = new Date(now + days * DAY);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

export function createSampleDatabase(now = Date.now()): Database {
  const profiles: Profile[] = PLAYER_SEEDS.map(
    ([id, name, tag, rank, tier, region, roles, agents, days, from, to, lft, bio], i) => ({
      id,
      displayName: name,
      riotId: `${name}#${tag}`,
      rank,
      rankTier: tier,
      region,
      roles,
      agents,
      availability: {
        days,
        from,
        to,
        timezone:
          region === "EU" ? "Europe/Berlin" : region === "AP" ? "Asia/Tokyo" : region === "KR" ? "Asia/Seoul" : region === "BR" ? "America/Sao_Paulo" : region === "LATAM" ? "America/Mexico_City" : "America/New_York",
      },
      bio,
      lookingForTeam: lft,
      hue: (hash(id) % 360),
      stats: stats(id, rank),
      createdAt: iso(-(120 - i * 3) * DAY, now),
    }),
  );

  const m = (profileId: string, role: Role, isCaptain = false, daysAgo = 60) => ({
    profileId,
    role,
    isCaptain,
    joinedAt: iso(-daysAgo * DAY, now),
  });

  const teams: Team[] = [
    {
      id: "t_crp",
      name: "Crimson Protocol",
      tag: "CRP",
      region: "NA",
      description: "Premier Contender squad. Structured, comms-first, five nights a week. We review VODs every Sunday.",
      ownerId: DEMO_PROFILE_ID,
      recruiting: true,
      openRoles: ["Duelist"],
      minRank: "Ascendant",
      members: [m(DEMO_PROFILE_ID, "Initiator", true, 90), m("p_02", "Controller", false, 80), m("p_03", "Sentinel", false, 64)],
      record: { wins: 23, losses: 11 },
      hue: 355,
      createdAt: iso(-90 * DAY, now),
    },
    {
      id: "t_nvx",
      name: "Nova Vertex",
      tag: "NVX",
      region: "NA",
      description: "Up-and-coming NA roster chasing Challengers qualifiers. Scrims Mon–Thu.",
      ownerId: "p_01",
      recruiting: true,
      openRoles: ["Initiator", "Sentinel"],
      minRank: "Diamond",
      members: [m("p_01", "Duelist", true, 70), m("p_23", "Initiator", false, 40), m("p_19", "Sentinel", false, 30)],
      record: { wins: 17, losses: 9 },
      hue: 200,
      createdAt: iso(-70 * DAY, now),
    },
    {
      id: "t_hlx",
      name: "Helix Five",
      tag: "HLX",
      region: "EU",
      description: "EU stack with a coach. Tactical, set-play heavy. English comms.",
      ownerId: "p_22",
      recruiting: true,
      openRoles: ["Duelist", "Initiator"],
      minRank: "Ascendant",
      members: [m("p_22", "Controller", true, 100), m("p_08", "Duelist", false, 50), m("p_06", "Initiator", false, 25)],
      record: { wins: 31, losses: 14 },
      hue: 160,
      createdAt: iso(-100 * DAY, now),
    },
    {
      id: "t_obs",
      name: "Obsidian",
      tag: "OBS",
      region: "NA",
      description: "Weekend-only competitive team. Chill vibes, serious results.",
      ownerId: "p_20",
      recruiting: true,
      openRoles: ["Controller", "Sentinel", "Initiator"],
      minRank: "Platinum",
      members: [m("p_20", "Duelist", true, 45), m("p_04", "Initiator", false, 20)],
      record: { wins: 8, losses: 7 },
      hue: 270,
      createdAt: iso(-45 * DAY, now),
    },
    {
      id: "t_hnr",
      name: "Hanare",
      tag: "HNR",
      region: "KR",
      description: "Disciplined KR roster. 6 hours a day, 6 days a week.",
      ownerId: "p_12",
      recruiting: false,
      openRoles: [],
      minRank: "Immortal",
      members: [m("p_12", "Controller", true, 150), m("p_13", "Duelist", false, 120)],
      record: { wins: 44, losses: 12 },
      hue: 30,
      createdAt: iso(-150 * DAY, now),
    },
    {
      id: "t_sol",
      name: "Sol Nascente",
      tag: "SOL",
      region: "BR",
      description: "Time brasileiro focado em Premier. Treinos de segunda a sexta.",
      ownerId: "p_17",
      recruiting: true,
      openRoles: ["Initiator", "Sentinel"],
      minRank: "Diamond",
      members: [m("p_17", "Controller", true, 60), m("p_16", "Duelist", false, 50)],
      record: { wins: 19, losses: 13 },
      hue: 48,
      createdAt: iso(-60 * DAY, now),
    },
    {
      id: "t_zen",
      name: "Zenith Rising",
      tag: "ZEN",
      region: "AP",
      description: "APAC team built around strong fundamentals. Late-night scrims (JST).",
      ownerId: "p_10",
      recruiting: true,
      openRoles: ["Controller", "Initiator"],
      minRank: "Diamond",
      members: [m("p_10", "Sentinel", true, 55), m("p_11", "Duelist", false, 32)],
      record: { wins: 12, losses: 10 },
      hue: 320,
      createdAt: iso(-55 * DAY, now),
    },
  ];

  const scrims: ScrimPost[] = [
    { id: "s_01", teamId: "t_crp", createdBy: DEMO_PROFILE_ID, scheduledAt: slot(now, 1, 20), format: "Bo3", maps: ["Ascent", "Lotus", "Haven"], region: "NA", minRank: "Ascendant", maxRank: "Radiant", notes: "Full comms review after. Looking for teams with set Premier map pool.", status: "scheduled", opponentTeamId: "t_nvx", createdAt: iso(-3 * DAY, now) },
    { id: "s_02", teamId: "t_crp", createdBy: DEMO_PROFILE_ID, scheduledAt: slot(now, 3, 21), format: "2 Maps", maps: ["Sunset", "Bind"], region: "NA", minRank: "Diamond", maxRank: "Immortal", notes: "Practicing new Sunset defaults. Both halves played out.", status: "open", opponentTeamId: null, createdAt: iso(-1 * DAY, now) },
    { id: "s_03", teamId: "t_nvx", createdBy: "p_01", scheduledAt: slot(now, 2, 19), format: "Bo1", maps: [], region: "NA", minRank: "Diamond", maxRank: "Immortal", notes: "Any map. Quick warmup before Premier.", status: "open", opponentTeamId: null, createdAt: iso(-6 * HOUR, now) },
    { id: "s_04", teamId: "t_obs", createdBy: "p_20", scheduledAt: slot(now, 5, 15), format: "Full Match", maps: ["Split"], region: "NA", minRank: "Platinum", maxRank: "Ascendant", notes: "Weekend afternoon scrim, chill but competitive.", status: "open", opponentTeamId: null, createdAt: iso(-12 * HOUR, now) },
    { id: "s_05", teamId: "t_hlx", createdBy: "p_22", scheduledAt: slot(now, 2, 20), format: "Bo3", maps: ["Abyss", "Icebox", "Pearl"], region: "EU", minRank: "Ascendant", maxRank: "Radiant", notes: "Coach-observed. Please be on time, server: Frankfurt.", status: "open", opponentTeamId: null, createdAt: iso(-2 * DAY, now) },
    { id: "s_06", teamId: "t_sol", createdBy: "p_17", scheduledAt: slot(now, 4, 20), format: "24 Rounds", maps: ["Breeze"], region: "BR", minRank: "Diamond", maxRank: "Immortal", notes: "Treino de Breeze, 24 rounds completos.", status: "open", opponentTeamId: null, createdAt: iso(-20 * HOUR, now) },
    { id: "s_07", teamId: "t_zen", createdBy: "p_10", scheduledAt: slot(now, 1, 22), format: "2 Maps", maps: ["Lotus", "Fracture"], region: "AP", minRank: "Diamond", maxRank: "Immortal", notes: "Singapore server. Ping < 60 preferred.", status: "open", opponentTeamId: null, createdAt: iso(-5 * HOUR, now) },
    { id: "s_08", teamId: "t_hlx", createdBy: "p_22", scheduledAt: slot(now, -4, 20), format: "Bo3", maps: ["Ascent", "Bind", "Haven"], region: "EU", minRank: "Ascendant", maxRank: "Radiant", notes: "", status: "completed", opponentTeamId: "t_crp", createdAt: iso(-8 * DAY, now) },
  ];

  const scrimRequests: ScrimRequest[] = [
    { id: "sr_01", postId: "s_02", teamId: "t_obs", message: "We'd love to run Sunset with you. Can do 9pm sharp.", status: "pending", createdAt: iso(-4 * HOUR, now) },
    { id: "sr_02", postId: "s_02", teamId: "t_nvx", message: "Down for a rematch on Bind.", status: "pending", createdAt: iso(-2 * HOUR, now) },
  ];

  const invitations: Invitation[] = [
    { id: "i_01", teamId: "t_crp", profileId: "p_23", kind: "application", role: "Duelist", message: "Can play Jett if you need an op. Available every weeknight.", status: "pending", createdAt: iso(-9 * HOUR, now) },
    { id: "i_02", teamId: "t_crp", profileId: "p_20", kind: "application", role: "Duelist", message: "Weekend availability mainly, but flexible for the right team.", status: "pending", createdAt: iso(-1 * DAY, now) },
    { id: "i_03", teamId: "t_crp", profileId: "p_16", kind: "invite", role: "Duelist", message: "Love your Raze. Want to trial with us this week?", status: "pending", createdAt: iso(-2 * DAY, now) },
    { id: "i_04", teamId: "t_hlx", profileId: DEMO_PROFILE_ID, kind: "invite", role: "Initiator", message: "We need an IGL-capable initiator for an EU LAN in March — any interest in a sub spot?", status: "pending", createdAt: iso(-5 * HOUR, now) },
  ];

  const activity: Activity[] = [
    { id: "a_01", kind: "scrim_scheduled", actorId: DEMO_PROFILE_ID, teamId: "t_crp", text: "Crimson Protocol locked in a Bo3 vs Nova Vertex", createdAt: iso(-3 * HOUR, now) },
    { id: "a_02", kind: "member_joined", actorId: "p_19", teamId: "t_nvx", text: "Saaya joined Nova Vertex as Sentinel", createdAt: iso(-7 * HOUR, now) },
    { id: "a_03", kind: "scrim_posted", actorId: "p_10", teamId: "t_zen", text: "Zenith Rising posted a 2-map scrim on Lotus & Fracture", createdAt: iso(-5 * HOUR, now) },
    { id: "a_04", kind: "team_created", actorId: "p_20", teamId: "t_obs", text: "Obsidian is recruiting Controller, Sentinel and Initiator", createdAt: iso(-1 * DAY, now) },
    { id: "a_05", kind: "scrim_posted", actorId: "p_22", teamId: "t_hlx", text: "Helix Five posted a coach-observed Bo3", createdAt: iso(-2 * DAY, now) },
    { id: "a_06", kind: "member_joined", actorId: "p_06", teamId: "t_hlx", text: "Mahnoor joined Helix Five as Initiator", createdAt: iso(-3 * DAY, now) },
  ];

  const db: Database = { profiles, teams, invitations, scrims, scrimRequests, activity };
  return db;
}
