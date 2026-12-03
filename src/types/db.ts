// Hand-written to match supabase/migrations. Replace with generated types:
// npx supabase gen types typescript --project-id <id> > src/types/supabase.ts

export type Gender = "male" | "female" | "mixed";
export type HostelStatus = "draft" | "pending" | "approved" | "rejected" | "hidden";

export interface HostelCard {
  id: string;
  slug: string;
  name: string;
  gender: Gender;
  landmark: string | null;
  walk_minutes: number | null;
  verified: boolean;
  claimed: boolean;
  lat: number | null;
  lng: number | null;
  updated_at: string;
  min_price_ghs: number | null;
  max_price_ghs: number | null;
  available_rooms: number;
  occupancies: number[];
  amenity_keys: string[];
  cover_path: string | null;
}

export interface RoomType {
  id: string;
  occupancy: number;
  price_per_year_ghs: number | null;
  price_per_sem_ghs: number | null;
  total_rooms: number;
  available_rooms: number;
  has_own_washroom: boolean;
  has_kitchen: boolean;
  has_ac: boolean;
  notes: string | null;
}

export interface Amenity {
  key: string;
  label: string;
  icon: string;
}

export interface HostelPhoto {
  id: string;
  path: string;
  caption: string | null;
  sort_order: number;
  is_cover: boolean;
}

export interface HostelDetail {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  gender: Gender;
  address: string | null;
  landmark: string | null;
  lat: number | null;
  lng: number | null;
  walk_minutes: number | null;
  phone: string | null;
  whatsapp: string | null;
  verified: boolean;
  claimed: boolean;
  updated_at: string;
  room_types: RoomType[];
  amenities: Amenity[];
  photos: HostelPhoto[];
}
