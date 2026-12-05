import Link from "next/link";
import type { ReactNode } from "react";

export function Guide({
  title,
  intro,
  children,
  cta,
}: {
  title: string;
  intro: string;
  children: ReactNode;
  cta: { href: string; label: string };
}) {
  return (
    <article className="mx-auto max-w-2xl px-4 py-10">
      <p className="text-sm font-medium text-red">HostelHunt guide</p>
      <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-balance sm:text-4xl">{title}</h1>
      <p className="mt-4 text-lg text-muted">{intro}</p>
      <div className="mt-8 space-y-8 text-lg leading-relaxed [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:leading-tight [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
        {children}
      </div>
      <Link
        href={cta.href}
        className="mt-10 flex min-h-12 items-center justify-center rounded-full bg-red px-6 font-bold text-paper hover:bg-red-dark"
      >
        {cta.label}
      </Link>
    </article>
  );
}
