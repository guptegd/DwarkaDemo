import "server-only";
import { cookies } from "next/headers";
import { loadLabels, loadTexts, type LoadedText } from "../content.ts";
import { matches, searchWords } from "../search.ts";
import { KINDS, type Query, type User } from "../types.ts";
import type { Backend } from "./index.ts";

// Demo mode: reads the content files directly, drafts included, and remembers a
// made-up sign-in in a cookie. Passwords are never kept or checked.
const COOKIE = "demo_user";
const options = { httpOnly: true, sameSite: "lax", path: "/" } as const;

function find({ q, filters }: Query): LoadedText[] {
  const words = searchWords(q);
  if (q && !words.length) return [];
  return loadTexts().texts
    .filter((t) => (!filters.type || t.type === filters.type) && (!filters.length || t.length === filters.length)
      && KINDS.every((k) => !filters[k] || t.labels.some((l) => l.kind === k && l.slug === filters[k]))
      && matches(t.search_text, words))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export const demo: Backend = {
  async user() {
    const saved = (await cookies()).get(COOKIE)?.value;
    try { return saved ? JSON.parse(saved) as User : null; } catch { return null; }
  },
  async preview(q) {
    const found = find(q);
    return { total: found.length, titles: found.slice(0, 5).map(({ slug, type, title, title_dev }) => ({ slug, type, title, title_dev })) };
  },
  async list(q) { return (await demo.user()) ? find(q) : []; },
  async read(slug) { return (await demo.user()) ? loadTexts().texts.find((t) => t.slug === slug) ?? null : null; },
  async labels() {
    const used = new Set(loadTexts().texts.flatMap((t) => t.labels.map((l) => `${l.kind}/${l.slug}`)));
    return loadLabels().filter((l) => used.has(`${l.kind}/${l.slug}`)).map(({ aliases: _, ...l }) => l);
  },
  async signUp(name, email) {
    (await cookies()).set("demo_pending", JSON.stringify({ name, email }), options);
    return {};
  },
  async logIn(email) {
    (await cookies()).set(COOKIE, JSON.stringify({ name: email.split("@")[0], email }), options);
    return {};
  },
  async logOut() { (await cookies()).delete(COOKIE); },
  async sendReset() { return {}; },
  async setPassword() { return {}; },
  async deleteAccount() { (await cookies()).delete(COOKIE); return {}; },
};

export async function confirmDemo() {
  const jar = await cookies();
  const pending = jar.get("demo_pending")?.value;
  if (!pending) return false;
  jar.set(COOKIE, pending, options);
  jar.delete("demo_pending");
  return true;
}
