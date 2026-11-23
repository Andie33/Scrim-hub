"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Lock, Mail, MailCheck, User } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/field";
import { defaultDraft, ProfileFields, validateDraft, type ProfileDraft } from "@/components/game/profile-fields";
import { cn } from "@/lib/utils";

export default function SignupPage() {
  const { signUp, user, ready } = useApp();
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [draft, setDraft] = useState<ProfileDraft>(() => defaultDraft());
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && user && step !== 3) router.replace("/dashboard");
  }, [ready, user, router, step]);

  const nextStep = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (draft.displayName.trim().length < 2) errs.displayName = "At least 2 characters.";
    if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = "Enter a valid email.";
    if (password.length < 8) errs.password = "Use at least 8 characters.";
    setErrors(errs);
    if (!Object.keys(errs).length) setStep(2);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateDraft(draft);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const { needsConfirmation } = await signUp(email, password, { ...draft, riotId: draft.riotId.trim(), displayName: draft.displayName.trim() });
      if (needsConfirmation) setStep(3);
      else router.replace("/dashboard");
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Sign up failed" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={cn("w-full animate-fade-up", step === 2 ? "max-w-2xl" : "max-w-md")}>
      {step !== 3 && (
        <div className="mb-8 flex items-center gap-3">
          {[1, 2].map((s) => (
            <div key={s} className="flex flex-1 items-center gap-3">
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-md font-display text-xs font-bold transition-colors",
                  step >= s ? "bg-accent text-white" : "border border-line-strong text-faint",
                )}
              >
                {s}
              </span>
              <span className={cn("text-xs font-semibold uppercase tracking-wider", step >= s ? "text-fg" : "text-faint")}>
                {s === 1 ? "Account" : "Player card"}
              </span>
              {s === 1 && <span className={cn("h-px flex-1", step > 1 ? "bg-accent" : "bg-line")} />}
            </div>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.form key="s1" noValidate onSubmit={nextStep} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
            <h1 className="font-display text-4xl font-bold uppercase tracking-tight">Create account</h1>
            <p className="text-muted">Free forever for players. Takes about a minute.</p>
            <div className="pt-4">
              <Label htmlFor="name">Display name</Label>
              <Input id="name" icon={<User className="size-4" />} value={draft.displayName} maxLength={24} onChange={(e) => setDraft({ ...draft, displayName: e.target.value })} />
              <FieldError>{errors.displayName}</FieldError>
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" icon={<Mail className="size-4" />} value={email} onChange={(e) => setEmail(e.target.value)} />
              <FieldError>{errors.email}</FieldError>
            </div>
            <div>
              <Label htmlFor="password" hint="8+ characters">
                Password
              </Label>
              <Input id="password" type="password" autoComplete="new-password" icon={<Lock className="size-4" />} value={password} onChange={(e) => setPassword(e.target.value)} />
              <FieldError>{errors.password}</FieldError>
            </div>
            <Button type="submit" size="lg" className="w-full">
              Continue
            </Button>
            <p className="pt-2 text-center text-sm text-muted">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-accent hover:text-accent-hot">
                Log in
              </Link>
            </p>
          </motion.form>
        )}

        {step === 2 && (
          <motion.form key="s2" noValidate onSubmit={submit} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <h1 className="font-display text-4xl font-bold uppercase tracking-tight">Your player card</h1>
            <p className="mb-8 mt-2 text-muted">This is what captains see when they scout you.</p>
            <ProfileFields draft={draft} onChange={setDraft} errors={errors} showDisplayName={false} />
            <FieldError>{errors.form}</FieldError>
            <div className="mt-8 flex items-center justify-between gap-3">
              <Button type="button" variant="ghost" onClick={() => setStep(1)}>
                <ArrowLeft className="size-4" /> Back
              </Button>
              <Button type="submit" size="lg" loading={busy}>
                Create account
              </Button>
            </div>
          </motion.form>
        )}

        {step === 3 && (
          <motion.div key="s3" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-accent/15 text-accent">
              <MailCheck className="size-8" />
            </span>
            <h1 className="mt-6 font-display text-3xl font-bold uppercase">Check your inbox</h1>
            <p className="mt-2 text-muted">We sent a confirmation link to {email}. Confirm it, then log in.</p>
            <Link href="/login" className="mt-6 inline-block font-semibold text-accent">
              Go to login →
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
