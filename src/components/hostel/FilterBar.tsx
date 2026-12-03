"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Amenity, Gender } from "@/types/db";
import { activeFilterCount, filtersToParams, type Filters, type SortKey } from "@/lib/filters";

const GENDERS: { value: Gender | undefined; label: string }[] = [
  { value: undefined, label: "All" },
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "mixed", label: "Mixed" },
];
const PRICES = [4000, 5000, 6000, 8000, 10000, 13000];
const OCCUPANCIES = [1, 2, 3, 4];
const WALKS = [5, 10, 20];

const chip = (on: boolean) =>
  `min-h-11 rounded-full border px-4 text-sm font-medium transition ${
    on ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink hover:border-ink"
  }`;

export function FilterBar({ filters, amenities }: { filters: Filters; amenities: Amenity[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Filters>(filters);
  const [q, setQ] = useState(filters.q ?? "");

  const go = (next: Filters) => {
    const qs = filtersToParams(next).toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  const count = activeFilterCount(filters);

  return (
    <div className="flex flex-col gap-3" aria-busy={pending}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          go({ ...filters, q: q.trim() || undefined });
        }}
        className="relative"
      >
        <label htmlFor="hostel-search" className="sr-only">
          Search hostels by name or landmark
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          id="hostel-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search hostel name or landmark"
          className="h-12 w-full rounded-full border border-line bg-paper pl-12 pr-4 text-base outline-none focus:border-ink"
        />
      </form>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {GENDERS.map((g) => (
          <button
            key={g.label}
            type="button"
            aria-pressed={filters.gender === g.value}
            className={chip(filters.gender === g.value)}
            onClick={() => go({ ...filters, gender: g.value })}
          >
            {g.label}
          </button>
        ))}
        <span className="mx-1 h-6 w-px shrink-0 bg-line" aria-hidden="true" />
        <button type="button" className={`${chip(count > 0)} flex shrink-0 items-center gap-2`} onClick={() => setOpen(true)}>
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filters{count > 0 ? ` (${count})` : ""}
        </button>
        <label className="ml-auto flex shrink-0 items-center gap-2 text-sm text-muted">
          Sort
          <select
            value={filters.sort}
            onChange={(e) => go({ ...filters, sort: e.target.value as SortKey })}
            className="min-h-11 rounded-full border border-line bg-paper px-3 text-sm text-ink"
          >
            <option value="cheapest">Cheapest</option>
            <option value="closest">Closest</option>
            <option value="updated">Recently updated</option>
          </select>
        </label>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40 sm:items-center" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="filters-title"
            className="flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-3xl bg-paper sm:max-w-lg sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex-1 overflow-y-auto p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="filters-title" className="text-xl font-bold">
                Filters
              </h2>
              <button type="button" aria-label="Close filters" className="rounded-full p-2.5 hover:bg-sand" onClick={() => setOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <fieldset className="mb-6">
              <legend className="mb-2 font-medium">Max price per year</legend>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={chip(!draft.maxPrice)} onClick={() => setDraft({ ...draft, maxPrice: undefined })}>
                  Any
                </button>
                {PRICES.map((p) => (
                  <button key={p} type="button" className={chip(draft.maxPrice === p)} onClick={() => setDraft({ ...draft, maxPrice: p })}>
                    GH₵ {p.toLocaleString("en-GH")}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mb-6">
              <legend className="mb-2 font-medium">Room type</legend>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={chip(!draft.occupancy)} onClick={() => setDraft({ ...draft, occupancy: undefined })}>
                  Any
                </button>
                {OCCUPANCIES.map((o) => (
                  <button key={o} type="button" className={chip(draft.occupancy === o)} onClick={() => setDraft({ ...draft, occupancy: o })}>
                    {o === 1 ? "Single" : `${o} in a room`}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mb-6">
              <legend className="mb-2 font-medium">Walk to campus</legend>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={chip(!draft.walk)} onClick={() => setDraft({ ...draft, walk: undefined })}>
                  Any
                </button>
                {WALKS.map((w) => (
                  <button key={w} type="button" className={chip(draft.walk === w)} onClick={() => setDraft({ ...draft, walk: w })}>
                    Under {w} min
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mb-6">
              <legend className="mb-2 font-medium">Must have</legend>
              <div className="flex flex-wrap gap-2">
                {amenities.map((a) => {
                  const on = draft.amenities.includes(a.key);
                  return (
                    <button
                      key={a.key}
                      type="button"
                      aria-pressed={on}
                      className={chip(on)}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          amenities: on ? draft.amenities.filter((k) => k !== a.key) : [...draft.amenities, a.key],
                        })
                      }
                    >
                      {a.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={draft.available}
                onChange={(e) => setDraft({ ...draft, available: e.target.checked })}
                className="h-5 w-5 accent-[#B00E0E]"
              />
              <span className="font-medium">Only hostels with free rooms</span>
            </label>

            </div>
            <div className="flex gap-3 border-t border-line bg-paper p-4">
              <button
                type="button"
                className="min-h-12 flex-1 rounded-full border border-line font-medium hover:border-ink"
                onClick={() => setDraft({ ...draft, maxPrice: undefined, occupancy: undefined, walk: undefined, amenities: [], available: false })}
              >
                Clear
              </button>
              <button
                type="button"
                className="min-h-12 flex-[2] rounded-full bg-red font-bold text-paper hover:bg-red-dark"
                onClick={() => {
                  setOpen(false);
                  go(draft);
                }}
              >
                Show hostels
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
