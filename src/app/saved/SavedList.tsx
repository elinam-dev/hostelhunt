"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Check, Heart } from "lucide-react";
import type { HostelCard as Card } from "@/types/db";
import { useSaved } from "@/lib/saved";
import { HostelCard } from "@/components/hostel/HostelCard";
import { LogoLoader } from "@/components/LogoLoader";
import { savedCards } from "./actions";

const MAX_COMPARE = 3;
const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export function SavedList() {
  const hydrated = useHydrated();
  const slugs = useSaved();
  const key = [...slugs].reverse().join(","); // newest first
  const [cards, setCards] = useState<Card[] | null>(null);
  const [comparing, setComparing] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [refused, setRefused] = useState<{ slug: string; n: number } | null>(null);

  useEffect(() => {
    if (!key) return;
    let live = true;
    savedCards(key.split(",")).then((c) => live && setCards(c));
    return () => {
      live = false;
    };
  }, [key]);

  if (!hydrated) return <LogoLoader />;

  if (slugs.length && !cards) return <LogoLoader />;

  // Un-hearting removes the card at once, without waiting for the refetch.
  const shown = (cards ?? []).filter((c) => slugs.includes(c.slug));

  if (!shown.length) {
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
  const chosen = picked.filter((s) => shown.some((c) => c.slug === s));

  const pick = (slug: string) => {
    if (chosen.includes(slug)) setPicked(chosen.filter((s) => s !== slug));
    else if (chosen.length < MAX_COMPARE) setPicked([...chosen, slug]);
    else setRefused({ slug, n: (refused?.n ?? 0) + 1 });
  };

  return (
    <>
      <div className="mt-2 flex min-h-11 items-center justify-between gap-3">
        <p className="text-muted">
          {comparing
            ? "Pick 2 or 3 hostels to compare"
            : `${shown.length} hostel${shown.length === 1 ? "" : "s"} saved`}
        </p>
        {shown.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setComparing(!comparing);
              setPicked([]);
            }}
            className="inline-flex min-h-11 items-center rounded-full border border-ink px-4 text-sm font-medium hover:bg-sand"
          >
            {comparing ? "Cancel" : "Compare"}
          </button>
        )}
      </div>
      <ul className={`mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${comparing ? "pb-24" : ""}`}>
        {shown.map((h) => {
          const on = chosen.includes(h.slug);
          const shake = refused?.slug === h.slug;
          return (
            <li key={h.id} className="relative flex">
              <HostelCard hostel={h} />
              {comparing && (
                <button
                  key={shake ? refused.n : 0}
                  type="button"
                  onClick={() => pick(h.slug)}
                  aria-pressed={on}
                  aria-label={`Compare ${h.name}`}
                  className={`absolute inset-0 z-10 rounded-[var(--radius-card)] transition-colors duration-100 ${
                    on ? "bg-ink/10 ring-3 ring-ink" : "bg-paper/30"
                  } ${shake ? "hh-shake" : ""}`}
                >
                  <span
                    className={`absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full border-2 ${
                      on ? "border-ink bg-ink text-paper" : "border-line bg-paper"
                    }`}
                  >
                    {on && <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />}
                  </span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {comparing && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 p-3 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center gap-3">
            <p className="flex-1 text-sm text-muted" aria-live="polite">
              {chosen.length} of {MAX_COMPARE} picked
            </p>
            {chosen.length >= 2 ? (
              <Link
                href={`/compare?h=${chosen.map(encodeURIComponent).join(",")}`}
                className="flex min-h-12 flex-[2] items-center justify-center rounded-full bg-red px-6 font-bold text-paper hover:bg-red-dark"
              >
                Compare {chosen.length}
              </Link>
            ) : (
              <span className="flex min-h-12 flex-[2] items-center justify-center rounded-full bg-sand px-6 font-bold text-muted">
                Compare
              </span>
            )}
          </div>
        </div>
      )}
    </>
  );
}
