import { cutDurationMin, formatDuration, type CutWindow } from "./schedule";

export type PatternId = "A" | "B" | "D" | "none";

/**
 * DEMO SNAPSHOT.
 * - Pattern A and B follow K-Electric feeder schedule patterns from the
 *   23 Oct 2026 list (4 cuts a day, 12h total).
 * - Pattern D is a 6-hour demo pattern (4 cuts, 6h total).
 * - Area -> feeder mapping is hand-made for the demo. In the real product
 *   the user takes the feeder name from their KE bill or the KE app.
 */
export const PATTERNS: Record<PatternId, CutWindow[]> = {
  A: [
    { start: "09:35", end: "12:35" },
    { start: "13:35", end: "16:05" },
    { start: "17:05", end: "21:05" },
    { start: "22:05", end: "00:35" },
  ],
  B: [
    { start: "07:35", end: "11:05" },
    { start: "14:05", end: "16:05" },
    { start: "17:05", end: "21:05" },
    { start: "23:05", end: "01:35" },
  ],
  D: [
    { start: "11:00", end: "12:30" },
    { start: "15:00", end: "16:30" },
    { start: "19:00", end: "20:30" },
    { start: "23:00", end: "00:30" },
  ],
  none: [],
};

export type Area = {
  id: string;
  name: string;
  feeder: string;
  lat: number;
  lng: number;
  pattern: PatternId;
};

export const AREAS: Area[] = [
  { id: "gulshan-e-iqbal", name: "Gulshan-e-Iqbal", feeder: "GULSHAN BLOCK 13", lat: 24.9206, lng: 67.0822, pattern: "A" },
  { id: "nazimabad", name: "Nazimabad", feeder: "NAZIMABAD NO. 5", lat: 24.915, lng: 67.03, pattern: "A" },
  { id: "north-nazimabad", name: "North Nazimabad", feeder: "N.N. BLOCK H", lat: 24.94, lng: 67.04, pattern: "B" },
  { id: "saddar", name: "Saddar", feeder: "SADDAR", lat: 24.86, lng: 67.02, pattern: "D" },
  { id: "kharadar", name: "Kharadar", feeder: "KHARADAR", lat: 24.852, lng: 67.008, pattern: "D" },
  { id: "pechs", name: "PECHS", feeder: "PECHS BLOCK 6", lat: 24.87, lng: 67.06, pattern: "D" },
  { id: "korangi", name: "Korangi", feeder: "KORANGI NO. 5", lat: 24.83, lng: 67.14, pattern: "B" },
  { id: "landhi", name: "Landhi", feeder: "LANDHI NO. 4", lat: 24.85, lng: 67.19, pattern: "B" },
  { id: "malir", name: "Malir", feeder: "MALIR HALT", lat: 24.89, lng: 67.2, pattern: "A" },
  { id: "north-karachi", name: "North Karachi", feeder: "NORTH KARACHI SECTOR 11", lat: 24.97, lng: 67.06, pattern: "B" },
  { id: "surjani-town", name: "Surjani Town", feeder: "SURJANI SECTOR 5-D", lat: 24.99, lng: 67.05, pattern: "A" },
  { id: "clifton", name: "Clifton", feeder: "CLIFTON BLOCK 2", lat: 24.81, lng: 67.03, pattern: "B" },
  { id: "dha-phase-6", name: "DHA Phase 6", feeder: "DHA PHASE 6", lat: 24.8, lng: 67.06, pattern: "none" },
  { id: "bahadurabad", name: "Bahadurabad", feeder: "BAHADURABAD", lat: 24.878, lng: 67.073, pattern: "none" },
  { id: "federal-b-area", name: "Federal B Area", feeder: "FEDERAL B AREA BLOCK 2", lat: 24.93, lng: 67.05, pattern: "none" },
];

export const DEFAULT_AREA_ID = "gulshan-e-iqbal";

export function getArea(id: string): Area {
  return AREAS.find((a) => a.id === id) ?? AREAS[0];
}

export function patternCuts(pattern: PatternId): CutWindow[] {
  return PATTERNS[pattern];
}

/** Short label for chips: "12h daily", "6h daily", "Exempt". */
export function scheduleLabel(pattern: PatternId): string {
  const cuts = PATTERNS[pattern];
  if (cuts.length === 0) return "Exempt";
  const total = cuts.reduce((sum, c) => sum + cutDurationMin(c), 0);
  return `${formatDuration(total)} daily`;
}
