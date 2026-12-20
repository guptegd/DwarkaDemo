import Link from "next/link";
import { queryPath } from "@/lib/search";
import type { Query } from "@/lib/types";

// Like the date strip in the mockup: pick a time of day. The dot is the colour of the sky then.
const TIMES = [
  { slug: "before-sunrise", name: "Before sunrise", dot: "#233a66" },
  { slug: "after-sunrise", name: "After sunrise", dot: "#f7b500" },
  { slug: "before-sunset", name: "Before sunset", dot: "#f08a3c" },
  { slug: "after-sunset", name: "After sunset", dot: "#5a2350" },
];

export function TimePills({ has, base, query }: { has: Set<string>; base: string; query: Query }) {
  return (
    <nav aria-label="Time of day" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      {TIMES.filter((t) => has.has(t.slug)).map((t) => {
        const active = query.filters.time === t.slug;
        return (
          <Link key={t.slug} className="chip justify-center sm:justify-start" aria-current={active ? "true" : undefined}
            href={queryPath(base, { q: query.q, filters: { ...query.filters, time: active ? "" : t.slug } })}>
            <span className="size-3 rounded-full ring-1 ring-white" style={{ background: t.dot }} aria-hidden="true" />{t.name}
          </Link>
        );
      })}
    </nav>
  );
}
