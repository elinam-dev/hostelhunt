import "server-only";
import { io } from "next/cache";
import type { Amenity, HostelCard, HostelDetail } from "@/types/db";
import type { Filters } from "@/lib/filters";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";
import { AMENITIES, DEMO_HOSTELS } from "@/lib/demo-data";

export const usingDemoData = !supabaseConfigured;

// Postgres numeric columns arrive from PostgREST as strings ("6000.00").
const toNum = (v: unknown) => (v == null ? null : Number(v));

function toCard(h: HostelDetail): HostelCard {
  const prices = h.room_types.map((r) => r.price_per_year_ghs).filter((p): p is number => p != null);
  return {
    id: h.id,
    slug: h.slug,
    name: h.name,
    gender: h.gender,
    landmark: h.landmark,
    walk_minutes: h.walk_minutes,
    verified: h.verified,
    claimed: h.claimed,
    lat: h.lat,
    lng: h.lng,
    updated_at: h.updated_at,
    min_price_ghs: prices.length ? Math.min(...prices) : null,
    max_price_ghs: prices.length ? Math.max(...prices) : null,
    available_rooms: h.room_types.reduce((s, r) => s + r.available_rooms, 0),
    occupancies: [...new Set(h.room_types.map((r) => r.occupancy))].sort((a, b) => a - b),
    amenity_keys: h.amenities.map((a) => a.key),
    cover_path: h.photos.find((p) => p.is_cover)?.path ?? h.photos[0]?.path ?? null,
  };
}

function applyFilters(cards: HostelCard[], f: Filters): HostelCard[] {
  const q = f.q?.toLowerCase();
  const out = cards.filter(
    (c) =>
      (!q || c.name.toLowerCase().includes(q) || (c.landmark ?? "").toLowerCase().includes(q)) &&
      (!f.gender || c.gender === f.gender) &&
      (!f.maxPrice || (c.min_price_ghs != null && c.min_price_ghs <= f.maxPrice)) &&
      (!f.occupancy || c.occupancies.includes(f.occupancy)) &&
      (!f.walk || (c.walk_minutes != null && c.walk_minutes <= f.walk)) &&
      f.amenities.every((a) => c.amenity_keys.includes(a)) &&
      (!f.available || c.available_rooms > 0),
  );
  const big = Number.MAX_SAFE_INTEGER;
  return out.sort((a, b) => {
    if (f.sort === "closest") return (a.walk_minutes ?? big) - (b.walk_minutes ?? big);
    if (f.sort === "updated") return b.updated_at.localeCompare(a.updated_at);
    return (a.min_price_ghs ?? big) - (b.min_price_ghs ?? big);
  });
}

export async function listHostels(f: Filters): Promise<HostelCard[]> {
  if (!supabaseConfigured) return applyFilters(DEMO_HOSTELS.map(toCard), f);

  const supabase = await createClient();
  let query = supabase.from("hostel_cards").select("*").limit(200);
  if (f.gender) query = query.eq("gender", f.gender);
  if (f.maxPrice) query = query.lte("min_price_ghs", f.maxPrice);
  if (f.walk) query = query.lte("walk_minutes", f.walk);
  if (f.available) query = query.gt("available_rooms", 0);
  if (f.occupancy) query = query.contains("occupancies", [f.occupancy]);
  if (f.amenities.length) query = query.contains("amenity_keys", f.amenities);
  if (f.q) {
    const safe = f.q.replace(/[%,()]/g, " ");
    query = query.or(`name.ilike.%${safe}%,landmark.ilike.%${safe}%`);
  }
  const { data, error } = await query;
  if (error) throw error;
  // Sorting is redone in JS so null prices / walk times always sink to the end.
  const cards = (data ?? []).map((c) => ({
    ...c,
    min_price_ghs: toNum(c.min_price_ghs),
    max_price_ghs: toNum(c.max_price_ghs),
  })) as HostelCard[];
  return applyFilters(cards, { ...f, q: undefined });
}

// Cards for the given slugs, in the same order. Slugs that aren't live are left out.
export async function listHostelsBySlugs(slugs: string[]): Promise<HostelCard[]> {
  const wanted = [...new Set(slugs)].slice(0, 100);
  if (!wanted.length) return [];
  let cards: HostelCard[];
  if (!supabaseConfigured) {
    cards = DEMO_HOSTELS.filter((h) => wanted.includes(h.slug)).map(toCard);
  } else {
    const supabase = await createClient();
    const { data, error } = await supabase.from("hostel_cards").select("*").in("slug", wanted);
    if (error) throw error;
    cards = (data ?? []).map((c) => ({
      ...c,
      min_price_ghs: toNum(c.min_price_ghs),
      max_price_ghs: toNum(c.max_price_ghs),
    })) as HostelCard[];
  }
  return wanted.flatMap((s) => cards.find((c) => c.slug === s) ?? []);
}

export async function getHostel(slug: string): Promise<HostelDetail | null> {
  if (!supabaseConfigured) {
    // Demo data is in memory, so tell Next the page is per-request (it shows "Updated X days ago").
    await io();
    return DEMO_HOSTELS.find((h) => h.slug === slug) ?? null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("hostels")
    .select(
      `id, slug, name, description, gender, address, landmark, lat, lng, walk_minutes,
       phone, whatsapp, verified, claimed, updated_at,
       room_types (id, occupancy, price_per_year_ghs, price_per_sem_ghs, total_rooms, available_rooms,
                   has_own_washroom, has_kitchen, has_ac, notes),
       hostel_amenities ( amenities (key, label, icon) ),
       hostel_photos (id, path, caption, sort_order, is_cover)`,
    )
    .eq("slug", slug)
    .eq("status", "approved")
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const { hostel_amenities, hostel_photos, room_types, ...rest } = data as unknown as Omit<
    HostelDetail,
    "amenities" | "photos"
  > & {
    hostel_amenities: { amenities: Amenity }[];
    hostel_photos: HostelDetail["photos"];
  };
  return {
    ...rest,
    room_types: room_types
      .map((r) => ({ ...r, price_per_year_ghs: toNum(r.price_per_year_ghs), price_per_sem_ghs: toNum(r.price_per_sem_ghs) }))
      .sort((a, b) => a.occupancy - b.occupancy),
    amenities: hostel_amenities.map((x) => x.amenities),
    photos: [...hostel_photos].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order),
  };
}

export async function listSimilar(h: HostelDetail, limit = 3): Promise<HostelCard[]> {
  const all = await listHostels({ amenities: [], available: false, sort: "closest", view: "list", gender: h.gender });
  return all.filter((c) => c.id !== h.id).slice(0, limit);
}

export async function listAmenities(): Promise<Amenity[]> {
  if (!supabaseConfigured) return AMENITIES;
  const supabase = await createClient();
  const { data } = await supabase.from("amenities").select("key, label, icon").order("label");
  return data ?? AMENITIES;
}
