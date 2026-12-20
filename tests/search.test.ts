import assert from "node:assert/strict";
import { test } from "node:test";
import { loadTexts } from "../lib/content.ts";
import { matches, readQuery, safeNext, searchWords } from "../lib/search.ts";
import { transliterate } from "../lib/transliterate.ts";

test("spelling pairs meet", () => {
  const pairs = [["Laxmi", "Lakshmi"], ["Shiv", "Shiva"], ["stotra", "stotram"], ["pooja", "puja"], ["Bramha", "Brahma"],
    ["Krishna", "Krushna"], ["Ram", "Rama"], ["Ganesh", "Ganesha"], ["Saraswati", "Sarasvati"], ["shloka", "shlok"],
    ["Hanuman", "हनुमान"], ["Lakshmi", "लक्ष्मी"], ["Deepavali", "Dipavali"], ["yagya", "yajna"]];
  for (const [a, b] of pairs) assert.deepEqual(searchWords(a), searchWords(b), `${a} / ${b}`);
});

test("different names stay apart", () => {
  for (const [a, b] of [["Ram", "Brahma"], ["Kali", "Kalyanam"], ["Sita", "Shiva"], ["Radha", "Rama"], ["Shani", "Shiva"]])
    assert.notDeepEqual(searchWords(a), searchWords(b), `${a} / ${b}`);
});

test("content files are sound and laxmi spellings find the same texts", () => {
  const { texts, problems } = loadTexts();
  assert.deepEqual(problems, []);
  const find = (q: string) => texts.filter((t) => matches(t.search_text, searchWords(q))).map((t) => t.slug);
  for (const slug of ["mahalakshmi-ashtakam", "karagre-vasate-lakshmi", "kanakadhara-stotram", "shri-suktam"]) assert.ok(find("laxmi").includes(slug), slug);
  assert.deepEqual(find("lakshmi"), find("laxmi"));
  assert.ok(find("laxmi stotram").includes("mahalakshmi-ashtakam"));
  assert.ok(find("laxmi stotram").every((s) => texts.find((t) => t.slug === s)!.type === "stotra"));
  // "Ram" must not find texts that only mention Brahma, and the reverse.
  assert.ok(find("ram").includes("ram-raksha-stotra"));
  assert.ok(!find("ram").includes("lingashtakam"));
  assert.ok(!find("brahma").includes("ram-raksha-stotra"));
  assert.deepEqual(find("xyzzy"), []);
});

test("english letters", () => {
  assert.equal(transliterate("ॐ नमः शिवाय"), "Om namah shivaya");
  assert.equal(transliterate("राम", "sa"), "Rama");
  assert.equal(transliterate("राम", "mr"), "Ram");
  assert.equal(transliterate("ज्ञानेश्वर", "mr"), "Dnyaneshvar");
  assert.equal(transliterate("महालक्ष्मि नमोऽस्तु ते ॥"), "Mahalakshmi namo'stu te");
});

test("addresses cannot send people to another site", () => {
  for (const bad of ["//evil.com", "https://evil.com", "/\\evil.com", "javascript:1", undefined]) assert.equal(safeNext(bad), "/library");
  assert.equal(safeNext("/read/x?a=1"), "/read/x?a=1");
  assert.deepEqual(readQuery({ type: "bogus", god: "a;b", length: "short", q: " x " }), { q: "x", filters: { length: "short" } });
});
