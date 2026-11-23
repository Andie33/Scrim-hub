import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden>
      <path d="M6 3h20l3 3v8l-3 3H12v4h17v5l-3 3H6l-3-3v-8l3-3h14v-4H3V6Z" fill="var(--color-accent)" />
      <path d="M6 3h20l3 3v3H3V6Z" fill="white" fillOpacity=".18" />
    </svg>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("group flex items-center gap-2.5", className)}>
      <LogoMark className="transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105" />
      <span className="font-display text-xl font-bold uppercase tracking-tight">
        Scrim<span className="text-accent">Hub</span>
      </span>
    </Link>
  );
}
