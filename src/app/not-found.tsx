import { ButtonLink } from "@/components/ui/button";
import { LogoMark } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-grid px-4 text-center">
      <div>
        <LogoMark className="mx-auto size-14" />
        <p className="mt-8 font-mono text-sm uppercase tracking-[0.3em] text-accent">Error 404</p>
        <h1 className="mt-3 font-display text-5xl font-bold uppercase">Off the map</h1>
        <p className="mt-3 text-muted">That page got smoked. Let&apos;s get you back to spawn.</p>
        <ButtonLink href="/" className="mt-8">
          Back to base
        </ButtonLink>
      </div>
    </div>
  );
}
