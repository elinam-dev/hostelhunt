"use client";

import { useSyncExternalStore } from "react";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";

// Saved hostels live in localStorage, so students can save without an account.
// When signed in, each change is mirrored to the `favourites` table (see SavedSync).
const KEY = "hh-saved";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();

let lastRaw: string | null = null;
let lastList: string[] = EMPTY;

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === lastRaw) return lastList;
  lastRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    lastList = Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : EMPTY;
  } catch {
    lastList = EMPTY;
  }
  return lastList;
}

function write(list: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Private mode or full storage: the heart simply won't stick.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSaved(): string[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function addSaved(slugs: string[]) {
  const current = read();
  const next = [...current, ...slugs.filter((s) => !current.includes(s))];
  if (next.length !== current.length) write(next);
}

export function removeSaved(slugs: string[]) {
  const current = read();
  const next = current.filter((s) => !slugs.includes(s));
  if (next.length !== current.length) write(next);
}

export function toggleSaved(slug: string): boolean {
  const on = !read().includes(slug);
  if (on) addSaved([slug]);
  else removeSaved([slug]);
  void mirror(slug, on);
  return on;
}

async function mirror(slug: string, on: boolean) {
  if (!supabaseConfigured) return;
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;
  const { data: hostel } = await supabase.from("hostels").select("id").eq("slug", slug).maybeSingle();
  if (!hostel) return;
  if (on) await supabase.from("favourites").upsert({ user_id: auth.user.id, hostel_id: hostel.id });
  else await supabase.from("favourites").delete().eq("user_id", auth.user.id).eq("hostel_id", hostel.id);
}

// Once per page load when signed in: pull the account's saved hostels into this
// phone, and push this phone's saves up to the account.
export async function syncSaved() {
  if (!supabaseConfigured) return;
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;
  const { data } = await supabase.from("favourites").select("hostels (id, slug)").eq("user_id", auth.user.id);
  const remote = (data ?? []).flatMap((r) => {
    const h = r.hostels as unknown as { id: string; slug: string } | null;
    return h ? [h] : [];
  });
  addSaved(remote.map((h) => h.slug));
  const missing = read().filter((s) => !remote.some((h) => h.slug === s));
  if (!missing.length) return;
  const { data: rows } = await supabase.from("hostels").select("id").in("slug", missing);
  if (rows?.length) {
    await supabase.from("favourites").upsert(rows.map((r) => ({ user_id: auth.user!.id, hostel_id: r.id })));
  }
}
