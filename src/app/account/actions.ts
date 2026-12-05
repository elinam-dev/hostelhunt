"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { accountSchema, joinSchema } from "@/lib/validators";

export interface FormState {
  error?: string;
  ok?: string;
  at?: number;
}

const FAILED = "Something went wrong. Please try again.";

export async function saveAccount(_: FormState, form: FormData): Promise<FormState> {
  const profile = await requireProfile("/account");
  const parsed = accountSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", profile.id);
  if (error) return { error: FAILED };
  revalidatePath("/", "layout");
  return { ok: "Saved", at: Date.now() };
}

export async function applyAsManager(_: FormState, form: FormData): Promise<FormState> {
  const profile = await requireProfile("/manage/join");
  if (profile.role !== "student") redirect("/manage");
  const parsed = joinSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  // The database keeps manager_approved false until an admin changes it.
  const { error } = await supabase
    .from("profiles")
    .update({ ...parsed.data, role: "manager", manager_applied_at: new Date().toISOString() })
    .eq("id", profile.id);
  if (error) return { error: FAILED };
  revalidatePath("/", "layout");
  redirect("/manage");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function deleteAccount(_: FormState, form: FormData): Promise<FormState> {
  await requireProfile("/account");
  if (form.get("confirm") !== "DELETE") return { error: "Type DELETE to confirm." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { error: FAILED };
  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/");
}
