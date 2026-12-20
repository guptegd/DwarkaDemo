import Link from "next/link";
import { SearchBox } from "@/components/search-box";
import { Temple } from "@/components/temple";
import { TextRow } from "@/components/text-row";
import { backend } from "@/lib/backend";
import { queryPath, readQuery } from "@/lib/search";

export default async function Home({ searchParams }: PageProps<"/">) {
  const query = readQuery(await searchParams);
  const asked = Boolean(query.q || Object.keys(query.filters).length);
  const db = backend();
  const [user, found] = await Promise.all([db.user(), asked ? db.preview(query) : null]);
  const base = user ? "/library" : "/";
  const full = queryPath("/library", query);

  return (
    <main className="flex grow flex-col">
      <section className={`hero-green relative flex flex-col overflow-hidden ${found ? "" : "grow"}`}>
        {!user && <Link href="/login" className="absolute right-4 top-3 z-10 text-sm font-semibold text-maroon underline md:hidden">Log in</Link>}
        <div className="wrap relative z-10 grid grow content-center justify-items-center gap-6 py-12 text-center">
          <h1 className="text-4xl font-semibold text-maroon md:text-5xl">Dwarkadhum</h1>
          <div className="w-full max-w-xl text-left">
            <SearchBox action={base} q={query.q} placeholder="Search a god, festival or stotra" />
          </div>
        </div>
        <Temple className="block h-[170px] w-full shrink-0 md:h-[240px]" />
      </section>

      {found && (
        <section aria-labelledby="results" className="wrap grid gap-3 py-6 md:py-8">
          <h2 id="results" className="text-lg">{found.total === 0 ? "No texts match yet" : found.total === 1 ? "1 text matches" : `${found.total} texts match`}</h2>
          {found.total === 0 ? (
            <p>Try one word, such as a god or a festival.</p>
          ) : (
            <>
              <ul className="grid gap-2 md:grid-cols-2">{found.titles.map((t) => <TextRow key={t.slug} text={t} />)}</ul>
              <p className="flex flex-wrap items-center gap-x-5 gap-y-3">
                {user
                  ? <Link className="button" href={full}>See all in the library</Link>
                  : <Link className="button" href={`/signup?next=${encodeURIComponent(full)}`}>Sign up to read</Link>}
                {found.total > found.titles.length && <span className="text-soft">Showing {found.titles.length} of {found.total}.</span>}
              </p>
            </>
          )}
        </section>
      )}
    </main>
  );
}
