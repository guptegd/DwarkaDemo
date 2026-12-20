// npm run check   reads every content file and reports problems
// npm run import  does the same, then loads the files into Supabase
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { loadLabels, loadTexts } from "../lib/content.ts";

const labels = loadLabels();
const { texts, problems } = loadTexts(labels);
const published = texts.filter((t) => t.status === "published").length;
console.log(`${texts.length} texts: ${published} approved, ${texts.length - published} draft (hidden on the live site).`);
if (problems.length) {
  console.error("Fix these first:\n" + problems.map((p) => "  " + p).join("\n"));
  process.exit(1);
}
if (process.argv.includes("--check")) process.exit(0);

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.error("Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY to .env.local first.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const stop = (what: string, message: string): never => { console.error(`${what}: ${message}`); process.exit(1); };

const l = await db.rpc("import_labels", { list: labels.map(({ aliases: _, ...x }) => x) });
if (l.error) stop("Labels", l.error.message);
for (const t of texts) {
  const r = await db.rpc("import_text", { t: { ...t, labels: t.labels.map(({ kind, slug }) => ({ kind, slug })) } });
  if (r.error) stop(t.slug, r.error.message);
  console.log(`Loaded ${t.slug} (${t.status})`);
}
