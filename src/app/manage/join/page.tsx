import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoLoader } from "@/components/LogoLoader";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";
import { JoinForm } from "@/components/auth/AccountForms";
import { primaryBtn } from "@/components/ui/form";

export const metadata: Metadata = { title: "List your hostel" };

async function Content() {
  const profile = await getProfile();
  if (profile && profile.role !== "student") redirect("/manage");
  if (profile) return <JoinForm profile={profile} />;
  return (
    <div className="mt-6 max-w-sm">
      <Link href="/signup?next=%2Fmanage%2Fjoin" className={primaryBtn}>Start with your email</Link>
    </div>
  );
}

export default function JoinPage() {
  const wa = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP;
  return (
    <section className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="text-4xl font-bold leading-tight tracking-tight">List your hostel on HostelHunt</h1>
      <p className="mt-4 text-lg text-muted">
        Central University students search here for rooms near Miotso. Listing is free for the first academic year.
        Apply below, and we&apos;ll call you to check your details.
      </p>
      <Suspense fallback={<LogoLoader />}>
        <Content />
      </Suspense>
      {wa ? (
        <p className="mt-6 text-muted">
          Need help? WhatsApp us:{" "}
          <a className="font-bold text-red underline underline-offset-4" href={`https://wa.me/${wa}`}>+{wa}</a>
        </p>
      ) : null}
    </section>
  );
}
