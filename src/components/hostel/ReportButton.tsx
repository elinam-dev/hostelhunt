"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { Check, Flag } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Message, SubmitButton } from "@/components/auth/AccountForms";
import { primaryBtn, secondaryBtn } from "@/components/ui/form";
import { IconSwap } from "@/components/ui/motion";
import { createClient } from "@/lib/supabase/client";
import { REPORT_REASONS } from "@/lib/validators";
import { reportHostel } from "@/app/hostels/[slug]/actions";

export function ReportButton({ hostelId, slug }: { hostelId: string; slug: string }) {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [state, run, pending] = useActionState(reportHostel, {});
  const [sentAt, setSentAt] = useState<number>();

  // After a report goes through, let the button pulse, then close the sheet.
  useEffect(() => {
    if (!state.at) return;
    const t = setTimeout(() => {
      setOpen(false);
      setSentAt(state.at);
    }, 1400);
    return () => clearTimeout(t);
  }, [state.at]);

  const show = () => {
    setOpen(true);
    if (signedIn !== null) return;
    try {
      createClient()
        .auth.getUser()
        .then(({ data }) => setSignedIn(Boolean(data.user)))
        .catch(() => setSignedIn(false));
    } catch {
      setSignedIn(false);
    }
  };

  const sent = Boolean(sentAt);

  return (
    <>
      <button
        type="button"
        onClick={show}
        disabled={sent}
        className={`mt-4 inline-flex min-h-11 items-center gap-2 text-sm ${sent ? "text-success" : "text-muted hover:text-ink"}`}
      >
        <IconSwap on={sent} from={<Flag className="h-4 w-4" />} to={<Check className="h-4 w-4" strokeWidth={3} />} />
        {sent ? "Thanks. We'll check this listing." : "Report a problem with this listing"}
      </button>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        labelledBy="report-title"
        footer={
          signedIn === false ? (
            <>
              <button type="button" onClick={() => setOpen(false)} className={`${secondaryBtn} flex-1`}>
                Cancel
              </button>
              <Link href={`/login?next=${encodeURIComponent(`/hostels/${slug}`)}`} className={`${primaryBtn} flex-[2]`}>
                Sign in
              </Link>
            </>
          ) : (
            <SubmitButton form="report-form" pending={pending || signedIn === null} done={state.at} idle="Send report" busy="Sending" success="Sent" />
          )
        }
      >
        <h2 id="report-title" className="text-xl font-bold">
          What&apos;s wrong?
        </h2>
        {signedIn === false ? (
          <p className="mt-3 text-muted">Sign in to send a report. It helps us stop fake listings, and we may contact you to check.</p>
        ) : (
          <form
            id="report-form"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              startTransition(() => run(data));
            }}
            className="mt-4"
          >
            <Message state={state} />
            <input type="hidden" name="hostel_id" value={hostelId} />
            <fieldset className="space-y-1">
              <legend className="sr-only">Reason</legend>
              {Object.entries(REPORT_REASONS).map(([key, label]) => (
                <label key={key} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[var(--radius-card)] px-2 hover:bg-sand">
                  <input type="radio" name="reason" value={key} required className="h-5 w-5 accent-red" />
                  {label}
                </label>
              ))}
            </fieldset>
            <label className="mt-4 block font-medium">
              More details (optional)
              <textarea
                name="details"
                maxLength={500}
                rows={3}
                className="mt-1 block w-full rounded-[var(--radius-card)] border border-line bg-paper px-4 py-3 text-base"
                placeholder="e.g. The manager said the price is now GH₵ 7,000"
              />
            </label>
          </form>
        )}
      </Sheet>
    </>
  );
}
