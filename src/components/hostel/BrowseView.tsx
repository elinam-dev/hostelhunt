import Link from "next/link";
import { listAmenities, listHostels, usingDemoData } from "@/lib/hostels";
import { filtersToParams, parseFilters, type Filters, type View } from "@/lib/filters";
import { FilterBar } from "@/components/hostel/FilterBar";
import { HostelCard } from "@/components/hostel/HostelCard";
import type { HostelCard as HostelCardType } from "@/types/db";
import { DemoBanner } from "@/components/DemoBanner";
import { MapView } from "@/components/hostel/MapView";
import { List, Map as MapIcon } from "lucide-react";

type SP = Promise<Record<string, string | string[] | undefined>>;

const PAGE = 20;

export async function BrowseView({ searchParams, basePath }: { searchParams: SP; basePath: string }) {
  const params = await searchParams;
  const filters = parseFilters(params);
  // How many cards to show; "Show more" raises it by PAGE. Kept in the URL so it works without JS.
  const n = Math.min(200, Math.max(PAGE, Math.ceil(Number(params.n) / PAGE) * PAGE || PAGE));
  const [hostels, amenities] = await Promise.all([listHostels(filters), listAmenities()]);

  return (
    <>
      {usingDemoData && <DemoBanner />}
      <section className="mx-auto max-w-6xl px-4 py-6">
        <FilterBar key={filtersToParams(filters).toString()} filters={filters} amenities={amenities} />
        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="hh-results text-sm text-muted" aria-live="polite">
            {hostels.length} hostel{hostels.length === 1 ? "" : "s"} near Central University, Miotso
          </p>
          <ViewSwitch filters={filters} basePath={basePath} />
        </div>
        {hostels.length && filters.view === "map" ? (
          <div className="hh-results mt-3">
            <MapView hostels={hostels} />
            <NoPin hostels={hostels.filter((h) => h.lat == null || h.lng == null)} />
          </div>
        ) : hostels.length ? (
          <>
            <ul className="hh-results mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {hostels.slice(0, n).map((h) => (
                <li key={h.id} className="flex">
                  <div className="flex w-full">
                    <HostelCard hostel={h} />
                  </div>
                </li>
              ))}
            </ul>
            {hostels.length > n && <ShowMore filters={filters} basePath={basePath} n={n} left={hostels.length - n} />}
          </>
        ) : (
          <div className="hh-results mt-6 rounded-[var(--radius-card)] bg-sand p-8 text-center">
            {filtersToParams({ ...filters, view: "list" }).toString() === "" ? (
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

function ViewSwitch({ filters, basePath }: { filters: Filters; basePath: string }) {
  const href = (view: View) => {
    const qs = filtersToParams({ ...filters, view }).toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const item = (view: View, label: string, icon: React.ReactNode) => {
    const on = filters.view === view;
    return (
      <Link
        href={href(view)}
        scroll={false}
        aria-current={on ? "page" : undefined}
        className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors duration-100 ${
          on ? "bg-ink text-paper" : "text-ink hover:bg-sand"
        }`}
      >
        {icon}
        {label}
      </Link>
    );
  };
  return (
    <nav aria-label="Show as" className="flex shrink-0 rounded-full border border-line p-0.5">
      {item("list", "List", <List className="h-4 w-4" aria-hidden="true" />)}
      {item("map", "Map", <MapIcon className="h-4 w-4" aria-hidden="true" />)}
    </nav>
  );
}

function NoPin({ hostels }: { hostels: HostelCardType[] }) {
  if (!hostels.length) return null;
  return (
    <div className="mt-4 text-sm">
      <p className="text-muted">
        {hostels.length} hostel{hostels.length === 1 ? " has" : "s have"} no map pin yet:
      </p>
      <ul className="mt-1 flex flex-wrap gap-x-4">
        {hostels.map((h) => (
          <li key={h.id}>
            <Link href={`/hostels/${h.slug}`} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
              {h.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ShowMore({ filters, basePath, n, left }: { filters: Filters; basePath: string; n: number; left: number }) {
  const qs = filtersToParams(filters);
  qs.set("n", String(n + PAGE));
  return (
    <div className="mt-6 flex justify-center">
      <Link
        href={`${basePath}?${qs}`}
        scroll={false}
        className="inline-flex min-h-12 items-center rounded-full border border-ink px-6 font-bold hover:bg-sand"
      >
        Show more hostels ({left} left)
      </Link>
    </div>
  );
}
