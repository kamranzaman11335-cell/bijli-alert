/**
 * Crowd power reports (DEMO).
 * A report says "light off" or "light on" for one area at one time.
 * The newest fresh report decides the pin color of that area:
 *   off -> red, on -> green, no report or too old -> grey.
 */
export type ReportKind = "off" | "on";
export type ReportSource = "seed" | "user";

export type Report = {
  id: string;
  areaId: string;
  kind: ReportKind;
  /** Time of the report, epoch milliseconds. */
  at: number;
  source: ReportSource;
};

export type AreaPowerStatus = "off" | "on" | "unknown";

/** Reports older than this do not count for the live status. */
export const FRESH_WINDOW_MIN = 180;

export const STATUS_LABEL: Record<AreaPowerStatus, string> = {
  off: "Light off",
  on: "Light on",
  unknown: "No recent report",
};

/** 20 demo seed entries. Minutes are counted back from the first app load. */
const SEED: { areaId: string; kind: ReportKind; minutesAgo: number }[] = [
  { areaId: "gulshan-e-iqbal", kind: "off", minutesAgo: 12 },
  { areaId: "gulshan-e-iqbal", kind: "on", minutesAgo: 65 },
  { areaId: "nazimabad", kind: "on", minutesAgo: 8 },
  { areaId: "nazimabad", kind: "off", minutesAgo: 170 },
  { areaId: "north-nazimabad", kind: "off", minutesAgo: 25 },
  { areaId: "north-nazimabad", kind: "on", minutesAgo: 95 },
  { areaId: "saddar", kind: "on", minutesAgo: 40 },
  { areaId: "kharadar", kind: "off", minutesAgo: 55 },
  { areaId: "pechs", kind: "on", minutesAgo: 18 },
  { areaId: "pechs", kind: "off", minutesAgo: 85 },
  { areaId: "korangi", kind: "off", minutesAgo: 9 },
  { areaId: "korangi", kind: "on", minutesAgo: 150 },
  { areaId: "landhi", kind: "off", minutesAgo: 33 },
  { areaId: "landhi", kind: "on", minutesAgo: 78 },
  { areaId: "north-karachi", kind: "on", minutesAgo: 70 },
  { areaId: "surjani-town", kind: "off", minutesAgo: 95 },
  { areaId: "surjani-town", kind: "on", minutesAgo: 160 },
  { areaId: "clifton", kind: "on", minutesAgo: 22 },
  { areaId: "clifton", kind: "off", minutesAgo: 120 },
  { areaId: "bahadurabad", kind: "on", minutesAgo: 130 },
];

/** Build the 20 seed reports with real timestamps around `now`. */
export function seedReports(now: number): Report[] {
  return SEED.map((s, i) => ({
    id: `seed-${i + 1}`,
    areaId: s.areaId,
    kind: s.kind,
    at: now - s.minutesAgo * 60_000,
    source: "seed",
  }));
}

/** Newest report for one area, or null. */
export function latestReport(reports: Report[], areaId: string): Report | null {
  let latest: Report | null = null;
  for (const r of reports) {
    if (r.areaId !== areaId) continue;
    if (!latest || r.at > latest.at) latest = r;
  }
  return latest;
}

export function areaStatus(
  reports: Report[],
  areaId: string,
  now: number,
): AreaPowerStatus {
  const r = latestReport(reports, areaId);
  if (!r) return "unknown";
  if (now - r.at > FRESH_WINDOW_MIN * 60_000) return "unknown";
  return r.kind;
}

/** "just now", "12 min ago", "2h 5m ago" */
export function timeAgo(at: number, now: number): string {
  const min = Math.max(0, Math.floor((now - at) / 60_000));
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h}h ${m}m ago` : `${h}h ago`;
}
