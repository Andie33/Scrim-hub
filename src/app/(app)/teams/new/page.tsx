"use client";

import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/app-provider";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { TeamForm } from "@/components/game/team-form";

export default function NewTeamPage() {
  const { me, createTeam } = useApp();
  const router = useRouter();
  if (!me) return null;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="New roster" title="Create a team" description="You'll be the owner and captain. Invite players or open applications once it's live." />
      <Card className="p-6">
        <TeamForm
          submitLabel="Create team"
          initial={{
            name: "",
            tag: "",
            region: me.region,
            description: "",
            recruiting: true,
            openRoles: [],
            minRank: me.rank,
            ownerRole: me.roles[0] ?? "Flex",
          }}
          onCancel={() => router.back()}
          onSubmit={async (d) => {
            const id = await createTeam(d);
            if (id) router.push(`/teams/view?id=${id}`);
          }}
        />
      </Card>
    </div>
  );
}
