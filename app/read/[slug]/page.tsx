import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BackBar } from "@/components/bar";
import { Diya, Petals } from "@/components/diya";
import { Clock } from "@/components/icons";
import { Reader } from "@/components/reader";
import { backend } from "@/lib/backend";
import { KINDS, type FullText } from "@/lib/types";

const KIND_NAMES = { god: "God", festival: "Festival", problem: "Recited for", time: "Time of day" };

export async function generateMetadata({ params }: PageProps<"/read/[slug]">): Promise<Metadata> {
  const db = backend();
  const text = (await db.user()) ? await db.read((await params).slug) : null;
  return { title: text?.title ?? "Read" };
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-0.5 border-b border-line py-3 last:border-0">
      <dt className="text-sm text-soft">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** A section that is folded on phones and always open in the desktop side column. */
function Fold({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <>
      <details open={open} className="card lg:hidden">
        <summary className="flex min-h-12 items-center px-4 font-semibold">{title}</summary>
        <div className="border-t border-line px-4 pb-3 pt-1">{children}</div>
      </details>
      <section className="card hidden px-4 pb-3 lg:block">
        <h2 className="border-b border-line py-3 text-base">{title}</h2>
        <div className="pt-1">{children}</div>
      </section>
    </>
  );
}

export default async function Read({ params }: PageProps<"/read/[slug]">) {
  const { slug } = await params;
  const db = backend();
  if (!(await db.user())) redirect(`/signup?next=${encodeURIComponent(`/read/${slug}`)}`);
  const t = await db.read(slug);
  if (!t) notFound();

  return (
    <>
      <BackBar title="Library" href="/library" as="p" />
      <main className="wrap grid grow content-start gap-4 py-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-x-8">
        <header className="hero rise relative overflow-hidden rounded-xl p-5 text-maroon lg:col-start-1">
          <Petals />
          <Diya className="absolute right-3 top-3 size-16 sm:size-20" />
          <div className="relative">
          <h1 className="pr-16 font-verse text-3xl font-normal sm:pr-20" lang="sa">{t.title_dev}</h1>
          <p className="mt-1 pr-16 text-lg font-semibold sm:pr-20">{t.title}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium">
            <span className="capitalize">{t.type}</span>
            <span className="inline-flex items-center gap-1"><Clock />{t.minutes} min</span>
            {t.gods.length > 0 && <span>{t.gods.join(", ")}</span>}
            {t.status === "draft" && <span className="rounded-full bg-white/70 px-2 py-0.5 text-xs">Draft, not yet checked</span>}
          </p>
          <p className="mt-3 max-w-prose text-ink">{t.intro}</p>
          {t.labels.some((l) => l.note) && (
            <p className="mt-2 max-w-prose text-xs text-ink">
              {t.labels.some((l) => l.slug === "child-bearing")
                ? "Prayer can go alongside medical care. Please also see a doctor about health, pregnancy or low mood."
                : "Prayer can go alongside medical care. Please also see a doctor or counsellor about health or low mood."}
            </p>
          )}
          </div>
        </header>

        <div className="grid content-start gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Before t={t} />
          <Fold title="Details and sources"><Details t={t} /></Fold>
        </div>

        <div className="lg:col-start-1">
          <Reader verses={t.verses} steps={t.steps} />
        </div>
      </main>
    </>
  );
}

/** What to know before starting: how to recite, or for a pooja who does it and what is needed. */
function Before({ t }: { t: FullText }) {
  const pooja = t.steps.length > 0;
  return (
    <>
      {t.recite && <Fold title="How and when to recite"><p>{t.recite}</p></Fold>}
      {pooja && (
        <Fold title="Before you begin" open>
          <div className="grid gap-3">
            {t.who && <p>{t.who}</p>}
            {t.things.length > 0 && <div><h3 className="text-sm font-medium text-soft">What you need</h3><ul className="mt-1 list-disc pl-5">{t.things.map((x) => <li key={x}>{x}</li>)}</ul></div>}
            {t.caution && <p className="border-l-4 border-l-saffron pl-3"><strong>Safety:</strong> {t.caution}</p>}
          </div>
        </Fold>
      )}
    </>
  );
}

function Details({ t }: { t: FullText }) {
  return (
    <dl>
      {KINDS.map((k) => {
        const mine = t.labels.filter((l) => l.kind === k);
        return mine.length > 0 && (
          <Row key={k} label={KIND_NAMES[k]}>
            <span className="flex flex-wrap gap-x-4">{mine.map((l) => <Link key={l.slug} className="link py-0.5" href={`/library?${k}=${l.slug}`}>{l.name}</Link>)}</span>
          </Row>
        );
      })}
      <Row label="Origin">{t.origin}</Row>
      {t.variants && <Row label="Other readings">{t.variants}</Row>}
      <Row label="Compared with"><ul className="grid gap-1">{t.sources.map((s) => <li key={s.url}><a className="link" href={s.url} target="_blank" rel="noreferrer">{s.title}</a>: {s.compared}</li>)}</ul></Row>
      <Row label="Right to publish">{t.rights}</Row>
      <Row label="Checked by">{t.reviewer ?? "Not yet checked. A Sanskrit or Marathi reader still needs to check this text."}</Row>
    </dl>
  );
}
