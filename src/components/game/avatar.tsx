import { cn, initials } from "@/lib/utils";

const sizes = {
  xs: "size-7 text-[10px]",
  sm: "size-9 text-xs",
  md: "size-11 text-sm",
  lg: "size-16 text-xl",
  xl: "size-24 text-3xl",
};

export function Avatar({
  name,
  hue,
  size = "md",
  online,
  className,
}: {
  name: string;
  hue: number;
  size?: keyof typeof sizes;
  online?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center", sizes[size], className)}>
      <span
        className="absolute inset-0 rounded-xl"
        style={{
          background: `linear-gradient(135deg, hsl(${hue} 70% 45%), hsl(${(hue + 40) % 360} 60% 18%))`,
        }}
      />
      <span className="absolute inset-px rounded-[11px] bg-gradient-to-br from-white/15 to-transparent" />
      <span className="relative font-display font-bold text-white drop-shadow">{initials(name)}</span>
      {online && <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-surface bg-emerald-400" />}
    </span>
  );
}

export function TeamLogo({ tag, hue, size = "md", className }: { tag: string; hue: number; size?: keyof typeof sizes; className?: string }) {
  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center", sizes[size], className)}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <linearGradient id={`tl-${tag}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={`hsl(${hue} 80% 52%)`} />
            <stop offset="1" stopColor={`hsl(${hue} 70% 16%)`} />
          </linearGradient>
        </defs>
        <path d="M24 2 44 13v22L24 46 4 35V13Z" fill={`url(#tl-${tag})`} />
        <path d="M24 2 44 13v22L24 46 4 35V13Z" fill="none" stroke="white" strokeOpacity=".25" />
      </svg>
      <span className="relative font-display font-bold tracking-tight text-white" style={{ fontSize: tag.length > 3 ? "0.7em" : "0.85em" }}>
        {tag}
      </span>
    </span>
  );
}
