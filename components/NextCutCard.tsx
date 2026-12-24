"use client";

import { PATTERNS, type Area } from "@/lib/data";
import {
  cutState,
  formatCountdown,
  formatDuration,
  formatTime12,
  karachiNow,
  msUntil,
} from "@/lib/schedule";
import { useNow } from "@/lib/useNow";

export function NextCutCard({ area }: { area: Area }) {
  const now = useNow();
  const cuts = PATTERNS[area.pattern];

  if (cuts.length === 0) {
    return (
      <div className="rounded-3xl border border-emerald-400/30 bg-emerald-500/10 p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
          Good news
        </p>
        <p className="mt-1 text-2xl font-extrabold text-emerald-200">
          No scheduled cuts
        </p>
        <p className="mt-2 text-sm text-emerald-100/80">
          {area.name} ka feeder load-shed exempt hai. Scheduled load-shedding
          nahi hogi.
        </p>
      </div>
    );
  }

  if (!now) {
    return (
      <div
        className="h-48 animate-pulse rounded-3xl bg-navy-900"
        aria-hidden="true"
      />
    );
  }

  const { minutes, seconds } = karachiNow(now);
  const { active, next } = cutState(cuts, minutes);

  if (active) {
    const msLeft = msUntil(active.endMin, minutes, seconds);
    return (
      <div className="rounded-3xl border border-red-400/40 bg-gradient-to-br from-red-600 to-red-800 p-5 shadow-lg shadow-red-950/40">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-red-100">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
          </span>
          Light is off now
        </p>
        <p className="mt-3 text-sm text-red-100">
          Scheduled cut · ends {formatTime12(active.end)}
          {active.endMin >= 1440 ? " (+1 day)" : ""}
        </p>
        <p className="mt-1 text-4xl font-extrabold tabular-nums tracking-tight">
          {formatCountdown(msLeft)}
        </p>
        <p className="text-xs text-red-100/80">until light is back</p>
        {next && (
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-black/20 px-3 py-2 text-sm">
            <span className="text-red-50/90">Next cut</span>
            <span className="font-semibold tabular-nums">
              {formatTime12(next.start)} – {formatTime12(next.end)}
              {next.endMin >= 1440 ? " (+1)" : ""}
            </span>
          </div>
        )}
      </div>
    );
  }

  if (next) {
    const msLeft = msUntil(next.startMin, minutes, seconds);
    const duration = next.endMin - next.startMin;
    return (
      <div className="rounded-3xl border border-volt-400/40 bg-gradient-to-br from-navy-800 to-navy-900 p-5 shadow-lg shadow-black/30">
        <p className="text-xs font-semibold uppercase tracking-widest text-volt-400">
          Next cut{next.isTomorrow ? " · tomorrow" : ""}
        </p>
        <p className="mt-2 text-3xl font-extrabold tabular-nums tracking-tight">
          {formatTime12(next.start)}{" "}
          <span className="text-slate-500">–</span> {formatTime12(next.end)}
          {next.endMin >= 1440 ? (
            <span className="ml-2 align-middle text-sm font-semibold text-slate-400">
              +1 day
            </span>
          ) : null}
        </p>
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Starts in
          </p>
          <p className="text-4xl font-extrabold tabular-nums tracking-tight text-volt-400">
            {formatCountdown(msLeft)}
          </p>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-black/20 px-3 py-2 text-sm">
          <span className="text-slate-300">Duration</span>
          <span className="font-semibold">{formatDuration(duration)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-navy-900/70 p-5">
      <p className="text-lg font-bold">No more cuts in the next 24 hours</p>
    </div>
  );
}
