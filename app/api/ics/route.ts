import { AREAS, PATTERNS } from "@/lib/data";
import { buildIcs } from "@/lib/ics";

/** GET /api/ics?area=<area-id> -> download the area's cut schedule as .ics */
export function GET(request: Request) {
  const areaId = new URL(request.url).searchParams.get("area");
  const area = AREAS.find((a) => a.id === areaId);

  if (!area || PATTERNS[area.pattern].length === 0) {
    return new Response("No calendar reminder for this area.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new Response(buildIcs(area, Date.now()), {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="bijli-alert-${area.id}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
