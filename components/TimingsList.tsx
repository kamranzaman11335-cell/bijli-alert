"use client";

import { PATTERNS, type Area } from "@/lib/data";
import {
  cutState,
  formatDuration,
  formatTime12,
  karachiNow,
  type CutOccurrence,
} from "@/lib/schedule";
import { useNow } from "@/lib/useNow";

type RowStatus = "done" | "now" | "next" | "upcoming" | "tomorrow";


function Row({
  order,
  cut,
  status,
}: {
  order: number;
  cut: CutOccurrence;
  status: RowStatus;
}) {
  const duration = cut.endMin - cut.startMin;
  const dim = status === "done";

  return (
    <li
      className={`flex items-center gap-3 rounded-2xl border px-3 py-3 ${
        status === "now"
          ? "border-red-400/50 bg-red-500/15"
          : status === "next"
            ? "border-volt-400/50 bg-volt-400/10"
            : "border-white/10 bg-navy-900/60"
      } ${dim ? "opacity-50" : ""}`}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
          status === "now"
            ? "bg-red-500 text-white"
            : status === "next"
              ? "bg-volt-400 text-navy-950"
              : "bg-white/10 text-slate-200"
        }`}
      >
        {order}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold tabular-nums sm:text-base">
          {formatTime12(cut.start)}{" "}
          <span className="font-normal text-slate-500">–</span>{" "}
          {formatTime12(cut.end)}
        </p>
        <p className="text-xs text-slate-400">
          {formatDuration(duration)}
          {cut.crossesMidnight ? " · ends next day" : ""}
        </p>
      </div>

      {status === "now" && (
        <span className="shrink-0 rounded-full bg-red-500 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
          Now
        </span>
      )}
      {status === "next" && (
        <span className="shrink-0 rounded-full bg-volt-400 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-navy-950">
          Up next
        </span>
      )}
      {status === "done" && (
        <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-300">
          Done
        </span>
      )}
    </li>
  );
}

export function TimingsList({ area }: { area: Area }) {
  const now = useNow();
  const cuts = PATTERNS[area.pattern];

  if (cuts.length === 0) {
    return (
      <div className="rounded-3xl border border-emerald-400/30 bg-emerald-500/10 p-5 text-sm text-emerald-100/90">
        Is feeder par koi scheduled cut nahi hai. Load-shed exempt.
      </div>
    );
  }

  if (!now) {
    return (
      <div
        className="h-72 animate-pulse rounded-3xl bg-navy-900"
        aria-hidden="true"
      />
    );
  }

  const { minutes } = karachiNow(now);
  const state = cutState(cuts, minutes);

  const statusOf = (cut: CutOccurrence): RowStatus => {
    if (cut.isTomorrow) return "tomorrow";
    if (state.active && state.active.index === cut.index) return "now";
    if (cut.endMin <= minutes) return "done";
    if (state.next && state.next.index === cut.index) return "next";
    return "upcoming";
  };

  const todayAllDone = state.today.every((c) => c.endMin <= minutes);
  const carryOver =
    state.active && state.active.startMin < 0 ? state.active : null;

  return (
    <div className="flex flex-col gap-5">
      {carryOver && (
        <div className="rounded-2xl border border-red-400/50 bg-red-500/15 px-4 py-3 text-sm text-red-100">
          <span className="font-bold">Abhi light off hai.</span> Pichle din{" "}
          {formatTime12(carryOver.start)} wala cut abhi chal raha hai. Yeh{" "}
          {formatTime12(carryOver.end)} par khatam hoga.
        </div>
      )}

      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-300">
            Today
          </h2>
          <span className="text-xs text-slate-400">
            {state.today.length} cuts · {formatDuration(state.todayTotalMin)} total
          </span>
        </div>
        <ul className="flex flex-col gap-2">
          {state.today.map((cut) => (
            <Row
              key={`today-${cut.index}`}
              order={cut.index + 1}
              cut={cut}
              status={statusOf(cut)}
            />
          ))}
        </ul>
        {todayAllDone && (
          <p className="mt-2 text-xs text-slate-400">
            Aaj ke cuts khatam. Kal ke timings neeche hain.
          </p>
        )}
      </section>

      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-300">
            Tomorrow
          </h2>
          <span className="text-xs text-slate-400">
            Same timings, daily
          </span>
        </div>
        <ul className="flex flex-col gap-2">
          {state.tomorrow.map((cut) => (
            <Row
              key={`tomorrow-${cut.index}`}
              order={cut.index + 1}
              cut={cut}
              status="tomorrow"
            />
          ))}
        </ul>
      </section>
    </div>
  );
}
