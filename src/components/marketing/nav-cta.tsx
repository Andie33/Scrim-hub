"use client";

import { useApp } from "../providers/app-provider";
import { ButtonLink } from "../ui/button";

export function NavCta() {
  const { ready, user } = useApp();
  if (ready && user)
    return (
      <ButtonLink href="/dashboard" size="sm">
        Open dashboard
      </ButtonLink>
    );
  return (
    <div className="flex items-center gap-2">
      <ButtonLink href="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
        Log in
      </ButtonLink>
      <ButtonLink href="/signup" size="sm">
        Sign up
      </ButtonLink>
    </div>
  );
}
