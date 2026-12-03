import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">We couldn&apos;t find that hostel</h1>
      <p className="mt-3 text-muted">It may have been removed or renamed.</p>
      <Link href="/hostels" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-red px-6 font-bold text-paper">
        Browse all hostels
      </Link>
    </section>
  );
}
