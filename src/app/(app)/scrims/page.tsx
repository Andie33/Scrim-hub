"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { CalendarX, Check, Plus, Swords, X } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { useNow } from "@/lib/hooks/use-now";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChipGroup, Select, Toggle } from "@/components/ui/field";
import { EmptyState, PageHeader, Tabs } from "@/components/ui/misc";
import { TeamLogo } from "@/components/game/avatar";
import { ScrimCard } from "@/components/game/scrim-card";
import { PostScrimModal, RequestScrimModal } from "@/components/game/action-modals";
import { REGIONS, SCRIM_FORMATS, type Region, type ScrimFormat, type ScrimPost } from "@/lib/types";
import { rankIndex, teamAverageRank, timeAgo } from "@/lib/utils";

type Tab = "browse" | "mine" | "history";
type When = "any" | "today" | "week";

function ScrimFinder() {
  const params = useSearchParams();
  const { db, me, myTeams, captainTeams, teamById, profileById, respondScrimRequest, cancelScrim } = useApp();
  const now = useNow();
  const [tab, setTab] = useState<Tab>((params.get("tab") as Tab) || "browse");
  const [regions, setRegions] = useState<Region[]>(me ? [me.region] : []);
  const [formats, setFormats] = useState<ScrimFormat[]>([]);
  const [when, setWhen] = useState<When>("any");
  const [fitOnly, setFitOnly] = useState(false);
  const [postOpen, setPostOpen] = useState(false);
  const [requestFor, setRequestFor] = useState<ScrimPost | null>(null);

  const myTeamIds = useMemo(() => new Set(myTeams.map((t) => t.id)), [myTeams]);
  const capIds = useMemo(() => new Set(captainTeams.map((t) => t.id)), [captainTeams]);

  // Ranks of my captained teams, used for "fits my team" filtering
  const myRankIdx = useMemo(
    () => captainTeams.map((t) => teamAverageRank(t, profileById)).filter(Boolean).map((r) => rankIndex(r!.rank)),
    [captainTeams, profileById],
  );

  const sentRequests = useMemo(() => db.scrimRequests.filter((r) => capIds.has(r.teamId)), [db.scrimRequests, capIds]);
  const requestedPostIds = new Set(sentRequests.filter((r) => r.status === "pending").map((r) => r.postId));

  const browse = useMemo(() => {
    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);
    return db.scrims
      .filter((s) => s.status === "open" && new Date(s.scheduledAt).getTime() > now && !myTeamIds.has(s.teamId))
      .filter((s) => !regions.length || regions.includes(s.region))
      .filter((s) => !formats.length || formats.includes(s.format))
      .filter((s) => {
        const t = new Date(s.scheduledAt).getTime();
        if (when === "today") return t <= endOfToday.getTime();
        if (when === "week") return t <= now + 7 * 86_400_000;
        return true;
      })
      .filter((s) => !fitOnly || myRankIdx.some((ri) => ri >= rankIndex(s.minRank) && ri <= rankIndex(s.maxRank)))
      .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  }, [db.scrims, now, myTeamIds, regions, formats, when, fitOnly, myRankIdx]);

  const mine = db.scrims
    .filter((s) => (myTeamIds.has(s.teamId) || (s.opponentTeamId && myTeamIds.has(s.opponentTeamId))) && (s.status === "open" || s.status === "scheduled") && new Date(s.scheduledAt).getTime() > now - 3_600_000)
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));

  const history = db.scrims
    .filter((s) => (myTeamIds.has(s.teamId) || (s.opponentTeamId && myTeamIds.has(s.opponentTeamId))) && (s.status === "completed" || s.status === "cancelled" || new Date(s.scheduledAt).getTime() <= now - 3_600_000))
    .sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt));

  const incomingCount = db.scrimRequests.filter((r) => r.status === "pending" && mine.some((s) => s.id === r.postId && capIds.has(s.teamId))).length;

  return (
    <>
      <PageHeader
        eyebrow="Practice"
        title="Scrim finder"
        description="Find teams at your level and lock in practice. Post a slot or challenge an open one."
        actions={
          <Button onClick={() => setPostOpen(true)}>
            <Plus className="size-4" /> Post scrim
          </Button>
        }
      />

      <div className="mb-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "browse", label: "Open scrims", count: browse.length },
            { value: "mine", label: "My scrims", count: incomingCount || mine.length },
            { value: "history", label: "History" },
          ]}
        />
      </div>

      {tab === "browse" && (
        <>
          <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 lg:flex-row lg:flex-wrap lg:items-center lg:gap-6">
            <ChipGroup options={REGIONS} value={regions} onChange={setRegions} size="sm" />
            <div className="hidden h-6 w-px bg-line lg:block" />
            <ChipGroup options={SCRIM_FORMATS} value={formats} onChange={setFormats} size="sm" />
            <div className="flex items-center gap-4 lg:ml-auto">
              <Select value={when} onChange={(e) => setWhen(e.target.value as When)} className="h-9 w-36 text-xs" aria-label="When">
                <option value="any">Any time</option>
                <option value="today">Today</option>
                <option value="week">Next 7 days</option>
              </Select>
              {captainTeams.length > 0 && <Toggle checked={fitOnly} onChange={setFitOnly} label="Fits my team" />}
            </div>
          </div>
          {browse.length === 0 ? (
            <EmptyState
              icon={<CalendarX className="size-5" />}
              title="No open scrims"
              description="Nothing matches right now. Post your own slot and let teams come to you."
              action={<Button onClick={() => setPostOpen(true)}>Post scrim</Button>}
            />
          ) : (
            <div className="grid gap-3 xl:grid-cols-2">
              {browse.map((s, i) => {
                const requested = requestedPostIds.has(s.id);
                return (
                  <div key={s.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                    <ScrimCard
                      scrim={s}
                      team={teamById.get(s.teamId)}
                      action={
                        requested ? (
                          <Badge tone="warning">Request pending</Badge>
                        ) : (
                          <Button size="sm" onClick={() => setRequestFor(s)}>
                            <Swords className="size-3.5" /> Request scrim
                          </Button>
                        )
                      }
                    />
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === "mine" && (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-[0.14em]">Upcoming</h2>
            {mine.length === 0 ? (
              <EmptyState icon={<Swords className="size-5" />} title="No upcoming scrims" description="Post a scrim or request one from the open list." />
            ) : (
              <div className="space-y-3">
                {mine.map((s) => {
                  const hosting = capIds.has(s.teamId);
                  const reqs = db.scrimRequests.filter((r) => r.postId === s.id && r.status === "pending");
                  return (
                    <ScrimCard
                      key={s.id}
                      scrim={s}
                      team={teamById.get(s.teamId)}
                      opponent={s.opponentTeamId ? teamById.get(s.opponentTeamId) : undefined}
                      action={
                        hosting ? (
                          <Button size="sm" variant="ghost" onClick={() => cancelScrim(s.id)}>
                            Cancel
                          </Button>
                        ) : undefined
                      }
                      footer={
                        hosting && s.status === "open" ? (
                          reqs.length ? (
                            <div className="space-y-2">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                                {reqs.length} challenger{reqs.length > 1 ? "s" : ""}
                              </p>
                              {reqs.map((r) => {
                                const t = teamById.get(r.teamId);
                                const avg = t && teamAverageRank(t, profileById);
                                return (
                                  <div key={r.id} className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-3 sm:flex-row sm:items-center">
                                    {t && <TeamLogo tag={t.tag} hue={t.hue} size="sm" />}
                                    <div className="min-w-0 flex-1">
                                      <Link href={`/teams/view?id=${r.teamId}`} className="font-semibold hover:text-accent">
                                        {t?.name}
                                      </Link>
                                      <span className="ml-2 text-xs text-faint">
                                        {avg ? `${avg.rank} avg` : ""} · {timeAgo(r.createdAt, now)}
                                      </span>
                                      {r.message && <p className="text-sm text-muted">“{r.message}”</p>}
                                    </div>
                                    <div className="flex gap-2">
                                      <Button size="sm" variant="ghost" onClick={() => respondScrimRequest(r.id, false)}>
                                        <X className="size-3.5" />
                                      </Button>
                                      <Button size="sm" onClick={() => respondScrimRequest(r.id, true)}>
                                        <Check className="size-3.5" /> Lock in
                                      </Button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-sm text-faint">Waiting for challengers…</p>
                          )
                        ) : undefined
                      }
                    />
                  );
                })}
              </div>
            )}
          </section>

          {sentRequests.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-[0.14em]">Requests you sent</h2>
              <div className="overflow-hidden rounded-2xl border border-line">
                {sentRequests.map((r) => {
                  const s = db.scrims.find((x) => x.id === r.postId);
                  const host = s && teamById.get(s.teamId);
                  return (
                    <div key={r.id} className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3 last:border-0">
                      {host && <TeamLogo tag={host.tag} hue={host.hue} size="xs" />}
                      <p className="min-w-0 flex-1 truncate text-sm">
                        <span className="text-muted">{teamById.get(r.teamId)?.tag} → </span>
                        <span className="font-semibold">{host?.name}</span>
                        <span className="text-faint"> · {s?.format}</span>
                      </p>
                      <Badge tone={r.status === "accepted" ? "success" : r.status === "declined" ? "neutral" : "warning"}>{r.status}</Badge>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {tab === "history" && (
        <div className="space-y-3">
          {history.length === 0 ? (
            <EmptyState icon={<CalendarX className="size-5" />} title="No history yet" description="Completed and cancelled scrims will appear here." />
          ) : (
            history.map((s) => <ScrimCard key={s.id} scrim={s} team={teamById.get(s.teamId)} opponent={s.opponentTeamId ? teamById.get(s.opponentTeamId) : undefined} />)
          )}
        </div>
      )}

      <PostScrimModal open={postOpen} onClose={() => setPostOpen(false)} />
      <RequestScrimModal
        scrimId={requestFor?.id ?? null}
        hostTeam={requestFor ? teamById.get(requestFor.teamId) : undefined}
        open={!!requestFor}
        onClose={() => setRequestFor(null)}
      />
    </>
  );
}

export default function ScrimsPage() {
  return (
    <Suspense>
      <ScrimFinder />
    </Suspense>
  );
}
