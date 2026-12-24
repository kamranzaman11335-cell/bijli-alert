"use client";

import Link from "next/link";
import { AreaPicker } from "@/components/AreaPicker";
import { useArea } from "@/components/AreaProvider";
import { LiveClock } from "@/components/LiveClock";
import { NextCutCard } from "@/components/NextCutCard";
import { BoltIcon, ChevronRightIcon } from "@/components/icons";
import { getArea } from "@/lib/data";

export default function HomePage() {
  const { areaId } = useArea();
  const area = getArea(areaId);

  return (
    <main className="flex flex-col gap-6">
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-volt-400 text-navy-950 shadow-[0_0_24px_rgba(255,194,26,0.35)]">
            <BoltIcon className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Bijli Alert
            </h1>
            <p className="text-xs text-slate-400">
              Karachi load-shedding, made simple
            </p>
          </div>
        </div>
        <LiveClock />
      </header>

      <section aria-label="Choose your area">
        <AreaPicker />
      </section>

      <section aria-label="Next cut">
        <NextCutCard area={area} />
      </section>

      <Link
        href="/schedule"
        className="flex items-center justify-between rounded-2xl border border-white/10 bg-navy-900/70 px-4 py-3.5 text-sm font-semibold text-slate-100 transition hover:border-volt-400/50"
      >
        <span>
          Full schedule for {area.name}
          <span className="block text-xs font-normal text-slate-400">
            Aaj aur kal ke saare cuts
          </span>
        </span>
        <ChevronRightIcon className="h-4 w-4 text-volt-400" />
      </Link>

      <p className="text-[11px] leading-relaxed text-slate-500">
        Demo snapshot: timings follow K-Electric feeder schedule patterns (Oct
        2026). Area-to-feeder mapping is hand-made for this demo. In the real
        app, the feeder name comes from your KE bill.
      </p>
    </main>
  );
}
