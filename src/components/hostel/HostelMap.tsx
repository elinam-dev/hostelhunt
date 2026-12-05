"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { HostelCard } from "@/types/db";
import { formatGhs, walkLabel } from "@/lib/format";
import { CAMPUS } from "@/lib/campus";

// "GH₵ 6,500" is too wide for a pin; "6.5k" fits and still compares at a glance.
const short = (n: number | null) => (n == null ? "?" : n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : String(n));

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string) {
  const e = document.createElement(tag);
  e.className = className;
  if (text) e.textContent = text;
  return e;
}

// Built with DOM nodes and textContent, never HTML strings, so hostel names can't inject markup.
function popup(h: HostelCard) {
  const box = el("div", "hh-map-popup");
  box.append(
    el("strong", "", h.name),
    el("span", "", `${walkLabel(h.walk_minutes)} · from ${formatGhs(h.min_price_ghs)}`),
    el("span", h.available_rooms > 0 ? "hh-free" : "hh-full", h.available_rooms > 0 ? `${h.available_rooms} rooms free` : "Full"),
  );
  const a = el("a", "", "View hostel");
  a.href = `/hostels/${encodeURIComponent(h.slug)}`;
  box.append(a);
  return box;
}

export default function HostelMap({ hostels }: { hostels: HostelCard[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const map = L.map(ref.current!, { scrollWheelZoom: false, zoomControl: false });
    L.control.zoom({ position: "topright" }).addTo(map);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const campus: L.LatLngTuple = [CAMPUS.lat, CAMPUS.lng];
    L.marker(campus, {
      icon: L.divIcon({ className: "", html: '<span class="hh-pin hh-pin-campus">Campus</span>', iconSize: undefined }),
      keyboard: false,
      zIndexOffset: -100,
    }).addTo(map);

    const points: L.LatLngTuple[] = [campus];
    for (const h of hostels) {
      if (h.lat == null || h.lng == null) continue;
      const at: L.LatLngTuple = [h.lat, h.lng];
      points.push(at);
      const pin = el("span", `hh-pin ${h.available_rooms > 0 ? "" : "hh-pin-full"}`, short(h.min_price_ghs));
      L.marker(at, { icon: L.divIcon({ className: "", html: pin, iconSize: undefined }), title: h.name, alt: h.name })
        .bindPopup(() => popup(h), { closeButton: false })
        .addTo(map);
    }
    // Extra room at the top and sides, because pin labels sit above and around their point.
    map.fitBounds(L.latLngBounds(points), { paddingTopLeft: [50, 60], paddingBottomRight: [50, 30], maxZoom: 16 });

    return () => {
      map.remove();
    };
  }, [hostels]);

  return <div ref={ref} className="h-[60vh] min-h-[360px] w-full" role="region" aria-label="Map of hostels around campus" />;
}
