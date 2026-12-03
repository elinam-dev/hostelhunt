-- HostelHunt seed: campus + amenities.
-- Real hostels are added from the field survey (Step 8), not here.

-- TODO: replace with the exact pin of the Miotso main gate.
insert into public.campuses (name, slug, lat, lng)
values ('Central University — Miotso', 'central-university-miotso', 5.7800, 0.0600)
on conflict (slug) do nothing;

insert into public.amenities (key, label, icon) values
  ('water', 'Running water', 'droplets'),
  ('backup_power', 'Power backup', 'zap'),
  ('wifi', 'Wi-Fi', 'wifi'),
  ('security', 'Security guard', 'shield-check'),
  ('cctv', 'CCTV', 'cctv'),
  ('study_room', 'Study room', 'book-open'),
  ('laundry', 'Laundry area', 'shirt'),
  ('parking', 'Parking', 'car'),
  ('shuttle', 'Shuttle to campus', 'bus'),
  ('shared_kitchen', 'Shared kitchen', 'cooking-pot')
on conflict (key) do nothing;
