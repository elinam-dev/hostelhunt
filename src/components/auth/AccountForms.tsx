"use client";

import { startTransition, useActionState } from "react";
import { applyAsManager, deleteAccount, saveAccount, type FormState } from "@/app/account/actions";
import { Check, LoaderCircle } from "lucide-react";
import { inputClass, secondaryBtn } from "@/components/ui/form";
import { Grow } from "@/components/ui/motion";

interface Defaults {
  full_name: string | null;
  phone: string | null;
  whatsapp: string | null;
}

// Submitting with onSubmit (not action=) keeps what people typed if there's an error.
function useForm(action: (s: FormState, f: FormData) => Promise<FormState>) {
  const [state, run, pending] = useActionState<FormState, FormData>(action, {});
  return { state, run, pending };
}

// Only errors get a text box. Success is shown on the button itself (see SubmitButton).
export function Message({ state }: { state: FormState }) {
  return (
    <Grow>
      {state.error && <p role="alert" className="mb-4 rounded-[var(--radius-card)] bg-red-soft p-4 text-red-dark">{state.error}</p>}
    </Grow>
  );
}

export function SubmitButton({ pending, done, idle, busy, success, form }: { pending: boolean; done?: number; idle: string; busy: string; success?: string; form?: string }) {
  return (
    <button
      key={done}
      form={form}
      disabled={pending}
      data-pending={pending || undefined}
      data-done={done ? true : undefined}
      className="hh-submit min-h-12 w-full rounded-full bg-red px-6 font-bold text-paper hover:bg-red-dark"
    >
      <span className="hh-idle">{idle}</span>
      <span className="hh-busy" aria-hidden="true"><LoaderCircle className="h-5 w-5 animate-spin" /> {busy}</span>
      <span className="hh-done" aria-hidden="true"><Check className="h-5 w-5" strokeWidth={3} /> {success}</span>
      {done ? <span className="sr-only" role="status">{success}</span> : null}
    </button>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block font-medium">
      {label}
      <input className={inputClass} {...props} />
    </label>
  );
}

const submit =
  (run: (f: FormData) => void, start: (cb: () => void) => void) => (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    start(() => run(data));
  };

export function AccountForm({ profile }: { profile: Defaults }) {
  const { state, run, pending } = useForm(saveAccount);
  return (
    <form onSubmit={submit(run, startTransition)} className="mt-6 space-y-4">
      <Message state={state} />
      <Field label="Name" name="full_name" required maxLength={80} autoComplete="name" defaultValue={profile.full_name ?? ""} />
      <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" defaultValue={profile.phone ?? ""} />
      <SubmitButton pending={pending} done={state.at} idle="Save" busy="Saving" success="Saved" />
    </form>
  );
}

export function JoinForm({ profile }: { profile: Defaults }) {
  const { state, run, pending } = useForm(applyAsManager);
  return (
    <form onSubmit={submit(run, startTransition)} className="mt-6 space-y-4">
      <Message state={state} />
      <Field label="Your name" name="full_name" required maxLength={80} autoComplete="name" defaultValue={profile.full_name ?? ""} />
      <Field label="Phone" name="phone" type="tel" required autoComplete="tel" placeholder="024 123 4567" defaultValue={profile.phone ?? ""} />
      <Field label="WhatsApp (if different)" name="whatsapp" type="tel" defaultValue={profile.whatsapp ?? ""} />
      <Field label="Hostel name" name="applied_hostel_name" required maxLength={120} />
      <fieldset>
        <legend className="font-medium">I am the</legend>
        <div className="mt-1 flex gap-6">
          {(["owner", "caretaker"] as const).map((r) => (
            <label key={r} className="flex min-h-11 items-center gap-2 capitalize">
              <input type="radio" name="applied_hostel_role" value={r} required className="h-5 w-5 accent-red" />
              {r}
            </label>
          ))}
        </div>
      </fieldset>
      <SubmitButton pending={pending} idle="Send application" busy="Sending" />
    </form>
  );
}

export function DeleteAccountForm() {
  const { state, run, pending } = useForm(deleteAccount);
  return (
    <details className="mt-10 border-t border-line pt-6">
      <summary className="min-h-11 cursor-pointer font-medium text-red">Delete my account</summary>
      <form onSubmit={submit(run, startTransition)} className="mt-3 space-y-4">
        <p className="text-muted">This removes your account and saved hostels for good. Any hostel you list stays on the site, without a manager.</p>
        <Message state={state} />
        <Field label="Type DELETE to confirm" name="confirm" required autoComplete="off" />
        <button disabled={pending} className={secondaryBtn}>{pending ? "Deleting…" : "Delete account"}</button>
      </form>
    </details>
  );
}
