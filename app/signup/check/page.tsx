import type { Metadata } from "next";
import Link from "next/link";
import { isDemo } from "@/lib/backend";
import { safeNext } from "@/lib/search";

export const metadata: Metadata = { title: "Check your email" };

export default async function Check({ searchParams }: PageProps<"/signup/check">) {
  const next = safeNext((await searchParams).next);
  return (
    <main className="hero grid grow place-items-center px-4 py-10">
      <div className="grid w-full max-w-md gap-4">
        <div className="grid gap-3 rounded-2xl bg-white p-6 text-center shadow-lg">
          <h1 className="text-2xl">Check your email</h1>
          <p>We sent you a link. Open it to finish signing up and go back to your search.</p>
          <p className="text-sm text-soft">If it is not there in a few minutes, look in your spam folder.</p>
        </div>
        {isDemo && (
          <p className="rounded-2xl bg-slate p-5 text-white">
            Demo: no email is sent. <a className="font-semibold underline" href={`/auth/confirm?next=${encodeURIComponent(next)}`}>Open the confirmation link</a>
          </p>
        )}
        <Link href="/" className="button button-white">Back to home</Link>
      </div>
    </main>
  );
}
