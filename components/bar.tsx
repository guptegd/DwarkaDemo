import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow } from "./icons";

/** The slate title bar with a round back button. On wide screens it becomes a plain page heading. */
export function BackBar({ title, native, href = "/", as: Tag = "h1" }: { title: string; native?: string; href?: string; as?: "h1" | "p" }) {
  return (
    <div className="bg-slate text-white md:bg-transparent md:text-ink">
      <div className="wrap flex items-center gap-3 py-3 md:pt-8 md:pb-2">
        <Link href={href} aria-label="Back" className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-ink md:border md:border-line"><Arrow /></Link>
        <Tag className="text-lg font-semibold md:text-3xl">
          {title}{native && <span lang="mr" className="font-normal"> ({native})</span>}
        </Tag>
      </div>
    </div>
  );
}

export function Page({ title, native, href, children }: { title: string; native?: string; href?: string; children: ReactNode }) {
  return (
    <>
      <BackBar title={title} native={native} href={href} />
      <main className="mx-auto grid w-full max-w-xl grow content-start gap-5 px-4 py-5 sm:px-6">{children}</main>
    </>
  );
}
