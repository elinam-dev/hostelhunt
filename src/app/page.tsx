import { Suspense } from "react";
import { LogoLoader } from "@/components/LogoLoader";
import { BrowseView } from "@/components/hostel/BrowseView";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <section className="bg-sand">
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-10 sm:pt-14">
          <h1 className="max-w-2xl text-4xl font-bold leading-[1.05] tracking-tight text-balance sm:text-5xl">
            Find a hostel near Central University <span className="text-red">before it fills up.</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Compare prices, room types and walking time around Miotso, see which hostels still have rooms, then call or
            WhatsApp the manager directly.
          </p>
        </div>
      </section>
      <Suspense fallback={<LogoLoader />}>
        <BrowseView searchParams={searchParams} basePath="/" />
      </Suspense>
    </>
  );
}
