"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Lock, Mail, Zap } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/field";

function LoginForm() {
  const { signIn, signInDemo, mode, user, ready } = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"form" | "demo" | null>(null);

  useEffect(() => {
    if (ready && user) router.replace(safeNext);
  }, [ready, user, router, safeNext]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy("form");
    try {
      await signIn(email, password);
      router.replace(safeNext);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setBusy(null);
    }
  };

  const demo = async () => {
    setBusy("demo");
    await signInDemo();
    router.replace(safeNext);
  };

  return (
    <div className="w-full max-w-md animate-fade-up">
      <h1 className="font-display text-4xl font-bold uppercase tracking-tight">Welcome back</h1>
      <p className="mt-2 text-muted">Log in to check invites and tonight&apos;s scrims.</p>

      {mode === "demo" && (
        <button
          onClick={demo}
          disabled={busy !== null}
          className="group mt-8 flex w-full items-center gap-4 rounded-xl border border-accent/40 bg-accent/5 p-4 text-left transition-all hover:bg-accent/10 hover:glow-red cursor-pointer disabled:opacity-60"
        >
          <span className="grid size-10 place-items-center rounded-lg bg-accent text-white">
            <Zap className="size-5" />
          </span>
          <span className="flex-1">
            <span className="block font-display font-bold uppercase tracking-wide">{busy === "demo" ? "Loading…" : "Try the demo account"}</span>
            <span className="block text-sm text-muted">Jump in as Shaheen, IGL of Crimson Protocol</span>
          </span>
        </button>
      )}

      <div className="my-8 flex items-center gap-4 text-xs uppercase tracking-widest text-faint">
        <span className="h-px flex-1 bg-line" />
        or with email
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" required icon={<Mail className="size-4" />} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            icon={<Lock className="size-4" />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <FieldError>{error}</FieldError>
        <Button type="submit" size="lg" className="w-full" loading={busy === "form"}>
          Log in
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New to ScrimHub?{" "}
        <Link href="/signup" className="font-semibold text-accent hover:text-accent-hot">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
