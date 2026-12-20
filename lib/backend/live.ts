import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { searchWords } from "../search.ts";
import type { FullText, Label, ListItem, Preview, Query } from "../types.ts";
import type { Backend } from "./index.ts";

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export async function supabase() {
  const jar = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(list) {
        // Pages cannot set cookies. proxy.ts refreshes the sign-in for them.
        try { for (const { name, value, options } of list) jar.set(name, value, options); } catch {}
      },
    },
  });
}

function ok<T>({ data, error }: { data: T; error: { message: string } | null }) {
  if (error) throw new Error(error.message);
  return data;
}
const args = ({ q, filters }: Query) => ({ words: searchWords(q), filters });
const unsearchable = (q: Query) => Boolean(q.q) && !searchWords(q.q).length;

function explain(code: string | undefined) {
  switch (code) {
    case "invalid_credentials": return "That email and password do not match. Check them, or reset your password.";
    case "email_not_confirmed": return "Open the link in the email we sent you first, then log in.";
    case "weak_password": return "Choose a longer password that is harder to guess.";
    case "same_password": return "Choose a password you have not used here before.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit": return "Too many tries. Wait a few minutes, then try again.";
    default: return "That did not work. Check your details and try again.";
  }
}

export const live: Backend = {
  async user() {
    const { data } = await (await supabase()).auth.getUser();
    return data.user ? { name: String(data.user.user_metadata.name ?? ""), email: data.user.email ?? "" } : null;
  },
  async preview(q) {
    if (unsearchable(q)) return { total: 0, titles: [] };
    return ok(await (await supabase()).rpc("preview_search", args(q))) as Preview;
  },
  async list(q) {
    if (unsearchable(q)) return [];
    return ok(await (await supabase()).rpc("find_texts", args(q))) as ListItem[];
  },
  async read(slug) {
    const row = ok(await (await supabase()).from("texts")
      .select("slug,type,title,title_dev,language,length,minutes,intro,origin,rights,who,caution,variants,recite,things,status,reviewer,verses(pos,dev,latin,meaning),steps(pos,title,body,dev,latin),sources(pos,title,url,compared),text_labels(labels(kind,slug,name,name_dev,note,sort))")
      .eq("slug", slug).order("pos", { referencedTable: "verses" }).order("pos", { referencedTable: "steps" })
      .order("pos", { referencedTable: "sources" }).maybeSingle());
    if (!row) return null;
    const { text_labels, ...text } = row as unknown as Omit<FullText, "labels" | "gods"> & { text_labels: { labels: Label & { sort: number } }[] };
    const labels = text_labels.map((x) => x.labels).sort((a, b) => a.sort - b.sort);
    return { ...text, labels, gods: labels.filter((l) => l.kind === "god").map((l) => l.name) };
  },
  async labels() { return ok(await (await supabase()).rpc("browse_labels")) as Label[]; },
  async signUp(name, email, password, next) {
    const { error } = await (await supabase()).auth.signUp({
      email, password,
      options: { data: { name }, emailRedirectTo: `${siteUrl()}/auth/confirm?next=${encodeURIComponent(next)}` },
    });
    return error ? { error: explain(error.code) } : {};
  },
  async logIn(email, password) {
    const { error } = await (await supabase()).auth.signInWithPassword({ email, password });
    return error ? { error: explain(error.code) } : {};
  },
  async logOut() { await (await supabase()).auth.signOut(); },
  async sendReset(email) {
    const { error } = await (await supabase()).auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/auth/confirm?next=/reset/new` });
    return error ? { error: explain(error.code) } : {};
  },
  async setPassword(password) {
    const { error } = await (await supabase()).auth.updateUser({ password });
    return error ? { error: explain(error.code) } : {};
  },
  async deleteAccount() {
    const db = await supabase();
    const { error } = await db.rpc("delete_my_account");
    if (error) return { error: "Your account was not deleted. Try again in a few minutes." };
    await db.auth.signOut({ scope: "local" });
    return {};
  },
};
