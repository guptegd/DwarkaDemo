import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signUp } from "../actions";
import { ActionForm, Field } from "@/components/auth-form";
import { AuthSheet } from "@/components/auth-sheet";
import { backend } from "@/lib/backend";
import { safeNext } from "@/lib/search";

export const metadata: Metadata = { title: "Sign up" };

export default async function SignUp({ searchParams }: PageProps<"/signup">) {
  const next = safeNext((await searchParams).next);
  if (await backend().user()) redirect(next);
  return (
    <AuthSheet title="Sign up to read">
      <p className="text-sm text-soft">It is free. You can then open the full library and read every text. We bring you back to where you were.</p>
      <ActionForm action={signUp} button="Sign up">
        <input type="hidden" name="next" value={next} />
        <Field label="Name" name="name" auto="name" />
        <Field label="Email" name="email" type="email" auto="email" />
        <Field label="Password" name="password" type="password" auto="new-password" hint="At least 8 characters" />
      </ActionForm>
      <p className="text-center text-sm">Already signed up? <Link className="font-semibold text-saffron underline" href={`/login?next=${encodeURIComponent(next)}`}>Log in</Link></p>
    </AuthSheet>
  );
}
