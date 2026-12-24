import { PATTERNS, type Area } from "./data";
import { cutDurationMin, formatTime12, toMinutes } from "./schedule";

/** Pakistan Standard Time is UTC+5 all year (no daylight saving). */
const PKT_OFFSET_MIN = 5 * 60;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Epoch ms -> "20261224T101500Z" (UTC, as RFC 5545 wants). */
export function icsUtc(ms: number): string {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}` +
    `T${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`
  );
}

/** Karachi calendar date of `ms` as [year, month, day]. */
function karachiDate(ms: number): [number, number, number] {
  const text = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(ms));
  const [y, m, d] = text.split("-").map(Number);
  return [y, m, d];
}

/** UTC epoch for a Karachi wall-clock time. */
function pktToUtc(
  y: number,
  m: number,
  d: number,
  hh: number,
  mm: number,
): number {
  return Date.UTC(y, m - 1, d, hh, mm) - PKT_OFFSET_MIN * 60_000;
}

/** First start after `nowMs` for a daily "HH:MM" cut (Karachi time). */
function nextStartUtc(nowMs: number, hhmm: string): number {
  const [y, m, d] = karachiDate(nowMs);
  const [hh, mm] = hhmm.split(":").map(Number);
  let start = pktToUtc(y, m, d, hh, mm);
  while (start <= nowMs) start += DAY_MS;
  return start;
}

/** Escape text for an iCalendar TEXT value. */
export function icsEscape(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Fold a content line at 75 characters (content is ASCII). */
function foldLine(line: string): string {
  if (line.length <= 75) return line;
  let out = line.slice(0, 75);
  let i = 75;
  while (i < line.length) {
    out += "\r\n " + line.slice(i, i + 74);
    i += 74;
  }
  return out;
}

/**
 * Build an .ics calendar for one area: one daily repeating event per cut,
 * with a 15-minute alert before it. Times are the area's demo schedule.
 */
export function buildIcs(area: Area, nowMs: number): string {
  const cuts = PATTERNS[area.pattern];
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Bijli Alert//Daily Cut Reminder//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${icsEscape(`Bijli Alert - ${area.name}`)}`,
    `X-WR-CALDESC:${icsEscape(
      "Daily load-shedding cuts (demo data). Times are Pakistan time.",
    )}`,
  ];

  cuts.forEach((cut, i) => {
    const start = nextStartUtc(nowMs, cut.start);
    const end = start + cutDurationMin(cut) * 60_000;
    const nextDay =
      toMinutes(cut.end) <= toMinutes(cut.start) ? " (next day)" : "";
    const description =
      `Scheduled power cut for ${area.name} (feeder: ${area.feeder}). ` +
      `Ends at ${formatTime12(cut.end)} PKT${nextDay}. ` +
      "Demo data from Bijli Alert - check the official KE schedule for real timings.";

    lines.push(
      "BEGIN:VEVENT",
      `UID:bijli-alert-${area.id}-cut-${i + 1}@demo`,
      `DTSTAMP:${icsUtc(nowMs)}`,
      `DTSTART:${icsUtc(start)}`,
      `DTEND:${icsUtc(end)}`,
      "RRULE:FREQ=DAILY",
      `SUMMARY:${icsEscape(`Bijli cut - ${area.name}`)}`,
      `DESCRIPTION:${icsEscape(description)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "TRIGGER:-PT15M",
      `DESCRIPTION:${icsEscape(`Bijli cut in 15 min - ${area.name}`)}`,
      "END:VALARM",
      "END:VEVENT",
    );
  });

  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
