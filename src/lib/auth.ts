import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export type Role = "student" | "manager" | "admin";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  role: Role;
  manager_approved: boolean;
  applied_hostel_name: string | null;
}

export const getProfile = cache(async (): Promise<Profile | null> => {
  if (!supabaseConfigured) return null;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, whatsapp, role, manager_approved, applied_hostel_name")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (error) throw error;
  return data ? { ...(data as Omit<Profile, "email">), email: auth.user.email ?? "" } : null;
});

export async function requireProfile(next: string): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect(`/login?next=${encodeURIComponent(next)}`);
  return profile;
}
