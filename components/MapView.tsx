"use client";

import { useEffect, useRef, useState } from "react";
import type { LayerGroup, Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Area } from "@/lib/data";
import { STATUS_LABEL, type AreaPowerStatus } from "@/lib/reports";

const KARACHI_CENTER: [number, number] = [24.905, 67.075];
const FALLBACK_ZOOM = 11;

type MapViewProps = {
  areas: Area[];
  statuses: Record<string, AreaPowerStatus>;
  selectedAreaId: string;
  onSelectArea: (id: string) => void;
};

export function MapView({
  areas,
  statuses,
  selectedAreaId,
  onSelectArea,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectArea);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelectArea;
  }, [onSelectArea]);

  // Leaflet needs `window`, so it is loaded only in the browser.
  useEffect(() => {
    let cancelled = false;
    let map: LeafletMap | null = null;

    async function init() {
      try {
        const L = await import("leaflet");
        const container = containerRef.current;
        if (cancelled || !container) return;

        map = L.map(container, {
          center: KARACHI_CENTER,
          zoom: FALLBACK_ZOOM,
          zoomControl: true,
        });

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);

        const bounds = L.latLngBounds(
          areas.map((a) => [a.lat, a.lng] as [number, number]),
        );
        map.fitBounds(bounds, { padding: [28, 28], maxZoom: 12 });
        map.invalidateSize();

        leafletRef.current = L;
        layerRef.current = L.layerGroup().addTo(map);
        setReady(true);
      } catch {
        if (!cancelled) setFailed(true);
      }
    }

    void init();

    return () => {
      cancelled = true;
      map?.remove();
      map = null;
      leafletRef.current = null;
      layerRef.current = null;
    };
    // `areas` is the static demo list; init the map once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Draw one pin per area. Re-drawn when statuses or the selection change.
  useEffect(() => {
    const L = leafletRef.current;
    const layer = layerRef.current;
    if (!ready || !L || !layer) return;

    layer.clearLayers();
    for (const area of areas) {
      const status = statuses[area.id] ?? "unknown";
      const selected = area.id === selectedAreaId;
      const size = selected ? 28 : 18;
      const icon = L.divIcon({
        className: "bijli-pin",
        html: `<span class="bijli-pin-dot" data-status="${status}" data-selected="${selected}"></span>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });
      const marker = L.marker([area.lat, area.lng], {
        icon,
        title: `${area.name} — ${STATUS_LABEL[status]}`,
        zIndexOffset: selected ? 1000 : 0,
      });
      marker.on("click", () => onSelectRef.current(area.id));
      marker.addTo(layer);
    }
  }, [ready, areas, statuses, selectedAreaId]);

  if (failed) {
    return (
      <div className="flex h-[360px] flex-col items-center justify-center gap-2 px-6 text-center">
        <p className="text-sm font-semibold text-slate-200">Map load nahi hua</p>
        <p className="text-xs text-slate-400">
          Internet check karo. Neeche area ki status aur buttons phir bhi kaam
          karte hain.
        </p>
      </div>
    );
  }

  return (
    <div className="relative isolate z-0 h-[360px] w-full">
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Map of Karachi with power status pins"
      />
    </div>
  );
}
