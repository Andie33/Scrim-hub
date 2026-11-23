"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ExternalLink, LogOut } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/misc";
import { ProfileFields, validateDraft, type ProfileDraft } from "@/components/game/profile-fields";
import { PlayerCard } from "@/components/game/player-card";

export default function ProfilePage() {
  const { me, user, mode, updateProfile, signOut } = useApp();
  const router = useRouter();
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (me && !draft) {
      const { id: _id, createdAt: _c, stats: _s, hue: _h, ...rest } = me;
      setDraft(rest);
    }
  }, [me, draft]);

  if (!me || !draft) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateDraft(draft);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    await updateProfile({ ...draft, displayName: draft.displayName.trim(), riotId: draft.riotId.trim() });
    setBusy(false);
  };

  return (
    <>
      <PageHeader
        eyebrow="Account"
        title="Your profile"
        description="Keep your card current — captains filter on rank, role and availability."
        actions={
          <Link href={`/players/view?id=${me.id}`} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
            View public profile <ExternalLink className="size-3.5" />
          </Link>
        }
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <form onSubmit={save}>
          <Card className="p-6">
            <ProfileFields draft={draft} onChange={setDraft} errors={errors} />
            <div className="mt-8 flex justify-end gap-2 border-t border-line pt-6">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  const { id: _id, createdAt: _c, stats: _s, hue: _h, ...rest } = me;
                  setDraft(rest);
                  setErrors({});
                }}
              >
                Discard
              </Button>
              <Button type="submit" loading={busy}>
                Save changes
              </Button>
            </div>
          </Card>
        </form>
        <div className="space-y-6">
          <div className="lg:sticky lg:top-24 space-y-6">
            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Live preview</p>
              <PlayerCard player={{ ...me, ...draft }} isMe />
            </div>
            <Card>
              <CardHeader title="Account" />
              <div className="space-y-3 p-5 pt-4 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-faint">Email</span>
                  <span className="truncate">{user?.email}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-faint">Backend</span>
                  <span>{mode === "supabase" ? "Supabase" : "Demo (local)"}</span>
                </div>
                <Button
                  variant="danger"
                  className="mt-2 w-full"
                  onClick={async () => {
                    await signOut();
                    router.push("/");
                  }}
                >
                  <LogOut className="size-4" /> Sign out
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
