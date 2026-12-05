"use server";

import { createClient, supabaseConfigured } from "@/lib/supabase/server";
import { reportSchema } from "@/lib/validators";
import type { FormState } from "@/app/account/actions";

export async function reportHostel(_: FormState, form: FormData): Promise<FormState> {
  if (!supabaseConfigured) return { error: "Reports are off in demo mode." };
  const parsed = reportSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Please sign in to send a report." };

  const { error } = await supabase.from("reports").insert({ ...parsed.data, user_id: auth.user.id });
  if (error) {
    // Raised by the limit_reports trigger.
    if (error.message.includes("5 reports a day")) return { error: error.message };
    return { error: "Something went wrong. Please try again." };
  }
  return { ok: "Sent", at: Date.now() };
}
