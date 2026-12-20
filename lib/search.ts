import { transliterate } from "./transliterate.ts";
import { KINDS, TYPES, type Filters, type Query } from "./types.ts";

const SKIP = new Set(["the", "a", "an", "of", "for", "to", "in", "and", "on", "by", "shri", "shree", "sri"]);

// One spelling for many: Laxmi and Lakshmi, Shiv and Shiva, stotra and stotram,
// pooja and puja, Brahma and Bramha, Krishna and Krushna all meet here.
function fold(w: string) {
  let s = w
    .replace(/ksh|kṣ/g, "x")
    .replace(/(dny|gny|jny|gy|jn)/g, "gn")
    .replace(/(?<=.)h/g, "")
    .replace(/w/g, "v")
    .replace(/z/g, "j")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/(?<=[kgmd])ru(?=[sdtp])/g, "ri")
    .replace(/m(?=[kgcjtd])/g, "n")
    .replace(/(.)\1+/g, "$1");
  if (s.length >= 6) s = s.replace(/am$/, "");
  if (s.length >= 4) s = s.replace(/a$/, "");
  return s;
}

export function searchWords(text: string): string[] {
  const latin = /[\u0900-\u097f]/.test(text) ? transliterate(text) : text;
  const words = latin
    .toLowerCase()
    .replace(/['’]/g, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !SKIP.has(w))
    .map(fold)
    .filter(Boolean);
  return [...new Set(words)];
}

export function matches(searchText: string, words: string[]) {
  const have = searchText.split(" ");
  return words.slice(0, 8).every((w) => have.some((h) => h.startsWith(w)));
}

type Params = Record<string, string | string[] | undefined>;

/** Reads the search and filters from a page address, ignoring anything unexpected. */
export function readQuery(params: Params): Query {
  const one = (k: string) => {
    const v = params[k];
    return (Array.isArray(v) ? v[0] : v)?.trim().slice(0, 100) ?? "";
  };
  const filters: Filters = {};
  for (const k of KINDS) if (/^[a-z-]+$/.test(one(k))) filters[k] = one(k);
  if ((TYPES as readonly string[]).includes(one("type"))) filters.type = one("type");
  if (["short", "long"].includes(one("length"))) filters.length = one("length");
  return { q: one("q"), filters };
}

export function queryPath(base: string, { q, filters }: Query) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  for (const [k, v] of Object.entries(filters)) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `${base}?${s}` : base;
}

/** Only ever send people on to a page of this site. */
export function safeNext(next: unknown) {
  return typeof next === "string" && /^\/(?![/\\])[^\s\\]*$/.test(next) ? next : "/library";
}
