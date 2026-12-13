"use client";

import { motion } from "framer-motion";
import { Check, Swords } from "lucide-react";
import { Avatar, TeamLogo } from "../game/avatar";
import { RankBadge } from "../game/rank-badge";
import { RolePill } from "../game/role-icon";

const float = (delay: number) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
});

export function HeroVisual() {
  return (
    <div className="relative mx-auto h-[440px] w-full max-w-[520px] sm:h-[500px]">
      <div className="absolute inset-0 rounded-full bg-accent/20 blur-[100px]" />

      {/* Scrim match card */}
      <motion.div {...float(0.2)} className="absolute left-0 right-6 top-6 sm:right-10">
        <div className="clip-corner relative overflow-hidden border border-line-strong bg-surface-2/90 p-5 backdrop-blur-xl">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">● Scrim confirmed</span>
            <span className="font-mono text-[10px] text-faint">TONIGHT · 20:00</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <TeamLogo tag="CRP" hue={355} size="md" />
              <div>
                <p className="font-display text-base font-bold leading-tight">Crimson Protocol</p>
                <p className="text-[11px] text-faint">Immortal avg · NA</p>
              </div>
            </div>
            <div className="grid size-10 place-items-center rounded-full border border-accent/40 bg-accent/10">
              <Swords className="size-4 text-accent" />
            </div>
            <div className="flex items-center gap-3 text-right">
              <div className="hidden sm:block">
                <p className="font-display text-base font-bold leading-tight">Nova Vertex</p>
                <p className="text-[11px] text-faint">Ascendant avg · NA</p>
              </div>
              <TeamLogo tag="NVX" hue={200} size="md" />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            {["Ascent", "Lotus", "Haven"].map((m, i) => (
              <span key={m} className="flex-1 rounded-md border border-line bg-surface px-2 py-1.5 text-center text-[11px] text-muted">
                <span className="mr-1 font-mono text-faint">M{i + 1}</span>
                {m}
              </span>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Player card */}
      <motion.div {...float(0.45)} className="absolute bottom-16 left-4 w-64 sm:bottom-12 sm:left-[-1rem]">
        <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
          <div className="rounded-2xl border border-line-strong bg-surface/95 p-4 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <Avatar name="Toofan" hue={12} size="md" online />
              <div>
                <p className="font-display font-bold">Toofan</p>
                <p className="font-mono text-[11px] text-faint">Toofan#0001</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <RankBadge rank="Immortal" tier={3} size="sm" />
              <RolePill role="Duelist" main size="sm" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[
                ["K/D", "1.34"],
                ["HS%", "29"],
                ["ACS", "268"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-surface-2 py-1.5">
                  <p className="font-display text-sm font-bold">{v}</p>
                  <p className="text-[9px] uppercase tracking-wider text-faint">{k}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Invite toast */}
      <motion.div {...float(0.7)} className="absolute bottom-0 right-0 w-60 sm:bottom-24 sm:right-[-1rem]">
        <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}>
          <div className="rounded-xl border border-emerald-500/30 bg-surface-2/95 p-3.5 shadow-2xl backdrop-blur-xl">
            <div className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-500/15 text-emerald-400">
                <Check className="size-4" />
              </span>
              <div>
                <p className="text-sm font-semibold">zoya joined your roster</p>
                <p className="mt-0.5 text-xs text-muted">Controller · Ascendant 3</p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
