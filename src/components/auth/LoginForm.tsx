"use client";

import { useState } from "react";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import { inputClass, secondaryBtn } from "@/components/ui/form";
import { Grow } from "@/components/ui/motion";
import { SubmitButton } from "@/components/auth/AccountForms";

const googleOn = process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "1";

export function LoginForm({ next, linkError }: { next: string; linkError: boolean }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(
    linkError ? "That link didn't work. It may be old, or opened in a different browser. Get a new one below." : "",
  );

  const callback = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  if (!supabaseConfigured) return <p className="mt-6 rounded-[var(--radius-card)] bg-sand p-5">Sign-in is off in demo mode.</p>;

  return (
    <Grow className="mt-6">
      {sent ? (
        <div className="hh-wipe rounded-[var(--radius-card)] bg-success-soft p-5" role="status">
          <p className="font-bold text-success">Check your email</p>
          <p className="mt-1 text-ink">We sent a sign-in link to {email}. Open it in this same browser.</p>
          <button type="button" onClick={() => setSent(false)} className="mt-3 min-h-11 font-medium text-red underline underline-offset-4">
            Use a different email
          </button>
        </div>
      ) : (
    <div className="space-y-4">
      {error && <p role="alert" className="hh-wipe rounded-[var(--radius-card)] bg-red-soft p-4 text-red-dark">{error}</p>}
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          const { error } = await createClient().auth.signInWithOtp({ email, options: { emailRedirectTo: callback() } });
          setBusy(false);
          if (!error) setSent(true);
          else if (error.status === 429) setError("Too many tries. Wait a few minutes, then try again.");
          else setError("We couldn't send the link. Check the email address and try again.");
        }}
      >
        <label className="block font-medium">
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </label>
        <SubmitButton pending={busy} idle="Email me a sign-in link" busy="Sending" />
      </form>
      {googleOn && (
        <button
          type="button"
          className={secondaryBtn}
          onClick={async () => {
            const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback() } });
            if (error) setError("Google sign-in didn't work. Try the email link.");
          }}
        >
          Continue with Google
        </button>
      )}
    </div>
      )}
    </Grow>
  );
}
