"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { LocalRepo } from "@/lib/data/local-repo";
import type { NewInvitation, NewScrim, NewTeam, Repo, TeamPatch } from "@/lib/data/repo";
import { friendlyError, SupabaseRepo } from "@/lib/data/supabase-repo";
import { DEMO_PROFILE_ID } from "@/lib/sample-data";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Database, Profile, ProfileInput, Role, Team } from "@/lib/types";
import { uid } from "@/lib/utils";
import { useToast } from "./toast-provider";

type Mode = "demo" | "supabase";

interface SessionUser {
  id: string;
  email: string;
}

const EMPTY_DB: Database = { profiles: [], teams: [], invitations: [], scrims: [], scrimRequests: [], activity: [] };

/* ───── Demo-mode account storage (local only; not for production use) ───── */
const ACCOUNTS_KEY = "scrimhub:accounts";
const SESSION_KEY = "scrimhub:session";
interface DemoAccount {
  email: string;
  hash: string;
  profileId: string;
}
async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}
function readAccounts(): DemoAccount[] {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) ?? "[]");
  } catch {
    return [];
  }
}
function readSession(): SessionUser | null {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null");
  } catch {
    return null;
  }
}
function writeSession(s: SessionUser | null) {
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    /* noop */
  }
}

/* ───── Context ───── */
interface AppContextValue {
  mode: Mode;
  ready: boolean;
  /** True after the user signed out on purpose, so guards send them home rather than to /login. */
  signedOut: boolean;
  user: SessionUser | null;
  me: Profile | null;
  db: Database;
  profileById: Map<string, Profile>;
  teamById: Map<string, Team>;
  myTeams: Team[];
  captainTeams: Team[];

  signIn(email: string, password: string): Promise<void>;
  signUp(email: string, password: string, profile: ProfileInput): Promise<{ needsConfirmation: boolean }>;
  signInDemo(): Promise<void>;
  signOut(): Promise<void>;
  resetDemo(): void;

  updateProfile(patch: Partial<ProfileInput>): Promise<boolean>;
  createTeam(input: NewTeam): Promise<string | null>;
  updateTeam(teamId: string, patch: TeamPatch): Promise<boolean>;
  deleteTeam(teamId: string): Promise<boolean>;
  removeMember(teamId: string, profileId: string): Promise<boolean>;
  setMemberRole(teamId: string, profileId: string, role: Role): Promise<boolean>;
  sendInvitation(input: NewInvitation): Promise<boolean>;
  respondInvitation(id: string, accept: boolean): Promise<boolean>;
  cancelInvitation(id: string): Promise<boolean>;
  createScrim(input: NewScrim): Promise<string | null>;
  cancelScrim(id: string): Promise<boolean>;
  requestScrim(scrimId: string, teamId: string, message: string): Promise<boolean>;
  respondScrimRequest(id: string, accept: boolean): Promise<boolean>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const mode: Mode = isSupabaseConfigured ? "supabase" : "demo";
  const toast = useToast();
  const repoRef = useRef<Repo | null>(null);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  // Any new session clears the intentional-sign-out flag.
  useEffect(() => {
    if (user) setSignedOut(false);
  }, [user]);
  const [db, setDb] = useState<Database>(EMPTY_DB);

  const repo = useCallback((): Repo => {
    if (!repoRef.current) repoRef.current = mode === "supabase" ? new SupabaseRepo(getSupabase()) : new LocalRepo();
    return repoRef.current;
  }, [mode]);

  const reload = useCallback(async () => {
    try {
      setDb(await repo().load());
    } catch (e) {
      toast.error("Couldn't load data", e instanceof Error ? e.message : undefined);
    }
  }, [repo, toast]);

  // Bootstrap session + data
  useEffect(() => {
    let unsub: (() => void) | undefined;
    (async () => {
      if (mode === "demo") {
        const session = readSession();
        const data = await repo().load().catch(() => EMPTY_DB);
        setDb(data);
        // Drop sessions whose profile no longer exists (e.g. cleared data).
        if (session && data.profiles.some((p) => p.id === session.id)) setUser(session);
        else writeSession(null);
        setReady(true);
        return;
      }
      const sb = getSupabase();
      const { data } = await sb.auth.getSession();
      const u = data.session?.user;
      setUser(u ? { id: u.id, email: u.email ?? "" } : null);
      if (u) await reload();
      setReady(true);
      const { data: sub } = sb.auth.onAuthStateChange((_evt, session) => {
        const su = session?.user;
        setUser(su ? { id: su.id, email: su.email ?? "" } : null);
        if (su) void reload();
        else setDb(EMPTY_DB);
      });
      unsub = () => sub.subscription.unsubscribe();
    })();
    return () => unsub?.();
  }, [mode, reload, repo]);

  /* ───── Auth ───── */
  const signIn = useCallback(
    async (email: string, password: string) => {
      const em = email.trim().toLowerCase();
      if (mode === "supabase") {
        const { error } = await getSupabase().auth.signInWithPassword({ email: em, password });
        if (error) throw new Error(error.message);
        return;
      }
      const acct = readAccounts().find((a) => a.email === em);
      if (!acct || acct.hash !== (await sha256(password))) throw new Error("Invalid email or password");
      const s = { id: acct.profileId, email: em };
      writeSession(s);
      setUser(s);
    },
    [mode],
  );

