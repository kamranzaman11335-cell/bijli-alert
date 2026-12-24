"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AREAS, getArea } from "@/lib/data";
import {
  FRESH_WINDOW_MIN,
  STATUS_LABEL,
  areaStatus,
  latestReport,
  seedReports,
  timeAgo,
  type AreaPowerStatus,
  type Report,
  type ReportKind,
} from "@/lib/reports";
import { useNow } from "@/lib/useNow";
import { useArea } from "./AreaProvider";
import { MapView } from "./MapView";
import { BoltIcon } from "./icons";

const STORAGE_KEY = "bijli-alert-reports";
const MAX_STORED = 200;
const RECENT_COUNT = 8;

const DOT: Record<AreaPowerStatus, string> = {
  off: "bg-red-500",
  on: "bg-emerald-500",
  unknown: "bg-slate-400",
};

const PILL: Record<AreaPowerStatus, string> = {
  off: "border-red-400/40 bg-red-500/15 text-red-200",
  on: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
  unknown: "border-white/15 bg-white/5 text-slate-300",
};

function isReport(value: unknown): value is Report {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    typeof r.areaId === "string" &&
    AREAS.some((a) => a.id === r.areaId) &&
    (r.kind === "off" || r.kind === "on") &&
    (r.source === "seed" || r.source === "user") &&
    typeof r.at === "number" &&
    Number.isFinite(r.at)
  );
}

function writeReports(reports: Report[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch {
    // Storage blocked or full: the map still works for this session.
  }
}

function readReports(): Report[] {
  const now = Date.now();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const stored = parsed.filter(isReport);
        if (stored.length > 0) {
          const hasUserReport = stored.some((r) => r.source === "user");
          const newestSeed = Math.max(
            0,
            ...stored.filter((r) => r.source === "seed").map((r) => r.at),
          );
          // Keep the demo alive: with only old seed data, seed again.
          if (
            hasUserReport ||
            now - newestSeed <= FRESH_WINDOW_MIN * 60_000
          ) {
            return stored;
          }
        }
      }
    }
  } catch {
    // Broken storage: fall through to a fresh seed.
  }
  const seeded = seedReports(now);
  writeReports(seeded);
  return seeded;
}

