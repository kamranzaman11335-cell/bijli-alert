"use client";

import { karachiClock } from "@/lib/schedule";
import { useNow } from "@/lib/useNow";

export function LiveClock() {
  const now = useNow();

  return (
    <div className="shrink-0 rounded-xl border border-white/10 bg-navy-900/70 px-3 py-1.5 text-right">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
        Karachi now
      </p>
      <p className="text-sm font-bold tabular-nums text-volt-300">
        {now ? karachiClock(now) : "--:--"}
      </p>
    </div>
  );
}
