import Link from "next/link";
import { Suspense } from "react";
import { LogoLoader } from "@/components/LogoLoader";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";
import { safeNext } from "@/lib/validators";
import { LoginForm } from "./LoginForm";

type SP = Promise<Record<string, string | string[] | undefined>>;

async function Content({ searchParams, mode }: { searchParams: SP; mode: "login" | "signup" }) {
  const sp = await searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : null);
  if (await getProfile()) redirect(next);
  const other = mode === "login" ? "signup" : "login";
  return (
    <>
      <LoginForm next={next} linkError={sp.error === "link"} />
      <p className="mt-6 text-muted">
        {mode === "login" ? "New here? " : "Already have an account? "}
        <Link href={`/${other}?next=${encodeURIComponent(next)}`} className="font-medium text-red underline underline-offset-4">
          {mode === "login" ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </>
  );
}

export function AuthPage({ searchParams, mode }: { searchParams: SP; mode: "login" | "signup" }) {
  return (
    <section className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-3xl font-bold tracking-tight">{mode === "login" ? "Sign in" : "Create your account"}</h1>
      <p className="mt-2 text-muted">No password needed. You don&apos;t need an account to browse hostels.</p>
      <Suspense fallback={<LogoLoader />}>
        <Content searchParams={searchParams} mode={mode} />
      </Suspense>
    </section>
  );
}
