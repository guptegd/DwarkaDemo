import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BackBar } from "@/components/bar";
import { FilterBar } from "@/components/filters";
import { Close } from "@/components/icons";
import { SearchBox } from "@/components/search-box";
import { TextRow } from "@/components/text-row";
import { backend } from "@/lib/backend";
import { queryPath, readQuery } from "@/lib/search";

export const metadata: Metadata = { title: "Library" };

const TYPES = [["", "All"], ["shloka", "Shlokas"], ["stotra", "Stotras"], ["ritual", "Rituals"], ["pooja", "Poojas"]];
const LENGTHS: Record<string, string> = { short: "Up to 5 min", long: "Over 5 min" };

export default async function Library({ searchParams }: PageProps<"/library">) {
  const query = readQuery(await searchParams);
  const db = backend();
  if (!(await db.user())) redirect(`/signup?next=${encodeURIComponent(queryPath("/library", query))}`);
  const [texts, labels] = await Promise.all([db.list(query), db.labels()]);
  const narrowed = Boolean(query.q || Object.keys(query.filters).length);
  const problem = labels.find((l) => l.kind === "problem" && l.slug === query.filters.problem);
  const without = (key: string) => key === "q"
    ? queryPath("/library", { q: "", filters: query.filters })
    : queryPath("/library", { q: query.q, filters: { ...query.filters, [key]: "" } });

  // The filters that are on, each as a chip that turns it off.
  const on = (["god", "time", "festival", "problem", "length"] as const).flatMap((k) => {
    const v = query.filters[k];
    if (!v) return [];
    const name = k === "length" ? LENGTHS[v] : labels.find((l) => l.kind === k && l.slug === v)?.name;
    return name ? [{ k, name }] : [];
  });

  return (
    <>
      <BackBar title="Library" native="ग्रंथालय" />
      <main className="wrap grid grow content-start gap-4 py-5">
        <SearchBox key={query.q} action="/library" q={query.q} filters={query.filters} />

        <nav aria-label="Type" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
          {TYPES.map(([v, name]) => (
            <Link key={v} className="chip shrink-0" aria-current={(query.filters.type ?? "") === v ? "true" : undefined}
              href={queryPath("/library", { q: query.q, filters: { ...query.filters, type: v } })}>{name}</Link>
          ))}
        </nav>

        <FilterBar key={JSON.stringify(query)} query={query} labels={labels} />

        {(on.length > 0 || query.q) && (
          <ul aria-label="Filters that are on" className="flex flex-wrap gap-2">
            {query.q && <OnChip href={without("q")} name={`“${query.q}”`} />}
            {on.map(({ k, name }) => <OnChip key={k} href={without(k)} name={name} />)}
          </ul>
        )}

        {problem?.note && <p className="card border-l-4 border-l-haldi p-4 text-sm">{problem.note}</p>}

        <p className="flex flex-wrap items-baseline justify-between gap-x-5 text-sm text-soft" role="status">
          <span>{texts.length === 1 ? "1 text" : `${texts.length} texts`}</span>
          {narrowed && <Link href="/library" className="link">Clear all</Link>}
        </p>
        {texts.length ? (
          <ul className="grid gap-2 md:grid-cols-2">
            {texts.map((t) => (
              <TextRow key={t.slug} text={t} meta={<><span className="capitalize">{t.type}</span> · {t.minutes} min · {t.gods.join(", ")}</>} />
            ))}
          </ul>
        ) : <p className="text-lg">Nothing matches all of these. Remove a filter above.</p>}
      </main>
    </>
  );
}

function OnChip({ href, name }: { href: string; name: string }) {
  return (
    <li>
      <Link href={href} className="chip gap-1.5 border-saffron bg-[#fff3d6]" aria-label={`Remove ${name}`}>
        {name}<Close />
      </Link>
    </li>
  );
}
