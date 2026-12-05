import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ArrowLeft, BadgeCheck, Check, Minus } from "lucide-react";
import { getHostel, usingDemoData } from "@/lib/hostels";
import { formatGhs, genderLabel, occupancyLabel, updatedLabel, walkLabel } from "@/lib/format";
import type { HostelDetail } from "@/types/db";
import { LogoLoader } from "@/components/LogoLoader";
import { DemoBanner } from "@/components/DemoBanner";
import { AvailabilityBadge } from "@/components/ui/Badges";

export const metadata: Metadata = { title: "Compare hostels", robots: { index: false } };

export default function ComparePage({ searchParams }: PageProps<"/compare">) {
  return (
    <Suspense fallback={<LogoLoader />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

const Yes = ({ on }: { on: boolean }) =>
  on ? <Check className="h-5 w-5 text-success" aria-label="Yes" /> : <Minus className="h-5 w-5 text-line" aria-label="No" />;

function minPrice(h: HostelDetail) {
  const p = h.room_types.map((r) => r.price_per_year_ghs).filter((n): n is number => n != null);
  return p.length ? Math.min(...p) : null;
}

async function Content({ searchParams }: { searchParams: PageProps<"/compare">["searchParams"] }) {
  const raw = (await searchParams).h;
  const slugs = [...new Set((Array.isArray(raw) ? raw[0] : raw ?? "").split(",").filter(Boolean))].slice(0, 3);
  const hostels = (await Promise.all(slugs.map((s) => getHostel(s)))).filter((h): h is HostelDetail => h != null);

  if (hostels.length < 2) {
    return (
      <section className="mx-auto max-w-md px-4 py-14 text-center">
        <h1 className="text-2xl font-bold">Pick 2 or 3 hostels to compare</h1>
        <p className="mt-2 text-muted">Save hostels with the heart, then tap Compare on your saved list.</p>
        <Link href="/saved" className="mt-5 inline-flex min-h-11 items-center rounded-full bg-ink px-5 font-medium text-paper">
          Go to saved hostels
        </Link>
      </section>
    );
  }

  const prices = hostels.map(minPrice);
  const cheapest = Math.min(...prices.filter((p): p is number => p != null));
  const walks = hostels.map((h) => h.walk_minutes).filter((w): w is number => w != null);
  const closest = walks.length ? Math.min(...walks) : null;
  const amenities = [...new Map(hostels.flatMap((h) => h.amenities).map((a) => [a.key, a])).values()].sort((a, b) =>
    a.label.localeCompare(b.label),
  );
  const any = (h: HostelDetail, k: "has_own_washroom" | "has_kitchen" | "has_ac") => h.room_types.some((r) => r[k]);

  const rows: [string, (h: HostelDetail, i: number) => ReactNode][] = [
    [
      "From",
      (_, i) => (
        <span className={`font-bold ${prices[i] === cheapest ? "text-success" : ""}`}>
          {formatGhs(prices[i])}
          {prices[i] != null && <span className="font-normal text-muted"> / year</span>}
        </span>
      ),
    ],
    ["Walk", (h) => <span className={h.walk_minutes === closest ? "font-bold text-success" : ""}>{walkLabel(h.walk_minutes)}</span>],
    ["For", (h) => genderLabel[h.gender]],
    ["Rooms free", (h) => <AvailabilityBadge available={h.room_types.reduce((s, r) => s + r.available_rooms, 0)} />],
    ["Room sizes", (h) => h.room_types.map((r) => occupancyLabel(r.occupancy)).join(", ") || "Not listed"],
    ["Own washroom", (h) => <Yes on={any(h, "has_own_washroom")} />],
    ["Kitchen", (h) => <Yes on={any(h, "has_kitchen")} />],
    ["AC", (h) => <Yes on={any(h, "has_ac")} />],
    ...amenities.map((a): [string, (h: HostelDetail) => ReactNode] => [a.label, (h) => <Yes on={h.amenities.some((x) => x.key === a.key)} />]),
    ["Verified", (h) => <Yes on={h.verified} />],
    ["Updated", (h) => <span className="text-muted">{updatedLabel(h.updated_at)}</span>],
  ];

  const cell = "p-3 align-top";
  const first = "sticky left-0 z-10 bg-paper p-3 align-top text-sm font-medium text-muted";

  return (
    <>
      {usingDemoData && <DemoBanner />}
      <section className="mx-auto max-w-6xl px-4 py-6">
        <Link href="/saved" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Saved hostels
        </Link>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Compare</h1>
        <div className="-mx-4 mt-4 overflow-x-auto px-4">
          <table className="w-full min-w-[520px] border-separate border-spacing-0 text-left">
            <thead>
              <tr>
                <th className={`${first} w-28 border-b border-line`}>
                  <span className="sr-only">Detail</span>
                </th>
                {hostels.map((h) => (
                  <th key={h.id} scope="col" className={`${cell} border-b border-line`}>
                    <Link href={`/hostels/${h.slug}`} className="inline-flex items-start gap-1 text-lg font-bold leading-tight underline-offset-4 hover:underline">
                      {h.name}
                      {h.verified && <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-red" aria-label="Verified" />}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, render]) => (
                <tr key={label}>
                  <th scope="row" className={`${first} border-b border-line`}>
                    {label}
                  </th>
                  {hostels.map((h, i) => (
                    <td key={h.id} className={`${cell} border-b border-line`}>
                      {render(h, i)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted">Green marks the cheapest and the closest.</p>
      </section>
    </>
  );
}
