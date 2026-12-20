import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow } from "./icons";
import { Temple } from "./temple";

/** Hero picture on top and a white sheet rising over it, as in the mockup's login screens. */
export function AuthSheet({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="grow md:grid md:place-items-center md:px-4 md:py-10">
      <div className="mx-auto w-full md:max-w-md md:overflow-hidden md:rounded-2xl md:border md:border-line md:shadow-lg">
        <div className="hero relative flex h-56 items-end justify-center overflow-hidden">
          <Link href="/" aria-label="Back to home" className="absolute left-4 top-4 z-10 grid size-9 place-items-center rounded-full bg-white text-ink"><Arrow /></Link>
          <Temple className="w-48 translate-y-8" />
        </div>
        <div className="sheet -mt-6 grid gap-5 px-6 pb-10 pt-7">
          <h1 className="text-xl">{title}</h1>
          {children}
          <p className="text-center text-sm text-soft"><Link href="/privacy" className="link">Privacy</Link></p>
        </div>
      </div>
    </main>
  );
}
