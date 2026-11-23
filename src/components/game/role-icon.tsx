import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const paths: Record<Role, React.ReactNode> = {
  // Original glyphs, not game assets.
  Duelist: <path d="M5 19 19 5M19 5h-6M19 5v6M5 13l6 6M3 21l3-3" />,
  Initiator: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
    </>
  ),
  Controller: (
    <>
      <circle cx="9" cy="13" r="5" />
      <circle cx="15.5" cy="10" r="5.5" />
    </>
  ),
  Sentinel: <path d="M12 2.5 20 6v6c0 4.5-3.4 8.3-8 9.5-4.6-1.2-8-5-8-9.5V6Z M9 12l2 2 4-4" />,
  Flex: (
    <>
      <path d="M4 8h12l-3-3M20 16H8l3 3" />
    </>
  ),
};

export const ROLE_COLORS: Record<Role, string> = {
  Duelist: "#ff4d65",
  Initiator: "#ffb347",
  Controller: "#8f9bff",
  Sentinel: "#4fd1c5",
  Flex: "#d4d4d8",
};

export function RoleIcon({ role, className }: { role: Role; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4 shrink-0", className)}
      aria-hidden
    >
      {paths[role]}
    </svg>
  );
}

export function RolePill({ role, main, size = "md" }: { role: Role; main?: boolean; size?: "sm" | "md" }) {
  const c = ROLE_COLORS[role];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border font-medium",
        size === "sm" ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-1 text-xs",
      )}
      style={{ color: c, borderColor: `${c}${main ? "66" : "2e"}`, background: `${c}${main ? "1f" : "0d"}` }}
    >
      <RoleIcon role={role} className={size === "sm" ? "size-3" : "size-3.5"} />
      {role}
    </span>
  );
}
