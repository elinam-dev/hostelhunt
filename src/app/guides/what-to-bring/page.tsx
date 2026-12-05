import type { Metadata } from "next";
import { Guide } from "../Guide";

const title = "What to bring to your hostel: a checklist for students";
const description =
  "A practical packing list for moving into a hostel near Central University Miotso: bedding, power, water, cooking, security and documents.";

export const metadata: Metadata = {
  title: "What to bring to your hostel",
  description,
  openGraph: { title, description, type: "article" },
  alternates: { canonical: "/guides/what-to-bring" },
};

export default function WhatToBringGuide() {
  return (
    <Guide
      title={title}
      intro="Ask your hostel manager what the room already has before you buy anything. Then use this list so you don't forget the basics."
      cta={{ href: "/hostels", label: "Find a hostel near campus" }}
    >
      <section>
        <h2>Bed and room</h2>
        <ul>
          <li>Ask whether a mattress is provided. If not, bring one that fits the bed.</li>
          <li>Bedsheets, a pillow and a light blanket</li>
          <li>A mosquito net</li>
          <li>Hangers and a small storage box</li>
          <li>A padlock for your room or wardrobe</li>
        </ul>
      </section>

      <section>
        <h2>Power</h2>
        <ul>
          <li>An extension board, ideally with surge protection</li>
          <li>A rechargeable lamp and a power bank for power cuts</li>
          <li>Your phone and laptop chargers</li>
        </ul>
      </section>

      <section>
        <h2>Water and washing</h2>
        <ul>
          <li>A bucket and a cup or bowl</li>
          <li>Towel, slippers and toiletries</li>
          <li>Laundry soap and a few pegs</li>
        </ul>
      </section>

      <section>
        <h2>Food</h2>
        <ul>
          <li>A cup, plate, bowl and cutlery</li>
          <li>If your hostel has a kitchen: a small pot, a cooking stove (check what is allowed) and food storage tins</li>
          <li>A water bottle</li>
        </ul>
      </section>

      <section>
        <h2>Papers</h2>
        <ul>
          <li>Your admission letter and ID</li>
          <li>Your hostel receipt or agreement</li>
          <li>Passport photos, for forms</li>
        </ul>
      </section>
    </Guide>
  );
}
