"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import type { HostelCard as Card } from "@/types/db";
import { useSaved } from "@/lib/saved";
import { HostelCard } from "@/components/hostel/HostelCard";
import { LogoLoader } from "@/components/LogoLoader";
import { savedCards } from "./actions";

const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export function SavedList() {
  const hydrated = useHydrated();
  const slugs = useSaved();
  const key = [...slugs].reverse().join(","); // newest first
  const [cards, setCards] = useState<Card[] | null>(null);

  useEffect(() => {
    if (!key) return;
    let live = true;
    savedCards(key.split(",")).then((c) => live && setCards(c));
    return () => {
      live = false;
    };
  }, [key]);

  if (!hydrated) return <LogoLoader />;

  if (!slugs.length) {
    return (
      <div className="mt-6 rounded-[var(--radius-card)] bg-sand p-8 text-center">
        <Heart className="mx-auto h-8 w-8 text-red" aria-hidden="true" />
        <p className="mt-3 text-lg font-bold">Nothing saved yet</p>
        <p className="mt-1 text-muted">Tap the heart on a hostel to keep it here.</p>
        <Link href="/hostels" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-ink px-5 font-medium text-paper">
          Browse hostels
        </Link>
      </div>
    );
  }

  if (!cards) return <LogoLoader />;

  // Un-hearting removes the card at once, without waiting for the refetch.
  const shown = cards.filter((c) => slugs.includes(c.slug));

  return (
    <>
      <p className="mt-2 text-muted">
        {shown.length} hostel{shown.length === 1 ? "" : "s"} saved on this phone
      </p>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((h) => (
          <li key={h.id} className="flex">
            <HostelCard hostel={h} />
          </li>
        ))}
      </ul>
    </>
  );
}
