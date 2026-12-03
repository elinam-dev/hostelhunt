import type { Gender } from "@/types/db";
import { genderLabel } from "@/lib/format";

export function GenderBadge({ gender }: { gender: Gender }) {
  return (
    <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-medium text-paper">
      {genderLabel[gender]}
    </span>
  );
}

export function AvailabilityBadge({ available }: { available: number }) {
  return available > 0 ? (
    <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-medium text-success">
      {available} room{available > 1 ? "s" : ""} free
    </span>
  ) : (
    <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-medium text-full">Full</span>
  );
}
