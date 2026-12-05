import type { Metadata } from "next";
import { Suspense } from "react";
import { LogoLoader } from "@/components/LogoLoader";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Manage", robots: { index: false } };

// The full dashboard is Step 6.
async function Content() {
  const profile = await requireProfile("/manage");
  if (profile.role === "student") redirect("/manage/join");
  const approved = profile.role === "admin" || profile.manager_approved;
  return (
    <div className="mt-6 rounded-[var(--radius-card)] bg-sand p-5">
      <p className="text-lg font-bold">{approved ? "You're approved" : "We'll call you to verify"}</p>
      <p className="mt-1 text-muted">
        {approved
          ? "Adding and editing hostels opens here soon."
          : `Thanks for applying${profile.applied_hostel_name ? ` for ${profile.applied_hostel_name}` : ""}. We'll call ${profile.phone ?? "you"} before your hostel goes live.`}
      </p>
    </div>
  );
}

export default function ManagePage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="text-3xl font-bold tracking-tight">My hostels</h1>
      <Suspense fallback={<LogoLoader />}>
        <Content />
      </Suspense>
    </section>
  );
}
