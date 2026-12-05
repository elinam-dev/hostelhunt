"use client";

import dynamic from "next/dynamic";
import type { HostelCard } from "@/types/db";

// Leaflet only downloads when someone opens the map, so list users never pay for it.
const HostelMap = dynamic(() => import("./HostelMap"), {
  ssr: false,
  loading: () => <div className="h-[60vh] min-h-[360px] w-full animate-pulse bg-sand" />,
});

export function MapView({ hostels }: { hostels: HostelCard[] }) {
  return (
    <div className="isolate overflow-hidden rounded-[var(--radius-card)] border border-line">
      <HostelMap hostels={hostels} />
    </div>
  );
}
