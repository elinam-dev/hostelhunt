# HostelHunt

Hostel finder for Central University (Miotso) students. Next.js 16 + Supabase + Tailwind v4.

## Run it

```bash
npm install
cp .env.example .env.local   # leave Supabase empty to use demo listings
npm run dev                  # http://localhost:3000
```

## Connect Supabase

1. Create a Supabase project, copy the URL and anon key into `.env.local`.
2. Run `supabase/migrations/20261203000000_init.sql`, then `supabase/seed.sql`, in the SQL editor
   (or `npx supabase db push` with the CLI linked).
3. Make yourself admin: `update profiles set role = 'admin' where id = '<your user id>';`

## What's built

- Splash animation, logo, brand tokens, Space Grotesk (self-hosted)
- Browse page (`/`, `/hostels`): search, gender chips, filters (price, room type, walk time, amenities, free rooms), sort, filters kept in the URL
- Hostel page (`/hostels/[slug]`): photos, rooms and prices table, amenities, directions, Call / WhatsApp (pre-filled) / Share, similar hostels
- Database: 10 tables, browse view, triggers, Row Level Security, photo storage bucket
- `/manage/join` placeholder (manager sign-up is Step 6)

Demo listings are made up and show only when Supabase is not configured.
