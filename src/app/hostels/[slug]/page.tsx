import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LogoLoader } from "@/components/LogoLoader";
import { ArrowLeft, BadgeCheck, Check, Footprints, MapPin, Minus } from "lucide-react";
import { getHostel, listSimilar, usingDemoData } from "@/lib/hostels";
import { formatGhs, genderLabel, occupancyLabel, photoUrl, updatedLabel, walkLabel } from "@/lib/format";
import { AvailabilityBadge, GenderBadge } from "@/components/ui/Badges";
import { ContactBar } from "@/components/hostel/ContactBar";
import { AmenityIcon } from "@/components/hostel/AmenityIcon";
import { HostelCard } from "@/components/hostel/HostelCard";
import { DemoBanner } from "@/components/DemoBanner";
import { LogoMark } from "@/components/Logo";
import { SaveButton } from "@/components/hostel/SaveButton";
import { ReportButton } from "@/components/hostel/ReportButton";

export async function generateMetadata({ params }: PageProps<"/hostels/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const h = await getHostel(slug);
  if (!h) return { title: "Hostel not found" };
  const cheapest = h.room_types.find((r) => r.price_per_year_ghs != null);
  const title = `${h.name} — ${genderLabel[h.gender]} hostel near Central University Miotso`;
  const description = `${walkLabel(h.walk_minutes)} to campus. ${h.room_types
    .map((r) => occupancyLabel(r.occupancy))
    .join(", ")}${cheapest ? ` from ${formatGhs(cheapest.price_per_year_ghs)} a year` : ""}.`;
  const cover = photoUrl(h.photos[0]?.path ?? null);
  return { title, description, openGraph: { title, description, images: cover ? [cover] : undefined } };
}

const Yes = ({ on }: { on: boolean }) =>
  on ? <Check className="mx-auto h-5 w-5 text-success" aria-label="Yes" /> : <Minus className="mx-auto h-5 w-5 text-line" aria-label="No" />;

export default function HostelPage({ params }: PageProps<"/hostels/[slug]">) {
  return (
    <Suspense fallback={<LogoLoader />}>
      <HostelContent params={params} />
    </Suspense>
  );
}

