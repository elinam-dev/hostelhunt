import type { Metadata } from "next";

export const metadata: Metadata = { title: "List your hostel" };

// Placeholder until the manager sign-up and dashboard are built (Step 6).
export default function JoinPage() {
  const wa = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP;
  return (
    <section className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="text-4xl font-bold leading-tight tracking-tight">List your hostel on HostelHunt</h1>
      <p className="mt-4 text-lg text-muted">
        Central University students search here for rooms near Miotso. Listing is free for the first academic year:
        add your rooms and prices, mark them full when they are taken, and students call or WhatsApp you directly.
      </p>
      <p className="mt-6 rounded-[var(--radius-card)] bg-sand p-5">
        Manager sign-up opens soon.
        {wa ? (
          <>
            {" "}
            Message us on WhatsApp to be listed now:{" "}
            <a className="font-bold text-red underline underline-offset-4" href={`https://wa.me/${wa}`}>
              +{wa}
            </a>
          </>
        ) : null}
      </p>
    </section>
  );
}
