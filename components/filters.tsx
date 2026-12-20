"use client";
import { useRef } from "react";
import type { Label, Query } from "@/lib/types";

const FACETS = [["god", "God"], ["time", "Time of day"], ["festival", "Festival"], ["problem", "Recited for"], ["length", "Length"]] as const;
const LENGTHS = [["short", "Short, up to 5 minutes"], ["long", "Long, over 5 minutes"]];

/** Every filter except type, folded away until wanted. Changing one applies it at once. */
export function FilterBar({ query, labels }: { query: Query; labels: Label[] }) {
  const form = useRef<HTMLFormElement>(null);
  const active = FACETS.filter(([k]) => query.filters[k]).length;
  return (
    <details className="card">
      <summary className="flex min-h-12 items-center justify-between px-4 font-semibold">
        <span>Filters{active > 0 && <span className="ml-2 rounded-full bg-saffron px-2 py-0.5 text-xs text-white">{active}</span>}</span>
        <span className="text-sm font-normal text-soft">God, time, festival…</span>
      </summary>
      <form ref={form} action="/library" className="grid gap-3 border-t border-line p-4 sm:grid-cols-2 md:grid-cols-5">
        {query.q && <input type="hidden" name="q" value={query.q} />}
        {query.filters.type && <input type="hidden" name="type" value={query.filters.type} />}
        {FACETS.map(([key, name]) => (
          <label key={key} className="grid gap-1 text-sm text-soft">
            {name}
            <select name={key} defaultValue={query.filters[key] ?? ""} onChange={() => form.current?.requestSubmit()}
              className={`field px-2 text-base text-ink ${query.filters[key] ? "border-saffron bg-[#fff3d6]" : ""}`}>
              <option value="">Any</option>
              {(key === "length" ? LENGTHS : labels.filter((l) => l.kind === key).map((l) => [l.slug, l.name])).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
            </select>
          </label>
        ))}
        <noscript><button className="button">Show</button></noscript>
      </form>
    </details>
  );
}
