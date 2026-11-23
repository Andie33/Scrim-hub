"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { ArrowLeft, Check, Crown, LogOut, MailPlus, Pencil, Plus, Send, Trash2, UserMinus, UsersRound, X } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState, Stat, Tabs } from "@/components/ui/misc";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/field";
import { Avatar, TeamLogo } from "@/components/game/avatar";
import { RankBadge } from "@/components/game/rank-badge";
import { RoleIcon, RolePill, ROLE_COLORS } from "@/components/game/role-icon";
import { ScrimCard } from "@/components/game/scrim-card";
import { ApplyToTeamModal, InvitePlayerModal, PostScrimModal } from "@/components/game/action-modals";
import { TeamForm } from "@/components/game/team-form";
import { ROLES, type Profile, type Role } from "@/lib/types";
import { rankIndex, teamAverageRank, timeAgo } from "@/lib/utils";

type Tab = "roster" | "recruit" | "applications" | "scrims";

function TeamDetail({ id }: { id: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const app = useApp();
  const { db, me, teamById, profileById } = app;
  const team = teamById.get(id);
  const [tab, setTab] = useState<Tab>((params.get("tab") as Tab) || "roster");
  const [editOpen, setEditOpen] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [postOpen, setPostOpen] = useState(false);
  const [disbandOpen, setDisbandOpen] = useState(false);
  const [invitee, setInvitee] = useState<Profile | null>(null);

  const pending = useMemo(() => db.invitations.filter((i) => i.teamId === id && i.status === "pending"), [db.invitations, id]);
  const applications = pending.filter((i) => i.kind === "application");
  const sentInvites = pending.filter((i) => i.kind === "invite");

  const prospects = useMemo(() => {
    if (!team) return [];
    const memberIds = new Set(team.members.map((m) => m.profileId));
    const invited = new Set(pending.map((i) => i.profileId));
    return db.profiles
      .filter((p) => !memberIds.has(p.id) && !invited.has(p.id) && p.lookingForTeam && p.region === team.region && rankIndex(p.rank) >= rankIndex(team.minRank))
      .map((p) => ({ p, match: p.roles.some((r) => team.openRoles.includes(r)) }))
      .sort((a, b) => Number(b.match) - Number(a.match));
  }, [db.profiles, team, pending]);

  if (!team)
    return (
      <EmptyState
        icon={<UsersRound className="size-5" />}
        title="Team not found"
        description="It may have been disbanded."
        action={<ButtonLink href="/teams">Back to teams</ButtonLink>}
      />
    );

  const isOwner = team.ownerId === me?.id;
  const myMembership = team.members.find((m) => m.profileId === me?.id);
  const isCaptain = isOwner || !!myMembership?.isCaptain;
  const myApplication = pending.find((i) => i.kind === "application" && i.profileId === me?.id);
  const avg = teamAverageRank(team, profileById);
  const scrims = db.scrims
    .filter((s) => s.teamId === team.id || s.opponentTeamId === team.id)
    .sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt));
  const total = team.record.wins + team.record.losses;

  const starters = team.members.slice(0, 5);
  const subs = team.members.slice(5);
  const emptySlots = Math.max(0, 5 - starters.length);

  const tabs: { value: Tab; label: string; count?: number }[] = [
    { value: "roster", label: "Roster", count: team.members.length },
    ...(isCaptain
      ? [
          { value: "recruit" as Tab, label: "Recruit", count: sentInvites.length },
          { value: "applications" as Tab, label: "Applications", count: applications.length },
        ]
      : []),
    { value: "scrims", label: "Scrims", count: scrims.filter((s) => s.status !== "cancelled").length },
  ];
  const activeTab = tabs.some((t) => t.value === tab) ? tab : "roster";

  return (
    <>
      <Link href="/teams" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> All teams
      </Link>

      {/* Header */}
      <div className="relative mb-6 animate-fade-up overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(80% 120% at 0% 0%, hsl(${team.hue} 70% 35% / 0.45), transparent 60%)` }} />
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
        <div className="pointer-events-none absolute -right-10 top-0 h-full w-40 skew-x-[-18deg] bg-gradient-to-b from-accent/20 to-transparent" />
        <div className="relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
          <TeamLogo tag={team.tag} hue={team.hue} size="xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold uppercase sm:text-4xl">{team.name}</h1>
              {team.recruiting ? <Badge tone="accent" dot>Recruiting</Badge> : <Badge>Not recruiting</Badge>}
              {isCaptain && <Badge tone="info">{isOwner ? "Owner" : "Captain"}</Badge>}
            </div>
            <p className="mt-1 font-mono text-sm text-faint">
              [{team.tag}] · {team.region} · Min. {team.minRank} · Founded {new Date(team.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
            </p>
            <p className="mt-3 max-w-2xl text-muted">{team.description}</p>
            {team.openRoles.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Looking for</span>
                {team.openRoles.map((r) => (
                  <RolePill key={r} role={r} size="sm" main />
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-4 lg:items-end">
            <div className="flex gap-6">
              <Stat label="Record" value={`${team.record.wins}–${team.record.losses}`} sub={total ? `${Math.round((team.record.wins / total) * 100)}% WR` : "—"} />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-faint">Avg rank</p>
                <div className="mt-2">{avg ? <RankBadge rank={avg.rank} tier={avg.rankTier} /> : "—"}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {isCaptain && (
                <>
                  <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                    <Pencil className="size-3.5" /> Edit
                  </Button>
                  <Button size="sm" onClick={() => setPostOpen(true)}>
                    <Plus className="size-3.5" /> Post scrim
                  </Button>
                </>
              )}
              {!myMembership &&
                (myApplication ? (
                  <Button variant="outline" size="sm" onClick={() => app.cancelInvitation(myApplication.id)}>
                    <X className="size-3.5" /> Withdraw application
                  </Button>
                ) : team.recruiting ? (
                  <Button size="sm" onClick={() => setApplyOpen(true)}>
                    <Send className="size-3.5" /> Apply to join
                  </Button>
                ) : null)}
              {myMembership && !isOwner && (
                <Button variant="danger" size="sm" onClick={() => app.removeMember(team.id, me!.id)}>
                  <LogOut className="size-3.5" /> Leave
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <Tabs value={activeTab} onChange={setTab} tabs={tabs} />
      </div>

      {activeTab === "roster" && (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {starters.map((m, i) => {
              const p = profileById.get(m.profileId);
              if (!p) return null;
              return (
                <Card key={m.profileId} interactive className="group animate-fade-up overflow-hidden" style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="h-1" style={{ background: ROLE_COLORS[m.role] }} />
                  <div className="flex flex-col items-center p-5 text-center">
                    <Link href={`/players/view?id=${p.id}`} className="flex flex-col items-center">
                      <div className="relative">
                        <Avatar name={p.displayName} hue={p.hue} size="lg" />
                        {(m.isCaptain || team.ownerId === p.id) && (
                          <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-amber-400 text-black" title="Captain">
                            <Crown className="size-3.5" />
                          </span>
                        )}
                      </div>
                      <p className="mt-3 font-display text-lg font-bold group-hover:text-accent-hot">{p.displayName}</p>
                      <p className="font-mono text-[11px] text-faint">{p.riotId}</p>
                    </Link>
                    <div className="mt-3 flex flex-col items-center gap-1.5">
                      <RankBadge rank={p.rank} tier={p.rankTier} size="sm" />
                      {isCaptain ? (
                        <Select
                          value={m.role}
                          onChange={(e) => app.setMemberRole(team.id, p.id, e.target.value as Role)}
                          className="h-8 text-xs"
                          aria-label={`Role for ${p.displayName}`}
                        >
                          {ROLES.map((r) => (
                            <option key={r}>{r}</option>
                          ))}
                        </Select>
                      ) : (
                        <RolePill role={m.role} size="sm" main />
                      )}
                    </div>
                    {isCaptain && team.ownerId !== p.id && (
                      <button
                        onClick={() => app.removeMember(team.id, p.id)}
                        className="mt-3 inline-flex items-center gap-1 text-xs text-faint opacity-100 transition-opacity hover:text-accent sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
                      >
                        <UserMinus className="size-3.5" /> Remove
                      </button>
                    )}
                  </div>
                </Card>
              );
            })}
            {Array.from({ length: emptySlots }).map((_, i) => {
              const role = team.openRoles[i];
              return (
                <button
                  key={`empty-${i}`}
                  onClick={() => (isCaptain ? setTab("recruit") : !myMembership && team.recruiting && setApplyOpen(true))}
                  className="group flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface/40 p-5 text-center transition-colors hover:border-accent hover:bg-accent/5 cursor-pointer"
                >
                  <span className="grid size-16 place-items-center rounded-xl border border-dashed border-line-strong text-faint transition-colors group-hover:border-accent group-hover:text-accent">
                    {role ? <RoleIcon role={role} className="size-6" /> : <Plus className="size-6" />}
                  </span>
                  <p className="mt-3 font-display text-sm font-semibold uppercase tracking-wider text-muted">{role ? `Open: ${role}` : "Open slot"}</p>
                  <p className="mt-1 text-xs text-faint">{isCaptain ? "Find a player" : team.recruiting && !myMembership ? "Apply for this spot" : "—"}</p>
                </button>
              );
            })}
          </div>
          {subs.length > 0 && (
            <div>
              <h3 className="mb-3 font-display text-sm font-semibold uppercase tracking-[0.14em] text-muted">Substitutes</h3>
              <div className="flex flex-wrap gap-3">
                {subs.map((m) => {
                  const p = profileById.get(m.profileId);
                  return p ? (
                    <Link key={m.profileId} href={`/players/view?id=${p.id}`} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 hover:border-line-strong">
                      <Avatar name={p.displayName} hue={p.hue} size="sm" />
                      <div>
                        <p className="font-semibold">{p.displayName}</p>
                        <RolePill role={m.role} size="sm" />
                      </div>
                    </Link>
                  ) : null;
                })}
              </div>
            </div>
          )}
          {isOwner && (
            <div className="flex justify-end">
              <Button variant="ghost" size="sm" onClick={() => setDisbandOpen(true)} className="text-faint hover:text-accent">
                <Trash2 className="size-3.5" /> Disband team
              </Button>
            </div>
          )}
        </div>
      )}

      {activeTab === "recruit" && isCaptain && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">Prospects</h3>
              <span className="text-xs text-faint">
                LFT · {team.region} · {team.minRank}+
              </span>
            </div>
            {prospects.length === 0 ? (
              <EmptyState icon={<UsersRound className="size-5" />} title="No prospects right now" description="Loosen your minimum rank or check the full player search." action={<ButtonLink href="/players" variant="outline">Search all players</ButtonLink>} />
            ) : (
              <div className="space-y-2">
                {prospects.map(({ p, match }) => (
                  <Card key={p.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                    <Link href={`/players/view?id=${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar name={p.displayName} hue={p.hue} size="md" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-display text-lg font-bold">{p.displayName}</p>
                          {match && <Badge tone="success">Role match</Badge>}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          <RankBadge rank={p.rank} tier={p.rankTier} size="sm" />
                          {p.roles.map((r, i) => (
                            <RolePill key={r} role={r} size="sm" main={i === 0} />
                          ))}
                        </div>
                      </div>
                    </Link>
                    <Button size="sm" onClick={() => setInvitee(p)}>
                      <MailPlus className="size-3.5" /> Invite
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </div>
          <Card className="h-fit">
            <div className="px-5 pt-5">
              <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">Pending invites</h3>
            </div>
            <div className="space-y-1 p-3">
              {sentInvites.length === 0 ? (
                <p className="p-2 text-sm text-muted">No outstanding invites.</p>
              ) : (
                sentInvites.map((i) => {
                  const p = profileById.get(i.profileId);
                  return (
                    <div key={i.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-2">
                      {p && <Avatar name={p.displayName} hue={p.hue} size="sm" />}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{p?.displayName}</p>
                        <p className="text-xs text-faint">
                          {i.role} · {timeAgo(i.createdAt)}
                        </p>
                      </div>
                      <button onClick={() => app.cancelInvitation(i.id)} className="rounded-md p-1.5 text-faint hover:bg-surface-3 hover:text-accent cursor-pointer" aria-label="Cancel invite">
                        <X className="size-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>
      )}

      {activeTab === "applications" && isCaptain && (
        <div>
          {applications.length === 0 ? (
            <EmptyState icon={<Send className="size-5" />} title="No applications" description={team.recruiting ? "Applications will show up here." : "Turn on recruiting to accept applications."} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {applications.map((i) => {
                const p = profileById.get(i.profileId);
                if (!p) return null;
                return (
                  <Card key={i.id} className="p-5">
                    <div className="flex items-start gap-3">
                      <Avatar name={p.displayName} hue={p.hue} size="md" />
                      <div className="min-w-0 flex-1">
                        <Link href={`/players/view?id=${p.id}`} className="font-display text-lg font-bold hover:text-accent-hot">
                          {p.displayName}
                        </Link>
                        <p className="font-mono text-xs text-faint">{p.riotId}</p>
                      </div>
                      <span className="text-xs text-faint">{timeAgo(i.createdAt)}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <RankBadge rank={p.rank} tier={p.rankTier} size="sm" />
                      <span className="text-xs text-faint">applying as</span>
                      <RolePill role={i.role} size="sm" main />
                    </div>
                    {i.message && <p className="mt-3 rounded-lg bg-surface-2 p-3 text-sm text-muted">“{i.message}”</p>}
                    <div className="mt-4 flex justify-end gap-2">
                      <Button size="sm" variant="ghost" onClick={() => app.respondInvitation(i.id, false)}>
                        Pass
                      </Button>
                      <Button size="sm" onClick={() => app.respondInvitation(i.id, true)}>
                        <Check className="size-3.5" /> Accept
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === "scrims" && (
        <div className="space-y-3">
          {scrims.length === 0 ? (
            <EmptyState icon={<Plus className="size-5" />} title="No scrims yet" action={isCaptain ? <Button onClick={() => setPostOpen(true)}>Post a scrim</Button> : undefined} />
          ) : (
            scrims.map((s) => (
              <ScrimCard
                key={s.id}
                scrim={s}
                team={teamById.get(s.teamId)}
                opponent={s.opponentTeamId ? teamById.get(s.opponentTeamId) : undefined}
                action={
                  isCaptain && s.teamId === team.id && (s.status === "open" || s.status === "scheduled") ? (
                    <Button size="sm" variant="ghost" onClick={() => app.cancelScrim(s.id)}>
                      Cancel scrim
                    </Button>
                  ) : undefined
                }
              />
            ))
          )}
        </div>
      )}

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit team" className="sm:max-w-2xl">
        <TeamForm
          submitLabel="Save"
          showOwnerRole={false}
          initial={{ ...team, ownerRole: "Flex" }}
          onCancel={() => setEditOpen(false)}
          onSubmit={async ({ ownerRole: _o, ...patch }) => {
            if (await app.updateTeam(team.id, patch)) setEditOpen(false);
          }}
        />
      </Modal>
      <Modal open={disbandOpen} onClose={() => setDisbandOpen(false)} title="Disband team?" description="This removes the roster, invites and scrim posts. It can't be undone.">
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDisbandOpen(false)}>
            Keep team
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              if (await app.deleteTeam(team.id)) router.push("/teams");
            }}
          >
            Disband
          </Button>
        </div>
      </Modal>
      <ApplyToTeamModal team={team} open={applyOpen} onClose={() => setApplyOpen(false)} />
      <PostScrimModal open={postOpen} onClose={() => setPostOpen(false)} defaultTeamId={team.id} />
      <InvitePlayerModal player={invitee} open={!!invitee} onClose={() => setInvitee(null)} defaultTeamId={team.id} />
    </>
  );
}

function TeamFromQuery() {
  const id = useSearchParams().get("id") ?? "";
  return <TeamDetail key={id} id={id} />;
}

export default function TeamPage() {
  return (
    <Suspense>
      <TeamFromQuery />
    </Suspense>
  );
}