  const signUp = useCallback(
    async (email: string, password: string, profile: ProfileInput) => {
      const em = email.trim().toLowerCase();
      if (mode === "supabase") {
        const { data, error } = await getSupabase().auth.signUp({
          email: em,
          password,
          options: {
            // Where the confirmation email link lands (must be in Supabase's redirect allow list).
            emailRedirectTo: `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/dashboard/`,
            data: {
              display_name: profile.displayName,
              riot_id: profile.riotId,
              rank: profile.rank,
              rank_tier: profile.rankTier ?? "",
              region: profile.region,
              roles: profile.roles,
              agents: profile.agents,
              availability: profile.availability,
              bio: profile.bio,
            },
          },
        });
        if (error) {
          // The sign-up trigger fails on a duplicate Riot ID; Supabase reports it generically.
          if (/database error saving new user/i.test(error.message)) throw new Error("That Riot ID is already registered");
          throw new Error(friendlyError(error.message));
        }
        return { needsConfirmation: !data.session };
      }
      const accounts = readAccounts();
      if (accounts.some((a) => a.email === em)) throw new Error("An account with this email already exists");
      const current = await repo().load();
      if (current.profiles.some((p) => p.riotId.toLowerCase() === profile.riotId.toLowerCase()))
        throw new Error("That Riot ID is already registered");
      const profileId = uid("p");
      await repo().createProfile(profileId, profile);
      accounts.push({ email: em, hash: await sha256(password), profileId });
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
      const s = { id: profileId, email: em };
      writeSession(s);
      setUser(s);
      await reload();
      return { needsConfirmation: false };
    },
    [mode, repo, reload],
  );

  const signInDemo = useCallback(async () => {
    if (mode !== "demo") throw new Error("Demo login is only available without Supabase configured");
    const s = { id: DEMO_PROFILE_ID, email: "shaheen@demo.scrimhub.gg" };
    writeSession(s);
    setUser(s);
    await reload();
  }, [mode, reload]);

  const signOut = useCallback(async () => {
    setSignedOut(true);
    if (mode === "supabase") await getSupabase().auth.signOut();
    writeSession(null);
    setUser(null);
  }, [mode]);

  const resetDemo = useCallback(() => {
    LocalRepo.reset();
    repoRef.current = null;
    void reload();
    toast.success("Demo data reset", "Sample teams and scrims were restored.");
  }, [reload, toast]);

  /* ───── Mutations: run, reload, surface errors as toasts ───── */
  const run = useCallback(
    async <T,>(fn: (r: Repo, actor: string) => Promise<T>, success?: string): Promise<T | null> => {
      if (!user) {
        toast.error("Please sign in first");
        return null;
      }
      try {
        const out = await fn(repo(), user.id);
        await reload();
        if (success) toast.success(success);
        return out;
      } catch (e) {
        toast.error("Something went wrong", e instanceof Error ? e.message : String(e));
        return null;
      }
    },
    [user, repo, reload, toast],
  );
  const ok = (p: Promise<unknown>) => p.then((v) => v !== null);

  const profileById = useMemo(() => new Map(db.profiles.map((p) => [p.id, p])), [db.profiles]);
  const teamById = useMemo(() => new Map(db.teams.map((t) => [t.id, t])), [db.teams]);
  const me = user ? profileById.get(user.id) ?? null : null;
  const myTeams = useMemo(
    () => (user ? db.teams.filter((t) => t.members.some((m) => m.profileId === user.id)) : []),
    [db.teams, user],
  );
  const captainTeams = useMemo(
    () =>
      user
        ? myTeams.filter((t) => t.ownerId === user.id || t.members.some((m) => m.profileId === user.id && m.isCaptain))
        : [],
    [myTeams, user],
  );

  const value: AppContextValue = {
    mode,
    ready,
    signedOut,
    user,
    me,
    db,
    profileById,
    teamById,
    myTeams,
    captainTeams,
    signIn,
    signUp,
    signInDemo,
    signOut,
    resetDemo,
    updateProfile: (patch) => ok(run((r, a) => r.updateProfile(a, patch).then(() => true), "Profile saved")),
    createTeam: (input) => run((r, a) => r.createTeam(a, input), `${input.name} is live`),
    updateTeam: (id, patch) => ok(run((r, a) => r.updateTeam(a, id, patch).then(() => true), "Team updated")),
    deleteTeam: (id) => ok(run((r, a) => r.deleteTeam(a, id).then(() => true), "Team disbanded")),
    removeMember: (id, pid) =>
      ok(run((r, a) => r.removeMember(a, id, pid).then(() => true), pid === user?.id ? "You left the team" : "Player removed")),
    setMemberRole: (id, pid, role) => ok(run((r, a) => r.setMemberRole(a, id, pid, role).then(() => true), "Role updated")),
    sendInvitation: (input) =>
      ok(run((r, a) => r.sendInvitation(a, input).then(() => true), input.kind === "invite" ? "Invite sent" : "Application sent")),
    respondInvitation: (id, accept) => {
      const kind = db.invitations.find((i) => i.id === id)?.kind;
      const msg = !accept ? "Declined" : kind === "application" ? "Player added to roster" : "Welcome to the roster";
      return ok(run((r, a) => r.respondInvitation(a, id, accept).then(() => true), msg));
    },
    cancelInvitation: (id) => ok(run((r, a) => r.cancelInvitation(a, id).then(() => true), "Withdrawn")),
    createScrim: (input) => run((r, a) => r.createScrim(a, input), "Scrim posted"),
    cancelScrim: (id) => ok(run((r, a) => r.cancelScrim(a, id).then(() => true), "Scrim cancelled")),
    requestScrim: (sid, tid, msg) => ok(run((r, a) => r.requestScrim(a, sid, tid, msg).then(() => true), "Scrim request sent")),
    respondScrimRequest: (id, accept) =>
      ok(run((r, a) => r.respondScrimRequest(a, id, accept).then(() => true), accept ? "Scrim scheduled" : "Request declined")),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
