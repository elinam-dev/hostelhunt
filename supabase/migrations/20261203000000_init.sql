-- HostelHunt initial schema
-- Tables, enums, view, triggers, Row Level Security, storage bucket.

create extension if not exists "pgcrypto";

-- ---------- Enums ----------
create type public.user_role as enum ('student', 'manager', 'admin');
create type public.hostel_gender as enum ('male', 'female', 'mixed');
create type public.hostel_status as enum ('draft', 'pending', 'approved', 'rejected', 'hidden');
create type public.contact_channel as enum ('call', 'whatsapp');
create type public.report_status as enum ('open', 'resolved', 'dismissed');

-- ---------- Tables ----------
create table public.campuses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  lat double precision not null,
  lng double precision not null,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  role public.user_role not null default 'student',
  manager_approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.hostels (
  id uuid primary key default gen_random_uuid(),
  campus_id uuid not null references public.campuses (id) on delete restrict,
  manager_id uuid references public.profiles (id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  gender public.hostel_gender not null,
  address text,
  landmark text,
  lat double precision,
  lng double precision,
  walk_minutes integer check (walk_minutes is null or walk_minutes between 0 and 180),
  phone text,
  whatsapp text,
  status public.hostel_status not null default 'draft',
  rejection_reason text,
  verified boolean not null default false,
  claimed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.room_types (
  id uuid primary key default gen_random_uuid(),
  hostel_id uuid not null references public.hostels (id) on delete cascade,
  occupancy smallint not null check (occupancy between 1 and 6),
  price_per_year_ghs numeric(10, 2) check (price_per_year_ghs is null or price_per_year_ghs >= 0),
  price_per_sem_ghs numeric(10, 2) check (price_per_sem_ghs is null or price_per_sem_ghs >= 0),
  total_rooms integer not null default 0 check (total_rooms >= 0),
  available_rooms integer not null default 0 check (available_rooms >= 0),
  has_own_washroom boolean not null default false,
  has_kitchen boolean not null default false,
  has_ac boolean not null default false,
  notes text,
  updated_at timestamptz not null default now(),
  constraint available_lte_total check (available_rooms <= total_rooms)
);

create table public.amenities (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  label text not null,
  icon text not null
);

create table public.hostel_amenities (
  hostel_id uuid not null references public.hostels (id) on delete cascade,
  amenity_id uuid not null references public.amenities (id) on delete cascade,
  primary key (hostel_id, amenity_id)
);

create table public.hostel_photos (
  id uuid primary key default gen_random_uuid(),
  hostel_id uuid not null references public.hostels (id) on delete cascade,
  path text not null,
  caption text,
  sort_order integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.favourites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  hostel_id uuid not null references public.hostels (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, hostel_id)
);

create table public.contact_events (
  id uuid primary key default gen_random_uuid(),
  hostel_id uuid not null references public.hostels (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  channel public.contact_channel not null,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  hostel_id uuid not null references public.hostels (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null,
  details text,
  status public.report_status not null default 'open',
  created_at timestamptz not null default now()
);

-- ---------- Indexes ----------
create index hostels_campus_status_idx on public.hostels (campus_id, status);
create index hostels_manager_idx on public.hostels (manager_id);
create index room_types_hostel_idx on public.room_types (hostel_id);
create index hostel_photos_hostel_idx on public.hostel_photos (hostel_id, sort_order);
create index contact_events_hostel_idx on public.contact_events (hostel_id, created_at);

-- ---------- Helpers ----------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_approved_manager()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'manager' and manager_approved
  );
$$;

create or replace function public.manages_hostel(h uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.hostels where id = h and manager_id = auth.uid());
$$;

create or replace function public.hostel_is_public(h uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.hostels where id = h and status = 'approved');
$$;

-- ---------- Triggers ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger hostels_touch before update on public.hostels
  for each row execute function public.touch_updated_at();
create trigger room_types_touch before update on public.room_types
  for each row execute function public.touch_updated_at();

-- Room availability changes also bump the hostel's "last updated".
create or replace function public.bump_hostel_updated()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.hostels set updated_at = now() where id = coalesce(new.hostel_id, old.hostel_id);
  return null;
end;
$$;

create trigger room_types_bump after insert or update or delete on public.room_types
  for each row execute function public.bump_hostel_updated();

-- New auth user -> profile row.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'));
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Managers cannot approve, verify or change status beyond draft/pending themselves.
create or replace function public.guard_hostel_admin_fields()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() or auth.uid() is null then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.verified := false;
    new.claimed := true;
    new.manager_id := auth.uid();
    if new.status not in ('draft', 'pending') then new.status := 'pending'; end if;
    return new;
  end if;
  new.verified := old.verified;
  new.claimed := old.claimed;
  new.manager_id := old.manager_id;
  new.rejection_reason := old.rejection_reason;
  -- Timestamp-only updates (e.g. room availability bumps) keep the status.
  if new.status = old.status
     and (new.name, new.description, new.gender, new.address, new.landmark, new.lat, new.lng,
          new.walk_minutes, new.phone, new.whatsapp, new.slug)
         is not distinct from
         (old.name, old.description, old.gender, old.address, old.landmark, old.lat, old.lng,
          old.walk_minutes, old.phone, old.whatsapp, old.slug) then
    return new;
  end if;
  -- Any manager edit to a live listing's details goes back for review.
  if new.status = 'approved' and old.status <> 'approved' then
    new.status := 'pending';
  elsif old.status = 'approved' and new.status = 'approved' then
    new.status := 'pending';
  elsif new.status not in ('draft', 'pending', 'hidden') then
    new.status := old.status;
  end if;
  return new;
end;
$$;

create trigger hostels_guard before insert or update on public.hostels
  for each row execute function public.guard_hostel_admin_fields();

-- Users cannot promote themselves.
create or replace function public.guard_profile_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() or auth.uid() is null then
    return new;
  end if;
  if new.role = 'admin' and old.role <> 'admin' then new.role := old.role; end if;
  new.manager_approved := old.manager_approved;
  return new;
end;
$$;

create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_role();

-- ---------- Browse view ----------
create or replace view public.hostel_cards with (security_invoker = true) as
select
  h.id,
  h.slug,
  h.name,
  h.gender,
  h.landmark,
  h.walk_minutes,
  h.verified,
  h.claimed,
  h.lat,
  h.lng,
  h.updated_at,
  h.campus_id,
  (select min(rt.price_per_year_ghs) from public.room_types rt where rt.hostel_id = h.id) as min_price_ghs,
  (select max(rt.price_per_year_ghs) from public.room_types rt where rt.hostel_id = h.id) as max_price_ghs,
  coalesce((select sum(rt.available_rooms) from public.room_types rt where rt.hostel_id = h.id), 0)::int as available_rooms,
  coalesce((select array_agg(distinct rt.occupancy order by rt.occupancy) from public.room_types rt where rt.hostel_id = h.id), '{}') as occupancies,
  coalesce((select array_agg(a.key order by a.key) from public.hostel_amenities ha join public.amenities a on a.id = ha.amenity_id where ha.hostel_id = h.id), '{}') as amenity_keys,
  (select p.path from public.hostel_photos p where p.hostel_id = h.id order by p.is_cover desc, p.sort_order limit 1) as cover_path
from public.hostels h
where h.status = 'approved';

-- ---------- Row Level Security ----------
alter table public.campuses enable row level security;
alter table public.profiles enable row level security;
alter table public.hostels enable row level security;
alter table public.room_types enable row level security;
alter table public.amenities enable row level security;
alter table public.hostel_amenities enable row level security;
alter table public.hostel_photos enable row level security;
alter table public.favourites enable row level security;
alter table public.contact_events enable row level security;
alter table public.reports enable row level security;

-- campuses / amenities: public read, admin write
create policy "campuses read" on public.campuses for select using (true);
create policy "campuses admin" on public.campuses for all using (public.is_admin()) with check (public.is_admin());
create policy "amenities read" on public.amenities for select using (true);
create policy "amenities admin" on public.amenities for all using (public.is_admin()) with check (public.is_admin());

-- profiles
create policy "profiles self read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles self update" on public.profiles for update using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- hostels
create policy "hostels public read" on public.hostels for select
  using (status = 'approved' or manager_id = auth.uid() or public.is_admin());
create policy "hostels manager insert" on public.hostels for insert
  with check (public.is_approved_manager() or public.is_admin());
create policy "hostels manager update" on public.hostels for update
  using (manager_id = auth.uid() or public.is_admin())
  with check (manager_id = auth.uid() or public.is_admin());
create policy "hostels admin delete" on public.hostels for delete using (public.is_admin());

-- child tables of hostels
create policy "room_types read" on public.room_types for select
  using (public.hostel_is_public(hostel_id) or public.manages_hostel(hostel_id) or public.is_admin());
create policy "room_types write" on public.room_types for all
  using (public.manages_hostel(hostel_id) or public.is_admin())
  with check (public.manages_hostel(hostel_id) or public.is_admin());

create policy "hostel_amenities read" on public.hostel_amenities for select
  using (public.hostel_is_public(hostel_id) or public.manages_hostel(hostel_id) or public.is_admin());
create policy "hostel_amenities write" on public.hostel_amenities for all
  using (public.manages_hostel(hostel_id) or public.is_admin())
  with check (public.manages_hostel(hostel_id) or public.is_admin());

create policy "hostel_photos read" on public.hostel_photos for select
  using (public.hostel_is_public(hostel_id) or public.manages_hostel(hostel_id) or public.is_admin());
create policy "hostel_photos write" on public.hostel_photos for all
  using (public.manages_hostel(hostel_id) or public.is_admin())
  with check (public.manages_hostel(hostel_id) or public.is_admin());

-- favourites: own rows only
create policy "favourites own" on public.favourites for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- contact events: anyone may log a tap on a public hostel; managers see their own, admin sees all
create policy "contact_events insert" on public.contact_events for insert
  with check (public.hostel_is_public(hostel_id) and (user_id is null or user_id = auth.uid()));
create policy "contact_events read" on public.contact_events for select
  using (public.manages_hostel(hostel_id) or public.is_admin());

-- reports: signed-in users file, admin handles
create policy "reports insert" on public.reports for insert
  with check (user_id = auth.uid() and public.hostel_is_public(hostel_id));
create policy "reports read" on public.reports for select using (user_id = auth.uid() or public.is_admin());
create policy "reports admin" on public.reports for update using (public.is_admin()) with check (public.is_admin());

-- ---------- Storage ----------
insert into storage.buckets (id, name, public)
values ('hostel-photos', 'hostel-photos', true)
on conflict (id) do nothing;

-- Files live at hostel-photos/<hostel_id>/<file>
create policy "hostel photos public read" on storage.objects for select
  using (bucket_id = 'hostel-photos');
create policy "hostel photos manager upload" on storage.objects for insert
  with check (
    bucket_id = 'hostel-photos'
    and (public.is_admin() or public.manages_hostel(((storage.foldername(name))[1])::uuid))
  );
create policy "hostel photos manager delete" on storage.objects for delete
  using (
    bucket_id = 'hostel-photos'
    and (public.is_admin() or public.manages_hostel(((storage.foldername(name))[1])::uuid))
  );

-- ---------- Hardening (Supabase advisors) ----------
alter function public.touch_updated_at() set search_path = public;
revoke execute on function public.bump_hostel_updated() from public, anon, authenticated;
revoke execute on function public.guard_hostel_admin_fields() from public, anon, authenticated;
revoke execute on function public.guard_profile_role() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;
