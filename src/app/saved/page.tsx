import type { Metadata } from "next";
import { SavedList } from "./SavedList";

export const metadata: Metadata = { title: "Saved hostels", robots: { index: false } };

export default function SavedPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Saved hostels</h1>
      <SavedList />
    </section>
  );
}
