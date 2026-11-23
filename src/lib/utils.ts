import { clsx, type ClassValue } from "clsx";
import { RANKS, type Profile, type Rank, type Team } from "./types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function uid(prefix: string) {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
  return `${prefix}_${rand}`;
}

export const rankIndex = (r: Rank) => RANKS.indexOf(r);

export function rankLabel(p: Pick<Profile, "rank" | "rankTier">) {
  return p.rankTier ? `${p.rank} ${p.rankTier}` : p.rank;
}

/** Numeric rating for averaging: Iron 1 = 0, Radiant = 24 */
export function rankScore(p: Pick<Profile, "rank" | "rankTier">) {
  return rankIndex(p.rank) * 3 + ((p.rankTier ?? 3) - 1);
}

export function scoreToRank(score: number): { rank: Rank; rankTier: 1 | 2 | 3 | null } {
  const s = Math.max(0, Math.min(24, Math.round(score)));
  const rank = RANKS[Math.min(8, Math.floor(s / 3))];
  if (rank === "Radiant") return { rank, rankTier: null };
  return { rank, rankTier: ((s % 3) + 1) as 1 | 2 | 3 };
}

export function teamAverageRank(team: Team, profiles: Map<string, Profile>) {
  const members = team.members.map((m) => profiles.get(m.profileId)).filter(Boolean) as Profile[];
  if (!members.length) return null;
  const avg = members.reduce((s, p) => s + rankScore(p), 0) / members.length;
  return scoreToRank(avg);
}

export function initials(name: string) {
  return name
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("") || "?";
}

export function timeAgo(isoDate: string, now = Date.now()) {
  const diff = Math.round((now - new Date(isoDate).getTime()) / 1000);
  const abs = Math.abs(diff);
  const fmt = (n: number, u: string) => `${n}${u}`;
  let out: string;
  if (abs < 60) out = "just now";
  else if (abs < 3600) out = fmt(Math.floor(abs / 60), "m");
  else if (abs < 86400) out = fmt(Math.floor(abs / 3600), "h");
  else out = fmt(Math.floor(abs / 86400), "d");
  if (out === "just now") return out;
  return diff >= 0 ? `${out} ago` : `in ${out}`;
}

export function formatScrimDate(isoDate: string) {
  const d = new Date(isoDate);
  return {
    day: d.toLocaleDateString(undefined, { weekday: "short" }),
    date: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    time: d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }),
  };
}

export function countdown(isoDate: string, now = Date.now()) {
  const ms = new Date(isoDate).getTime() - now;
  if (ms <= 0) return "Live / past";
  const h = Math.floor(ms / 3_600_000);
  const d = Math.floor(h / 24);
  if (d >= 1) return `in ${d}d ${h % 24}h`;
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `in ${h}h ${m}m`;
}

export function isValidRiotId(id: string) {
  return /^[^#]{3,16}#[A-Za-z0-9]{2,5}$/.test(id.trim());
}
