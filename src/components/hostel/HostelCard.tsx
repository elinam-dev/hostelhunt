import Link from "next/link";
import Image from "next/image";
import { BadgeCheck, Footprints } from "lucide-react";
import type { HostelCard as Card } from "@/types/db";
import { formatGhs, genderLabel, occupancyLabel, photoUrl, walkLabel } from "@/lib/format";
import { LogoMark } from "@/components/Logo";
import { AvailabilityBadge, GenderBadge } from "@/components/ui/Badges";
import { SaveButton } from "@/components/hostel/SaveButton";

export function HostelCard({ hostel }: { hostel: Card }) {
  const cover = photoUrl(hostel.cover_path);
  return (
    <div className="relative flex w-full">
      <Link
        href={`/hostels/${hostel.slug}`}
        className="group flex w-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper transition hover:border-ink"
      >
        <div className="relative aspect-[4/3] bg-sand">
          {cover ? (
            <Image
              src={cover}
              alt={`${hostel.name} hostel`}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-line">
              <LogoMark className="h-16 w-auto opacity-60" />
              <span className="sr-only">No photo yet</span>
            </div>
          )}
          <div className="absolute left-3 top-3 flex gap-2">
            <GenderBadge gender={hostel.gender} />
          </div>
          <div className="absolute bottom-3 left-3">
            <AvailabilityBadge available={hostel.available_rooms} />
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold leading-tight">{hostel.name}</h3>
            {hostel.verified && (
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-red" aria-label="Verified by HostelHunt" />
            )}
          </div>
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <Footprints className="h-4 w-4" aria-hidden="true" />
            {walkLabel(hostel.walk_minutes)} to campus
            {hostel.landmark ? ` · ${hostel.landmark}` : ""}
          </p>
          <p className="text-sm text-muted">
            {hostel.occupancies.map(occupancyLabel).join(" · ") || "Room types not listed"}
          </p>
          <p className="mt-auto pt-2">
            <span className="text-sm text-muted">from </span>
            <span className="text-lg font-bold">{formatGhs(hostel.min_price_ghs)}</span>
            {hostel.min_price_ghs != null && <span className="text-sm text-muted"> / year</span>}
          </p>
          <span className="sr-only">{genderLabel[hostel.gender]} hostel</span>
        </div>
      </Link>
      <SaveButton slug={hostel.slug} name={hostel.name} className="absolute right-2 top-2 bg-paper/90 shadow-sm" />
    </div>
  );
}
