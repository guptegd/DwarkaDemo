// Runs the real migration in a small local Postgres and tries to read it as each kind of visitor.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { loadLabels, loadTexts } from "../lib/content.ts";

const db = new PGlite();
const TABLES = ["labels", "texts", "text_labels", "verses", "steps", "sources"];
const as = async (role: string, sql: string, args: unknown[] = []) => {
  await db.exec(`set role ${role}`);
  try { return (await db.query<Record<string, any>>(sql, args)).rows; } finally { await db.exec("reset role"); }
};

before(async () => {
  // Stand-ins for what Supabase provides, including its open default grants.
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
    grant usage on schema public, auth to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`);
  for (const m of ["0001_init", "0002_meanings"]) await db.exec(readFileSync(`supabase/migrations/${m}.sql`, "utf8"));
  const labels = loadLabels();
  await as("service_role", "select import_labels($1)", [JSON.stringify(labels)]);
  const put = (t: object) => as("service_role", "select import_text($1)", [JSON.stringify(t)]);
  const { texts } = loadTexts(labels);
  for (const t of texts) await put(t); // all drafts
  const base = texts.find((t) => t.slug === "mahalakshmi-ashtakam")!;
  for (let i = 0; i < 7; i++) await put({ ...base, slug: `test-${i}`, title: `Test ${i}`, status: "published", reviewer: "Tester" });
  await put({ ...texts.find((t) => t.slug === "daily-home-pooja")!, slug: "test-pooja", status: "published", reviewer: "Tester" });
});

test("signed-out visitors cannot read any table or the full list", async () => {
  for (const t of TABLES) await assert.rejects(as("anon", `select * from ${t}`), /permission denied/);
  await assert.rejects(as("anon", "select * from find_texts()"), /permission denied/);
  await assert.rejects(as("anon", "select delete_my_account()"), /permission denied/);
});

test("signed-out search gives 5 titles at most, a total, and no text", async () => {
  const [{ r }] = await as("anon", "select preview_search(array['laxmi']) r");
  assert.equal(r.total, 8);
  assert.equal(r.titles.length, 5);
  assert.deepEqual(Object.keys(r.titles[0]).sort(), ["slug", "title", "title_dev", "type"]);
});

test("signed-in users see published texts and never drafts", async () => {
  assert.equal((await as("authenticated", "select * from texts")).length, 8);
  assert.equal((await as("authenticated", "select * from verses")).length, 77);
  assert.equal((await as("authenticated", "select * from find_texts()")).length, 8);
});

test("meanings and recite notes are imported and readable when signed in", async () => {
  const rows = await as("authenticated", "select v.meaning, t.recite from verses v join texts t on t.id = v.text_id where t.slug = 'test-0' order by v.pos");
  assert.equal(rows.length, 11);
  assert.ok(rows.every((r) => r.meaning && r.recite));
});

test("no visitor can write or import", async () => {
  for (const role of ["anon", "authenticated"]) {
    for (const t of TABLES) await assert.rejects(as(role, `delete from ${t}`), /permission denied/);
    await assert.rejects(as(role, "select import_text('{}')"), /permission denied/);
    await assert.rejects(as(role, "select import_labels('[]')"), /permission denied/);
  }
});

test("filters work alone and together", async () => {
  const n = async (f: object, w: string[] = []) =>
    (await as("authenticated", "select * from find_texts($1, $2)", [w, JSON.stringify(f)])).length;
  assert.equal(await n({ type: "pooja" }), 1);
  assert.equal(await n({ length: "long" }), 1);
  assert.equal(await n({ god: "laxmi" }), 8);
  assert.equal(await n({ festival: "diwali" }), 7);
  assert.equal(await n({ problem: "mental-stress" }), 1);
  assert.equal(await n({ time: "after-sunset" }), 7);
  assert.equal(await n({ god: "laxmi", type: "stotra", festival: "diwali", length: "short" }, ["stotr"]), 7);
  assert.equal(await n({ god: "shiva", festival: "diwali" }), 0);
});

test("labels appear only when they have a published text", async () => {
  const gods = (await as("anon", "select * from browse_labels() where kind = 'god'")).map((l) => l.slug).sort();
  assert.deepEqual(gods, ["ganesh", "laxmi", "shiva", "vishnu"]);
});

test("a text cannot be published without a reviewer or two sources", async () => {
  const t = loadTexts().texts[0];
  const put = (x: object) => as("service_role", "select import_text($1)", [JSON.stringify({ ...t, slug: "bad", status: "published", ...x })]);
  await assert.rejects(put({ reviewer: null }), /check constraint/);
  await assert.rejects(put({ reviewer: "A", sources: t.sources.slice(0, 1) }), /two sources/);
});

test("deleting an account removes only that person", async () => {
  const me = "00000000-0000-0000-0000-000000000001", other = "00000000-0000-0000-0000-000000000002";
  await db.query("insert into auth.users values ($1), ($2)", [me, other]);
  await db.query("select set_config('app.uid', $1, false)", [me]);
  await as("authenticated", "select delete_my_account()");
  assert.deepEqual((await db.query("select id from auth.users")).rows, [{ id: other }]);
});
