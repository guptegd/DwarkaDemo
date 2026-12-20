import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logIn } from "../actions";
import { ActionForm, Field } from "@/components/auth-form";
import { AuthSheet } from "@/components/auth-sheet";
import { backend } from "@/lib/backend";
import { safeNext } from "@/lib/search";

export const metadata: Metadata = { title: "Log in" };

export default async function LogIn({ searchParams }: PageProps<"/login">) {
  const p = await searchParams;
  const next = safeNext(p.next);
  if (await backend().user()) redirect(next);
  return (
    <AuthSheet title="Log in">
      {p.link === "old" && <p className="card border-l-4 border-l-haldi p-4 text-sm">That link could not sign you in. It may be old, already used, or opened in a different browser. If you have just confirmed your email, log in below.</p>}
      <p className="text-sm text-soft">Enter your details below and continue.</p>
      <ActionForm action={logIn} button="Log in">
        <input type="hidden" name="next" value={next} />
        <Field label="Email" name="email" type="email" auto="email" />
        <Field label="Password" name="password" type="password" auto="current-password" />
      </ActionForm>
      <p className="text-center text-sm"><Link className="link" href="/reset">Forgot password?</Link></p>
      <p className="text-center text-sm">Don&apos;t have an account? <Link className="font-semibold text-saffron underline" href={`/signup?next=${encodeURIComponent(next)}`}>Register now</Link></p>
    </AuthSheet>
  );
}
