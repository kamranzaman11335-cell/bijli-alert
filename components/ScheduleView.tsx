"use client";

import Link from "next/link";
import { useArea } from "@/components/AreaProvider";
import { TimingsList } from "@/components/TimingsList";
import { CalendarIcon } from "@/components/icons";
import { PATTERNS, getArea, scheduleLabel } from "@/lib/data";

export function ScheduleView() {
  const { areaId } = useArea();
  const area = getArea(areaId);
  const cuts = PATTERNS[area.pattern];

  return (
    <main className="flex flex-col gap-5">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-volt-400">
          Full schedule
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
          Cut timings
        </h1>
        <p className="text-sm text-slate-400">
          Aaj aur kal ke saare cuts, Karachi time (PKT).
        </p>
      </header>

      <section
        aria-label="Selected area"
        className="rounded-3xl border border-white/10 bg-navy-900/70 p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Area
            </p>
            <h2 className="truncate text-lg font-extrabold">{area.name}</h2>
            <p className="text-sm text-slate-300">Feeder: {area.feeder}</p>
          </div>
          <span className="shrink-0 rounded-full border border-volt-400/40 bg-volt-400/10 px-2.5 py-1 text-xs font-semibold text-volt-300">
            {scheduleLabel(area.pattern)}
          </span>
        </div>
        <Link
          href="/"
          className="mt-3 inline-block text-sm font-semibold text-volt-400 hover:text-volt-300"
        >
          Change area →
        </Link>
      </section>

      <TimingsList area={area} />

      {cuts.length > 0 && (
        <section aria-label="Calendar reminder">
          <a
            href={`/api/ics?area=${encodeURIComponent(area.id)}`}
            download={`bijli-alert-${area.id}.ics`}
            className="flex items-center gap-3 rounded-2xl border border-volt-400/40 bg-volt-400/10 px-4 py-3.5 text-sm font-semibold text-volt-300 transition hover:bg-volt-400/20 active:scale-[0.99]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-volt-400 text-navy-950">
              <CalendarIcon className="h-5 w-5" />
            </span>
            <span>
              Add cuts to calendar (.ics)
              <span className="block text-xs font-normal text-slate-300">
                Daily repeat, 15 min pehle reminder
              </span>
            </span>
          </a>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
            Google Calendar, Apple Calendar ya phone calendar mein import karo.
            Demo timings hain, is liye schedule badalne par calendar se events
            delete kar dena.
          </p>
        </section>
      )}

      <p className="text-[11px] leading-relaxed text-slate-500">
        Demo snapshot: timings follow K-Electric feeder schedule patterns (Oct
        2026). Area-to-feeder mapping is hand-made for this demo. Real schedule
        badalti hai, to official KE schedule check karo.
      </p>
    </main>
  );
}
