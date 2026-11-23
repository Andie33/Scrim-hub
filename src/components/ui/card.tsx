import { cn } from "@/lib/utils";

export function Card({ className, children, interactive, ...props }: React.HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border border-line bg-surface/80 backdrop-blur-sm",
        interactive &&
          "transition-all duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface-2 hover:shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4 px-5 pt-5", className)}>
      <div className="min-w-0">
        <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-fg">{title}</h3>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
