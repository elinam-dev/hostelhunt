import type { Gender } from "@/types/db";

export type SortKey = "cheapest" | "closest" | "updated";
export type View = "list" | "map";

export interface Filters {
  q?: string;
  gender?: Gender;
  maxPrice?: number;
  occupancy?: number;
  walk?: number;
  amenities: string[];
  available: boolean;
  sort: SortKey;
  view: View;
}

type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | undefined) => {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

export function parseFilters(params: Params): Filters {
  const gender = one(params.gender);
  const sort = one(params.sort);
  return {
    q: one(params.q)?.trim() || undefined,
    gender: gender === "male" || gender === "female" || gender === "mixed" ? gender : undefined,
    maxPrice: num(one(params.max)),
    occupancy: num(one(params.occ)),
    walk: num(one(params.walk)),
    amenities: (one(params.amen) ?? "").split(",").filter(Boolean),
    available: one(params.avail) === "1",
    sort: sort === "closest" || sort === "updated" ? sort : "cheapest",
    view: one(params.view) === "map" ? "map" : "list",
  };
}

export function filtersToParams(f: Filters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.gender) p.set("gender", f.gender);
  if (f.maxPrice) p.set("max", String(f.maxPrice));
  if (f.occupancy) p.set("occ", String(f.occupancy));
  if (f.walk) p.set("walk", String(f.walk));
  if (f.amenities.length) p.set("amen", f.amenities.join(","));
  if (f.available) p.set("avail", "1");
  if (f.sort !== "cheapest") p.set("sort", f.sort);
  if (f.view === "map") p.set("view", "map");
  return p;
}

export function activeFilterCount(f: Filters): number {
  return (
    (f.maxPrice ? 1 : 0) +
    (f.occupancy ? 1 : 0) +
    (f.walk ? 1 : 0) +
    f.amenities.length +
    (f.available ? 1 : 0)
  );
}
