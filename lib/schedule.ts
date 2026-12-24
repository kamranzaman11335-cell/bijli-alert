export const KARACHI_TZ = "Asia/Karachi";

export type CutWindow = { start: string; end: string };

/** Minutes from midnight for a "HH:MM" string. */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** "17:05" -> "5:05 PM" */
export function formatTime12(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Length in minutes of one cut window. Handles cuts that cross midnight. */
export function cutDurationMin(cut: CutWindow): number {
  const start = toMinutes(cut.start);
  let end = toMinutes(cut.end);
  if (end <= start) end += 1440;
  return end - start;
}

/** "4h 5m", "3h", "35m" */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

/** Current Karachi time as minutes from midnight and seconds. */
export function karachiNow(now: Date): { minutes: number; seconds: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: KARACHI_TZ,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const pick = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  const hour = pick("hour") % 24;
  const minute = pick("minute");
  const second = pick("second");
  return { minutes: hour * 60 + minute, seconds: second };
}

/** "7:45 PM" in Karachi time. */
export function karachiClock(now: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: KARACHI_TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(now);
}

export type CutOccurrence = {
  index: number;
  start: string;
  end: string;
  /** Minutes from today's midnight in Karachi. Values >= 1440 mean after midnight. */
  startMin: number;
  endMin: number;
  /** End time falls on the next calendar day. */
  crossesMidnight: boolean;
  isTomorrow: boolean;
};

/** Cut windows for today, as minutes from today's midnight. */
export function dayCuts(cuts: CutWindow[]): CutOccurrence[] {
  return cuts.map((cut, index) => {
    const startMin = toMinutes(cut.start);
    const endRaw = toMinutes(cut.end);
    const crossesMidnight = endRaw <= startMin;
    return {
      index,
      start: cut.start,
      end: cut.end,
      startMin,
      endMin: crossesMidnight ? endRaw + 1440 : endRaw,
      crossesMidnight,
      isTomorrow: false,
    };
  });
}

/** Cut windows for tomorrow, as minutes from today's midnight. */
export function nextDayCuts(cuts: CutWindow[]): CutOccurrence[] {
  return dayCuts(cuts).map((o) => ({
    ...o,
    startMin: o.startMin + 1440,
    endMin: o.endMin + 1440,
    isTomorrow: true,
  }));
}

/**
 * Cut windows for yesterday, as minutes from today's midnight.
 * A cut that crosses midnight ends with a negative offset until it finishes.
 */
export function prevDayCuts(cuts: CutWindow[]): CutOccurrence[] {
  return dayCuts(cuts).map((o) => ({
    ...o,
    startMin: o.startMin - 1440,
    endMin: o.endMin - 1440,
    isTomorrow: false,
  }));
}

export type CutState = {
  today: CutOccurrence[];
  tomorrow: CutOccurrence[];
  /** Cut running right now, if any. */
  active: CutOccurrence | null;
  /** Next cut that has not started yet. */
  next: CutOccurrence | null;
  todayTotalMin: number;
};

export function cutState(cuts: CutWindow[], nowMin: number): CutState {
  const yesterday = prevDayCuts(cuts);
  const today = dayCuts(cuts);
  const tomorrow = nextDayCuts(cuts);
  // Yesterday is included so a cut that crosses midnight still counts as
  // active after 00:00 (for example 23:05 - 01:35).
  const active =
    [...yesterday, ...today, ...tomorrow].find(
      (o) => nowMin >= o.startMin && nowMin < o.endMin,
    ) ?? null;
  const next = [...today, ...tomorrow].find((o) => o.startMin > nowMin) ?? null;
  const todayTotalMin = today.reduce(
    (sum, o) => sum + (o.endMin - o.startMin),
    0,
  );
  return { today, tomorrow, active, next, todayTotalMin };
}

/** Milliseconds left until a cut starts (or ends, when it is already running). */
export function msUntil(targetMin: number, nowMin: number, seconds: number) {
  return (targetMin - nowMin) * 60_000 - seconds * 1000;
}

/** "1h 20m 05s" or "20m 05s" */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
  }
  return `${m}m ${String(s).padStart(2, "0")}s`;
}
