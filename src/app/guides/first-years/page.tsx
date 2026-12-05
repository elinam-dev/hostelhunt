import type { Metadata } from "next";
import { Guide } from "../Guide";

const title = "Finding a hostel near Central University Miotso: a guide for first years";
const description =
  "How to choose a hostel near Central University's Miotso campus: when to start, what to compare, questions to ask the manager and how to stay safe when paying.";

export const metadata: Metadata = {
  title: "Hostels near Central University Miotso for first years",
  description,
  openGraph: { title, description, type: "article" },
  alternates: { canonical: "/guides/first-years" },
};

export default function FirstYearsGuide() {
  return (
    <Guide
      title={title}
      intro="Your first hostel decides how far you walk every morning, how much you pay and how well you sleep. Here's how to choose well."
      cta={{ href: "/hostels?avail=1&sort=closest", label: "See hostels with free rooms, closest first" }}
    >
      <section>
        <h2>Start early</h2>
        <p>
          The hostels closest to campus usually fill up first. Start looking as soon as you have your admission, and
          save a few options so you can compare them before you decide.
        </p>
      </section>

      <section>
        <h2>What to compare</h2>
        <ul>
          <li>
            <strong>Walking time.</strong> A short walk saves you money on transport and time every day. Ask how
            the route looks at night.
          </li>
          <li>
            <strong>Price per year.</strong> Check what it includes. Ask whether water and electricity are part of
            the rent or paid separately.
          </li>
          <li>
            <strong>Room size.</strong> A single room costs more; sharing with 2 to 4 people costs less. Think about
            how you study and sleep.
          </li>
          <li>
            <strong>Washroom and kitchen.</strong> Is the washroom inside the room or shared? Can you cook?
          </li>
          <li>
            <strong>Water, power and security.</strong> Ask about running water, what happens during power cuts,
            and whether there is a gate, a caretaker or a security person.
          </li>
        </ul>
      </section>

      <section>
        <h2>Questions to ask the manager</h2>
        <ul>
          <li>Which rooms are free right now, and for how long will you hold one?</li>
          <li>What exactly does the price cover? Are there any other fees?</li>
          <li>How do I pay, and will I get a receipt?</li>
          <li>Can I see the exact room before I pay?</li>
          <li>What are the rules on visitors and closing time?</li>
        </ul>
      </section>

      <section>
        <h2>Stay safe when paying</h2>
        <p>
          Always visit the hostel and see the room before you pay anything. Pay the manager you met, get a receipt,
          and be careful with anyone who pushes you to pay quickly to &ldquo;hold&rdquo; a room you haven&apos;t
          seen. HostelHunt never takes payments.
        </p>
        <p>
          If a listing looks wrong or fake, use &ldquo;Report a problem with this listing&rdquo; on the hostel&apos;s
          page and we&apos;ll check it.
        </p>
      </section>
    </Guide>
  );
}
