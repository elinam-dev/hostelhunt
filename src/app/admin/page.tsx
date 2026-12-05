import type { Metadata } from "next";
import { Suspense } from "react";
import { LogoLoader } from "@/components/LogoLoader";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

// The approval queue is Step 7.
async function Content() {
  const profile = await requireProfile("/admin");
  if (profile.role !== "admin") redirect("/");
  return <p className="mt-6 rounded-[var(--radius-card)] bg-sand p-5">You&apos;re signed in as admin. The approval queue opens here soon.</p>;
}

export default function AdminPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="text-3xl font-bold tracking-tight">Admin</h1>
      <Suspense fallback={<LogoLoader />}>
        <Content />
      </Suspense>
    </section>
  );
}
