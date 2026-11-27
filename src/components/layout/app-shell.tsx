"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, LayoutDashboard, LogOut, RotateCcw, Search, Swords, User, Users, UsersRound } from "lucide-react";
import { useApp } from "../providers/app-provider";
import { Avatar } from "../game/avatar";
import { RankBadge } from "../game/rank-badge";
import { Logo, LogoMark } from "./logo";
import { cn, timeAgo } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/players", label: "Find Players", icon: Search },
  { href: "/teams", label: "Teams", icon: UsersRound },
  { href: "/scrims", label: "Scrims", icon: Swords },
  { href: "/profile", label: "Profile", icon: User },
];

function useNotifications() {
  const { db, user, captainTeams, teamById, profileById } = useApp();
  return useMemo(() => {
    if (!user) return [];
    const capIds = new Set(captainTeams.map((t) => t.id));
    const items: { id: string; text: string; href: string; at: string }[] = [];
    for (const i of db.invitations) {
      if (i.status !== "pending") continue;
      const team = teamById.get(i.teamId);
      if (i.kind === "invite" && i.profileId === user.id)
        items.push({ id: i.id, text: `${team?.name ?? "A team"} invited you to trial as ${i.role}`, href: "/dashboard#invitations", at: i.createdAt });
      if (i.kind === "application" && capIds.has(i.teamId))
        items.push({ id: i.id, text: `${profileById.get(i.profileId)?.displayName ?? "A player"} applied to ${team?.name}`, href: `/teams/view?id=${i.teamId}&tab=applications`, at: i.createdAt });
    }
    for (const r of db.scrimRequests) {
      if (r.status !== "pending") continue;
      const s = db.scrims.find((x) => x.id === r.postId);
      if (s && capIds.has(s.teamId))
        items.push({ id: r.id, text: `${teamById.get(r.teamId)?.name ?? "A team"} wants to scrim ${teamById.get(s.teamId)?.name}`, href: "/scrims?tab=mine", at: r.createdAt });
    }
    return items.sort((a, b) => b.at.localeCompare(a.at));
  }, [db, user, captainTeams, teamById, profileById]);
}

function NotificationBell() {
  const items = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative grid size-10 place-items-center rounded-xl border border-line bg-surface text-muted transition-colors hover:text-fg cursor-pointer"
        aria-label={`Notifications (${items.length})`}
      >
        <Bell className="size-4.5" />
        {items.length > 0 && (
          <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white animate-pulse-dot">
            {items.length}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-line-strong bg-surface-2 shadow-2xl"
          >
            <p className="border-b border-line px-4 py-3 font-display text-xs font-semibold uppercase tracking-[0.14em]">Notifications</p>
            <div className="max-h-80 overflow-y-auto">
              {items.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-muted">You&apos;re all caught up.</p>
              ) : (
                items.map((n) => (
                  <Link key={n.id} href={n.href} onClick={() => setOpen(false)} className="flex gap-3 border-b border-line/60 px-4 py-3 text-sm transition-colors last:border-0 hover:bg-surface-3">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                    <span className="flex-1 text-fg">{n.text}</span>
                    <span className="shrink-0 text-xs text-faint">{timeAgo(n.at)}</span>
                  </Link>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { ready, user, me, mode, signOut, resetDemo, signedOut } = useApp();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!ready || user) return;
    if (signedOut) router.replace("/");
    else router.replace(`/login?next=${encodeURIComponent(pathname + window.location.search)}`);
  }, [ready, user, router, pathname, signedOut]);

  if (!ready || !user) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <LogoMark className="size-12 animate-pulse" />
      </div>
    );
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-dvh bg-bg">
      <div className="pointer-events-none fixed inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />

      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-surface/70 backdrop-blur-xl lg:flex">
        <div className="px-6 py-6">
          <Logo href="/dashboard" />
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "bg-surface-3 text-white" : "text-muted hover:bg-surface-2 hover:text-fg",
                )}
              >
                {active && <motion.span layoutId="nav-active" className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent" />}
                <Icon className={cn("size-4.5 transition-colors", active ? "text-accent" : "group-hover:text-fg")} />
                {label}
              </Link>
            );
          })}
        </nav>

        {mode === "demo" && (
          <div className="mx-3 mb-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">Demo mode</p>
            <p className="mt-1 text-xs text-muted">Data is stored in this browser. Add Supabase keys to go live.</p>
            <button onClick={resetDemo} className="mt-2 inline-flex items-center gap-1 text-xs text-amber-300 hover:text-amber-200 cursor-pointer">
              <RotateCcw className="size-3" /> Reset sample data
            </button>
          </div>
        )}

        {me && (
          <div className="border-t border-line p-3">
            <div className="flex items-center gap-3 rounded-xl p-2">
              <Avatar name={me.displayName} hue={me.hue} size="sm" online />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{me.displayName}</p>
                <RankBadge rank={me.rank} tier={me.rankTier} size="sm" className="mt-0.5" />
              </div>
              <button
                onClick={async () => {
                  await signOut();
                  router.push("/");
                }}
                className="rounded-lg p-2 text-faint transition-colors hover:bg-surface-3 hover:text-accent cursor-pointer"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl lg:pl-64">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <div className="lg:hidden">
            <Logo href="/dashboard" />
          </div>
          <div className="hidden items-center gap-2 font-mono text-xs text-faint lg:flex">
            <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
            {mode === "demo" ? "Demo environment" : "Connected"} · {me?.region ?? "—"} servers
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <Link href="/profile" className="lg:hidden" aria-label="Profile">
              {me ? <Avatar name={me.displayName} hue={me.hue} size="sm" /> : <Users className="size-5" />}
            </Link>
          </div>
        </div>
      </header>

      <main className="relative px-4 pb-28 pt-8 sm:px-6 lg:pb-16 lg:pl-[calc(16rem+2.5rem)] lg:pr-10">
        <div className="mx-auto max-w-7xl">
          {!me ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center text-muted">
              <p>We couldn&apos;t find a player profile for this account. If you just confirmed your email, refresh this page.</p>
              <button
                onClick={async () => {
                  await signOut();
                  router.push("/login");
                }}
                className="mt-4 font-semibold text-accent hover:text-accent-hot cursor-pointer"
              >
                Sign out
              </button>
            </div>
          ) : (
            children
          )}
        </div>
      </main>

      {/* Mobile tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <div className="grid grid-cols-5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link key={href} href={href} className={cn("relative flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium", active ? "text-white" : "text-faint")}>
                {active && <motion.span layoutId="tab-active" className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-accent" />}
                <Icon className={cn("size-5", active && "text-accent")} />
                {label.replace("Find ", "")}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
