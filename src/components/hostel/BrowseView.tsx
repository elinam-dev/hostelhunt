import Link from "next/link";
import { listAmenities, listHostels, usingDemoData } from "@/lib/hostels";
import { filtersToParams, parseFilters } from "@/lib/filters";
import { FilterBar } from "@/components/hostel/FilterBar";
import { HostelCard } from "@/components/hostel/HostelCard";
import { DemoBanner } from "@/components/DemoBanner";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function BrowseView({ searchParams, basePath }: { searchParams: SP; basePath: string }) {
  const filters = parseFilters(await searchParams);
  const [hostels, amenities] = await Promise.all([listHostels(filters), listAmenities()]);

  return (
    <>
      {usingDemoData && <DemoBanner />}
      <section className="mx-auto max-w-6xl px-4 py-6">
        <FilterBar key={filtersToParams(filters).toString()} filters={filters} amenities={amenities} />
        <p className="hh-results mt-5 text-sm text-muted" aria-live="polite">
          {hostels.length} hostel{hostels.length === 1 ? "" : "s"} near Central University, Miotso
        </p>
        {hostels.length ? (
          <ul className="hh-results mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hostels.map((h) => (
              <li key={h.id} className="flex">
                <div className="flex w-full">
                  <HostelCard hostel={h} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="hh-results mt-6 rounded-[var(--radius-card)] bg-sand p-8 text-center">
            {filtersToParams(filters).toString() === "" ? (
              <>
                <p className="text-lg font-bold">Hostels are being added</p>
                <p className="mt-1 text-muted">We&apos;re visiting hostels around Miotso now. Check back soon.</p>
              </>
            ) : (
              <>
            <p className="text-lg font-bold">No hostels match these filters</p>
            <p className="mt-1 text-muted">Try a higher price, a longer walk, or fewer must-haves.</p>
            <Link href={basePath} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-ink px-5 font-medium text-paper">
              Clear all filters
            </Link>
              </>
            )}
          </div>
        )}
      </section>
    </>
  );
}
