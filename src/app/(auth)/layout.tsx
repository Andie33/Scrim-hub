import { Logo } from "@/components/layout/logo";
import { RoleIcon } from "@/components/game/role-icon";
import { ROLES } from "@/lib/types";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden overflow-hidden border-r border-line bg-surface lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="pointer-events-none absolute -left-20 bottom-0 size-[520px] rounded-full bg-accent/25 blur-[120px]" />
        <div className="pointer-events-none absolute right-10 top-0 h-full w-24 skew-x-[-18deg] bg-gradient-to-b from-accent/40 to-transparent" />
        <Logo className="relative" />
        <div className="relative">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{"// Competitive hub"}</p>
          <h2 className="mt-4 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight">
            Five roles.
            <br />
            One roster.
            <br />
            <span className="text-accent">Zero excuses.</span>
          </h2>
          <div className="mt-10 flex gap-3">
            {ROLES.map((r) => (
              <span key={r} className="grid size-12 place-items-center rounded-xl border border-line-strong bg-surface-2/80 text-muted backdrop-blur">
                <RoleIcon role={r} className="size-5" />
              </span>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-faint">Not affiliated with Riot Games.</p>
      </aside>
      <main className="relative flex flex-col px-4 py-8 sm:px-10">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center py-10">{children}</div>
      </main>
    </div>
  );
}
