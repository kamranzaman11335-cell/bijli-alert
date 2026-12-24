"use client";

import { useMemo, useState } from "react";
import { AREAS, scheduleLabel } from "@/lib/data";
import { useArea } from "./AreaProvider";
import { SearchIcon } from "./icons";

export function AreaPicker() {
  const { areaId, setAreaId } = useArea();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return AREAS;
    return AREAS.filter(
      (a) =>
        a.name.toLowerCase().includes(q) || a.feeder.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="text-sm font-bold text-slate-200">Apna area chuno</h2>
        <span className="text-xs text-slate-400">{AREAS.length} areas</span>
      </div>

      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search area or feeder"
          aria-label="Search area or feeder"
          className="w-full rounded-2xl border border-white/10 bg-navy-900/70 py-2.5 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-volt-400/60 focus:outline-none focus:ring-2 focus:ring-volt-400/20"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {filtered.map((area) => {
          const selected = area.id === areaId;
          return (
            <button
              key={area.id}
              type="button"
              onClick={() => setAreaId(area.id)}
              aria-pressed={selected}
              className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                selected
                  ? "border-volt-400 bg-navy-800 shadow-[0_0_0_1px_rgba(255,210,63,0.45)]"
                  : "border-white/10 bg-navy-900/70 hover:border-white/25"
              }`}
            >
              <span
                className={`block text-sm font-semibold ${
                  selected ? "text-volt-300" : "text-slate-100"
                }`}
              >
                {area.name}
              </span>
              <span className="mt-0.5 block text-[11px] text-slate-400">
                {scheduleLabel(area.pattern)}
              </span>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <p className="col-span-2 rounded-2xl border border-dashed border-white/15 p-4 text-sm text-slate-400">
            Koi area nahi mila. Spelling check karo.
          </p>
        )}
      </div>
    </div>
  );
}
