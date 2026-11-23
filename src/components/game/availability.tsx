import { DAYS, type Availability } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AvailabilityStrip({ availability, compact }: { availability: Availability; compact?: boolean }) {
  return (
    <div>
      <div className="flex gap-1">
        {DAYS.map((d) => {
          const on = availability.days.includes(d);
          return (
            <div key={d} className="flex flex-1 flex-col items-center gap-1">
              <div
                className={cn(
                  "w-full rounded-sm transition-colors",
                  compact ? "h-1.5" : "h-2",
                  on ? "bg-accent shadow-[0_0_10px_rgb(255_42_70/0.5)]" : "bg-surface-3",
                )}
              />
              {!compact && <span className={cn("text-[10px] font-medium", on ? "text-fg" : "text-faint")}>{d[0]}</span>}
            </div>
          );
        })}
      </div>
      <p className={cn("font-mono text-faint", compact ? "mt-1.5 text-[10px]" : "mt-2 text-[11px]")}>
        {availability.from}–{availability.to} · {availability.timezone.split("/").pop()?.replace("_", " ")}
      </p>
    </div>
  );
}