export function LiveMap() {
  const { areaId, setAreaId } = useArea();
  const area = getArea(areaId);
  const [reports, setReports] = useState<Report[] | null>(null);
  const [loadedAt, setLoadedAt] = useState(0);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const now = useNow(15_000);

  useEffect(() => {
    setReports(readReports());
    setLoadedAt(Date.now());
  }, []);

  useEffect(() => {
    if (!confirmation) return;
    const id = window.setTimeout(() => setConfirmation(null), 3500);
    return () => window.clearTimeout(id);
  }, [confirmation]);

  const clock = now ? now.getTime() : loadedAt;

  const statuses = useMemo(() => {
    const map: Record<string, AreaPowerStatus> = {};
    const list = reports ?? [];
    for (const a of AREAS) map[a.id] = areaStatus(list, a.id, clock);
    return map;
  }, [reports, clock]);

  const counts = useMemo(() => {
    const c: Record<AreaPowerStatus, number> = { off: 0, on: 0, unknown: 0 };
    for (const a of AREAS) c[statuses[a.id] ?? "unknown"]++;
    return c;
  }, [statuses]);

  const recent = useMemo(() => {
    if (!reports) return [];
    return [...reports].sort((a, b) => b.at - a.at).slice(0, RECENT_COUNT);
  }, [reports]);

  const addReport = useCallback(
    (kind: ReportKind) => {
      if (!reports) return;
      const at = Date.now();
      const report: Report = {
        id: `user-${at}-${Math.random().toString(36).slice(2, 7)}`,
        areaId,
        kind,
        at,
        source: "user",
      };
      const next = [...reports, report].slice(-MAX_STORED);
      writeReports(next);
      setReports(next);
      setConfirmation(
        `Report added: ${area.name} — ${STATUS_LABEL[kind].toLowerCase()}`,
      );
    },
    [areaId, area.name, reports],
  );

  const areaLatest = reports ? latestReport(reports, area.id) : null;
  const areaStatusNow = statuses[area.id] ?? "unknown";

  return (
    <main className="flex flex-col gap-5">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-volt-400">
          Live map
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
          Karachi power map
        </h1>
        <p className="text-sm text-slate-400">
          Tap a pin to select an area. Colors come from the newest reports.
        </p>
      </header>

      {!reports ? (
        <>
          <div className="h-[360px] animate-pulse rounded-3xl bg-navy-900" />
          <div className="h-36 animate-pulse rounded-3xl bg-navy-900" />
        </>
      ) : (
        <>
          <section
            aria-label="Karachi power map"
            className="overflow-hidden rounded-3xl border border-white/10 bg-navy-900/70"
          >
            <MapView
              areas={AREAS}
              statuses={statuses}
              selectedAreaId={areaId}
              onSelectArea={setAreaId}
            />
          </section>

          <ul className="grid grid-cols-3 gap-2" aria-label="Map legend">
            {(["off", "on", "unknown"] as AreaPowerStatus[]).map((s) => (
              <li
                key={s}
                className="flex items-center gap-2 rounded-2xl border border-white/10 bg-navy-900/70 px-3 py-2"
              >
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT[s]}`} />
                <span className="min-w-0">
                  <span className="block text-sm font-bold tabular-nums">
                    {counts[s]}
                  </span>
                  <span className="block truncate text-[10px] text-slate-400">
                    {STATUS_LABEL[s]}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <section
            aria-label="Selected area status"
            className="rounded-3xl border border-white/10 bg-navy-900/70 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Selected area
                </p>
                <h2 className="truncate text-lg font-extrabold">{area.name}</h2>
                <p className="text-sm text-slate-300">Feeder: {area.feeder}</p>
              </div>
              <span
                className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${PILL[areaStatusNow]}`}
              >
                {STATUS_LABEL[areaStatusNow]}
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-400">
              {areaLatest
                ? `Last report: ${timeAgo(areaLatest.at, clock)}${
                    areaStatusNow === "unknown"
                      ? ` (older than ${FRESH_WINDOW_MIN / 60}h, so the pin is grey)`
                      : ""
                  }`
                : "No report yet for this area."}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => addReport("off")}
                className="flex items-center justify-center gap-2 rounded-2xl border border-red-400/40 bg-red-500/15 px-3 py-3.5 text-sm font-bold text-red-100 transition hover:bg-red-500/25 active:scale-[0.98]"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                Light gayi
              </button>
              <button
                type="button"
                onClick={() => addReport("on")}
                className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-3.5 text-sm font-bold text-emerald-100 transition hover:bg-emerald-500/25 active:scale-[0.98]"
              >
                <BoltIcon className="h-4 w-4 text-emerald-300" />
                Light aa gayi
              </button>
            </div>

            <p
              role="status"
              aria-live="polite"
              className="mt-2 min-h-4 text-xs font-semibold text-volt-300"
            >
              {confirmation}
            </p>

            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Apne area ki update do. Demo mein reports sirf is device par save
              hoti hain.
            </p>
          </section>

          <section aria-label="Recent reports">
            <div className="mb-2 flex items-baseline justify-between">
              <h2 className="text-sm font-bold text-slate-200">
                Recent reports
              </h2>
              <span className="text-xs text-slate-400">
                Latest {recent.length}
              </span>
            </div>
            <ul className="divide-y divide-white/5 overflow-hidden rounded-3xl border border-white/10 bg-navy-900/70">
              {recent.map((r) => {
                const a = getArea(r.areaId);
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => setAreaId(a.id)}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-white/5"
                    >
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT[r.kind]}`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                          <span className="truncate">{a.name}</span>
                          {r.source === "user" && (
                            <span className="shrink-0 rounded-full bg-volt-400/15 px-1.5 py-0.5 text-[10px] font-semibold text-volt-300">
                              You
                            </span>
                          )}
                        </span>
                        <span className="block text-[11px] text-slate-400">
                          {STATUS_LABEL[r.kind]}
                        </span>
                      </span>
                      <span className="shrink-0 text-[11px] tabular-nums text-slate-400">
                        {timeAgo(r.at, clock)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <p className="text-[11px] leading-relaxed text-slate-500">
            Demo data: 20 seed reports are made up for this demo. Pins show red
            for light off, green for light on, grey when there is no fresh
            report (older than {FRESH_WINDOW_MIN / 60} hours). Real app mein ye
            reports logon se aayengi.
          </p>
        </>
      )}
    </main>
  );
}
