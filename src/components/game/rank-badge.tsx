import type { Rank } from "@/lib/types";
import { cn } from "@/lib/utils";

export const RANK_COLORS: Record<Rank, string> = {
  Iron: "#8a8a92",
  Bronze: "#b8814a",
  Silver: "#c9d2d8",
  Gold: "#efc75e",
  Platinum: "#4cc3c9",
  Diamond: "#bb8ff5",
  Ascendant: "#3ed68c",
  Immortal: "#ff4d6a",
  Radiant: "#ffe8a0",
};

/** Original geometric rank emblem: a faceted gem whose fill count reflects tier. */
export function RankEmblem({ rank, tier, size = 20 }: { rank: Rank; tier?: 1 | 2 | 3 | null; size?: number }) {
  const c = RANK_COLORS[rank];
  const filled = tier ?? 3;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <path d="M12 1.5 21.5 8 18 21H6L2.5 8Z" fill={c} fillOpacity={0.14} stroke={c} strokeWidth={1.4} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M7 ${16 - i * 4} L12 ${13 - i * 4} L17 ${16 - i * 4}`}
          fill="none"
          stroke={c}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={i < filled ? 1 : 0.22}
        />
      ))}
    </svg>
  );
}

export function RankBadge({
  rank,
  tier,
  className,
  size = "md",
}: {
  rank: Rank;
  tier?: 1 | 2 | 3 | null;
  className?: string;
  size?: "sm" | "md";
}) {
  const c = RANK_COLORS[rank];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border font-display font-semibold uppercase tracking-wider",
        size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-1 text-xs",
        className,
      )}
      style={{ color: c, borderColor: `${c}40`, background: `${c}12` }}
    >
      <RankEmblem rank={rank} tier={tier} size={size === "sm" ? 13 : 16} />
      {rank}
      {tier ? ` ${tier}` : ""}
    </span>
  );
}
