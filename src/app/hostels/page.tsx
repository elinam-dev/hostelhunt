import type { Metadata } from "next";
import { Suspense } from "react";
import { LogoLoader } from "@/components/LogoLoader";
import { BrowseView } from "@/components/hostel/BrowseView";

export const metadata: Metadata = {
  title: "Hostels near Central University Miotso",
  description: "Every hostel around Central University Miotso, with prices, room types, walking time and live availability.",
};

export default function HostelsPage({ searchParams }: PageProps<"/hostels">) {
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <h1 className="text-3xl font-bold tracking-tight">Hostels near Central University, Miotso</h1>
      </div>
      <Suspense fallback={<LogoLoader />}>
        <BrowseView searchParams={searchParams} basePath="/hostels" />
      </Suspense>
    </>
  );
}
