import type { Metadata } from "next";
import { Suspense } from "react";
import { LogoLoader } from "@/components/LogoLoader";
import { requireProfile } from "@/lib/auth";
import { AccountForm, DeleteAccountForm } from "@/components/auth/AccountForms";
import { secondaryBtn } from "@/components/ui/form";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

async function Content() {
  const profile = await requireProfile("/account");
  return (
    <>
      <p className="mt-2 text-muted">Signed in as {profile.email}</p>
      <AccountForm profile={profile} />
      <form action={signOut} className="mt-4">
        <button className={secondaryBtn}>Sign out</button>
      </form>
      {profile.role !== "admin" && <DeleteAccountForm />}
    </>
  );
}

export default function AccountPage() {
  return (
    <section className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-3xl font-bold tracking-tight">Your account</h1>
      <Suspense fallback={<LogoLoader />}>
        <Content />
      </Suspense>
    </section>
  );
}