async function HostelContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const hostel = await getHostel(slug);
  if (!hostel) notFound();
  const similar = await listSimilar(hostel);

  const prices = hostel.room_types.map((r) => r.price_per_year_ghs).filter((n): n is number => n != null);
  const minPrice = prices.length ? Math.min(...prices) : null;
  const firstFree = hostel.room_types.find((r) => r.available_rooms > 0) ?? hostel.room_types[0];
  const roomHint = firstFree ? occupancyLabel(firstFree.occupancy).toLowerCase() : "room";
  const directions =
    hostel.lat != null && hostel.lng != null
      ? `https://www.google.com/maps/dir/?api=1&destination=${hostel.lat},${hostel.lng}`
      : null;

  return (
    <>
      {usingDemoData && <DemoBanner />}
      <article className="mx-auto max-w-6xl px-4 pb-28 pt-4 md:pb-12">
        <Link href="/hostels" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All hostels
        </Link>

        {/* Gallery */}
        {hostel.photos.length ? (
          <div className="hh-wipe no-scrollbar -mx-4 mt-2 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {hostel.photos.map((p, i) => {
              const src = photoUrl(p.path);
              return src ? (
                <div key={p.id} className="relative aspect-[4/3] w-[85%] shrink-0 snap-start overflow-hidden rounded-[var(--radius-card)] bg-sand sm:w-[48%]">
                  <Image src={src} alt={p.caption ?? `${hostel.name} photo ${i + 1}`} fill sizes="(min-width: 640px) 50vw, 85vw" className="object-cover" priority={i === 0} />
                </div>
              ) : null;
            })}
          </div>
        ) : (
          <div className="hh-wipe mt-2 flex aspect-[3/1] items-center justify-center rounded-[var(--radius-card)] bg-sand text-line">
            <LogoMark className="h-20 w-auto opacity-60" />
            <span className="sr-only">No photos yet</span>
          </div>
        )}

        <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <GenderBadge gender={hostel.gender} />
              {hostel.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-soft px-2.5 py-1 text-xs font-medium text-red">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" /> Verified
                </span>
              )}
              {!hostel.claimed && (
                <span className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">Not yet claimed by manager</span>
              )}
            </div>
            <div className="mt-3 flex items-start justify-between gap-3">
              <h1 className="hh-wipe hh-wipe-2 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{hostel.name}</h1>
              <SaveButton slug={hostel.slug} name={hostel.name} className="-mr-2 shrink-0 hover:bg-sand" />
            </div>
            <ul className="mt-3 flex flex-col gap-1.5 text-muted">
              <li className="flex items-center gap-2">
                <Footprints className="h-5 w-5" aria-hidden="true" /> {walkLabel(hostel.walk_minutes)} to the main gate
              </li>
              {(hostel.landmark || hostel.address) && (
                <li className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                  {[hostel.landmark, hostel.address].filter(Boolean).join(", ")}
                  {directions && (
                    <a href={directions} target="_blank" rel="noopener noreferrer" className="ml-1 font-medium text-red underline underline-offset-4">
                      Directions
                    </a>
                  )}
                </li>
              )}
              <li className="text-sm">{updatedLabel(hostel.updated_at)}</li>
            </ul>
            {hostel.description && <p className="mt-5 max-w-prose text-lg leading-relaxed">{hostel.description}</p>}

            <section className="mt-8" aria-labelledby="rooms-title">
              <h2 id="rooms-title" className="text-xl font-bold">
                Rooms and prices
              </h2>
              <div className="mt-3 overflow-x-auto rounded-[var(--radius-card)] border border-line">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-sand text-muted">
                    <tr>
                      <th className="p-3 font-medium">Room</th>
                      <th className="p-3 text-right font-medium">Per year</th>
                      <th className="p-3 text-right font-medium">Per semester</th>
                      <th className="p-3 text-center font-medium">Own washroom</th>
                      <th className="p-3 text-center font-medium">Kitchen</th>
                      <th className="p-3 text-center font-medium">AC</th>
                      <th className="p-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hostel.room_types.map((r) => (
                      <tr key={r.id} className="border-t border-line">
                        <td className="p-3 font-medium whitespace-nowrap">{occupancyLabel(r.occupancy)}</td>
                        <td className="p-3 text-right font-bold whitespace-nowrap">{formatGhs(r.price_per_year_ghs)}</td>
                        <td className="p-3 text-right whitespace-nowrap">{formatGhs(r.price_per_sem_ghs)}</td>
                        <td className="p-3"><Yes on={r.has_own_washroom} /></td>
                        <td className="p-3"><Yes on={r.has_kitchen} /></td>
                        <td className="p-3"><Yes on={r.has_ac} /></td>
                        <td className="p-3 whitespace-nowrap"><AvailabilityBadge available={r.available_rooms} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-sm text-muted">Prices are set by the hostel. Confirm with the manager and visit before you pay anything.</p>
              {!usingDemoData && <ReportButton hostelId={hostel.id} slug={hostel.slug} />}
            </section>

            {hostel.amenities.length > 0 && (
              <section className="mt-8" aria-labelledby="amenities-title">
                <h2 id="amenities-title" className="text-xl font-bold">
                  Amenities
                </h2>
                <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {hostel.amenities.map((a) => (
                    <li key={a.key} className="flex items-center gap-2">
                      <AmenityIcon name={a.icon} className="h-5 w-5 text-red" />
                      {a.label}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="md:sticky md:top-24 md:self-start">
            <div className="md:rounded-[var(--radius-card)] md:border md:border-line md:p-5">
              <p className="hidden md:block">
                <span className="text-sm text-muted">from </span>
                <span className="text-2xl font-bold">{formatGhs(minPrice)}</span>
                <span className="text-sm text-muted"> / year</span>
              </p>
              <div className="md:mt-4">
                <ContactBar
                  hostelId={hostel.id}
                  hostelName={hostel.name}
                  phone={hostel.phone}
                  whatsapp={hostel.whatsapp}
                  roomHint={roomHint}
                />
              </div>
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-12" aria-labelledby="similar-title">
            <h2 id="similar-title" className="text-xl font-bold">
              Other {genderLabel[hostel.gender].toLowerCase()} hostels nearby
            </h2>
            <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((h) => (
                <li key={h.id} className="flex">
                  <HostelCard hostel={h} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </>
  );
}
