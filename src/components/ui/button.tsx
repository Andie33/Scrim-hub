import Link from "next/link";
import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2 whitespace-nowrap font-display font-semibold uppercase tracking-wider transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] cursor-pointer";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-white hover:bg-accent-hot shadow-[0_8px_30px_-8px_rgb(255_42_70/0.7)] hover:shadow-[0_10px_40px_-6px_rgb(255_42_70/0.9)] clip-corner-sm",
  secondary: "bg-surface-3 text-fg hover:bg-line-strong border border-line-strong clip-corner-sm",
  outline: "border border-line-strong text-fg hover:border-accent hover:text-white hover:bg-accent/10 clip-corner-sm",
  ghost: "text-muted hover:text-fg hover:bg-surface-3 rounded-lg",
  danger: "bg-transparent border border-accent/40 text-accent hover:bg-accent hover:text-white clip-corner-sm",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[11px]",
  md: "h-10 px-5 text-xs",
  lg: "h-12 px-7 text-sm",
  icon: "size-9 text-xs",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading, className, children, disabled, ...props },
  ref,
) {
  return (
    <button ref={ref} className={cn(base, variants[variant], sizes[size], className)} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
});

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={cn(base, variants[variant], sizes[size], className)}>
      {children}
    </Link>
  );
}
