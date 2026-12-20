"use client";
import { useActionState, type ReactNode } from "react";
import type { FormState } from "@/app/actions";

export function ActionForm({ action, button, done, children }: {
  action: (s: FormState, f: FormData) => Promise<FormState>; button: string; done?: ReactNode; children: ReactNode;
}) {
  const [state, run, busy] = useActionState(action, {});
  if (state.done) return <p role="status" className="card p-4">{done}</p>;
  return (
    <form action={run} className="grid gap-4" noValidate>
      {children}
      {state.error && <p role="alert" className="border-l-4 border-saffron pl-3 text-saffron-dark">{state.error}</p>}
      <button className="button w-full" disabled={busy}>{busy ? "Please wait" : button}</button>
    </form>
  );
}

export function Field({ label, name, type = "text", auto, hint }: { label: string; name: string; type?: string; auto: string; hint?: string }) {
  return (
    <label className="grid gap-1 text-sm text-soft">
      {label}
      <input className="field text-base text-ink" name={name} type={type} autoComplete={auto} required aria-describedby={hint ? `${name}-hint` : undefined} />
      {hint && <span id={`${name}-hint`}>{hint}</span>}
    </label>
  );
}
