import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { searchWords } from "./search.ts";
import { transliterate } from "./transliterate.ts";
import { KINDS, TYPES, type FullText, type Kind, type Label } from "./types.ts";

type Row = [slug: string, name: string, dev: string, aliases: string, note?: string];
export type LoadedLabel = Label & { aliases: string };
export type LoadedText = FullText & { search_text: string };

const dir = join(process.cwd(), "content");
const json = (path: string) => JSON.parse(readFileSync(path, "utf8"));

export function loadLabels(): LoadedLabel[] {
  const all = json(join(dir, "labels.json"));
  const make = (kind: Kind, grp: string | null) => ([slug, name, name_dev, aliases, note]: Row) =>
    ({ kind, slug, name, name_dev, grp, note: note ?? null, aliases });
  return [
    ...Object.entries(all.god as Record<string, Row[]>).flatMap(([g, rows]) => rows.map(make("god", g))),
    ...(["festival", "problem", "time"] as const).flatMap((k) => (all[k] as Row[]).map(make(k, null))),
  ];
}

/** Reads every text, fills in English letters where none were written by hand, and lists problems. */
export function loadTexts(labels = loadLabels()): { texts: LoadedText[]; problems: string[] } {
  const problems: string[] = [];
  const texts = readdirSync(join(dir, "texts")).filter((f) => f.endsWith(".json")).sort().map((file): LoadedText => {
    const t = json(join(dir, "texts", file));
    const bad = (m: string) => problems.push(`${file}: ${m}`);
    const slug = file.replace(/\.json$/, "");
    if (!/^[a-z0-9-]+$/.test(slug)) bad("the file name may use only small letters, numbers and dashes");
    for (const k of ["title", "title_dev", "intro", "origin", "rights"]) if (!t[k]) bad(`${k} is missing`);
    if (!TYPES.includes(t.type)) bad(`unknown type "${t.type}"`);
    if (!["sa", "hi", "mr"].includes(t.language)) bad(`unknown language "${t.language}"`);
    if (!(Number.isInteger(t.minutes) && t.minutes > 0)) bad("minutes must be a whole number");

    const mine: LoadedLabel[] = [];
    for (const k of KINDS) for (const s of t.labels?.[k] ?? []) {
      const l = labels.find((x) => x.kind === k && x.slug === s);
      if (l) mine.push(l); else bad(`unknown ${k} label "${s}"`);
    }
    if (!mine.some((l) => l.kind === "god")) bad("needs at least one god");
    if (!mine.some((l) => l.kind === "time")) bad("needs at least one time of day");

    const latin = (p: { dev?: string; latin?: string }) => (p.dev ? p.latin ?? transliterate(p.dev, t.language) : undefined);
    const verses = (t.verses ?? []).map((v: { dev: string; latin?: string; meaning?: string }) =>
      ({ dev: v.dev, latin: latin(v)!, meaning: v.meaning ?? null }));
    const steps = (t.steps ?? []).map((s: { title: string; body: string; dev?: string; latin?: string }) => ({ ...s, latin: latin(s) }));
    if (["shloka", "stotra"].includes(t.type) ? !verses.length : !steps.length) bad("has no verses or steps");
    if (["shloka", "stotra"].includes(t.type)) {
      if (!t.recite) bad('"recite" must say how and when it is recited');
      verses.forEach((v: { meaning: string | null }, i: number) => { if (!v.meaning) bad(`verse ${i + 1} has no meaning`); });
    }
    if (["ritual", "pooja"].includes(t.type) && !t.who) bad('"who" must say whether a priest is needed');

    const sources = t.sources ?? [];
    const published = t.review?.status === "approved";
    if (!published && t.review?.status !== "draft") bad('review status must be "draft" or "approved"');
    if (published && !t.review.reviewer) bad("an approved text needs the reviewer's name");
    if (new Set(sources.map((s: { url: string }) => s.url)).size < 2) bad("needs two different sources");

    const first = verses[0] ?? steps.find((s: { latin?: string }) => s.latin);
    const length = t.minutes <= 5 ? "short" : "long";
    return {
      slug, type: t.type, title: t.title, title_dev: t.title_dev, language: t.language, minutes: t.minutes, length,
      intro: t.intro, origin: t.origin, rights: t.rights, who: t.who, caution: t.caution, variants: t.variants, recite: t.recite ?? null,
      things: t.things ?? [], status: published ? "published" : "draft", reviewer: t.review?.reviewer ?? null,
      labels: mine.map(({ aliases: _, ...l }) => l), gods: mine.filter((l) => l.kind === "god").map((l) => l.name),
      verses, steps, sources,
      search_text: searchWords([t.title, t.type, length, first?.latin, ...mine.flatMap((l) => [l.name, l.aliases])].join(" ")).join(" "),
    };
  });
  return { texts, problems };
}
