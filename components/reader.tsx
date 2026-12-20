"use client";
import { useEffect, useState, type CSSProperties } from "react";
import type { Passage, Step } from "@/lib/types";

type Script = "dev" | "latin" | "both";
const SCRIPTS: [Script, string][] = [["dev", "देवनागरी"], ["latin", "English"], ["both", "Both"]];
const SIZES = [0.85, 1, 1.2, 1.45, 1.75];
const tie = (s: string) => s.replace(/ ([।॥])/g, "\u00a0$1"); // keep the danda on its line
const devNum = (n: number) => String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[+d]);

function Verse({ p, script, n, meaning }: { p: Passage; script: Script; n?: number; meaning: boolean }) {
  if (!meaning || !p.meaning) return <Lines p={p} script={script} n={n} />;
  return (
    <div className="grid gap-2">
      <Lines p={p} script={script} n={n} />
      <p className="meaning">{p.meaning}</p>
    </div>
  );
}

function Lines({ p, script, n }: { p: Passage; script: Script; n?: number }) {
  const dev = script !== "latin" && (
    <p className="dev" lang="sa">
      {n ? <>{tie(p.dev.replace(/\s*॥\s*$/, ""))} <span className="num whitespace-nowrap">॥ {devNum(n)} ॥</span></> : tie(p.dev)}
    </p>
  );
  const latin = script !== "dev" && (
    <p className="latin" lang="sa-Latn">{p.latin}{n && script === "latin" ? <span className="num"> {n}</span> : null}</p>
  );
  return <div className={script === "both" ? "grid gap-x-10 gap-y-1 md:grid-cols-2 md:items-start" : ""}>{dev}{latin}</div>;
}

export function Reader({ verses, steps }: { verses: Passage[]; steps: Step[] }) {
  const [script, setScript] = useState<Script>("both");
  const [size, setSize] = useState(1);
  const [meaning, setMeaning] = useState(true);
  const hasMeanings = verses.some((v) => v.meaning);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("reader") ?? "{}");
      if (SCRIPTS.some(([k]) => k === s.script)) setScript(s.script);
      if (SIZES[s.size]) setSize(s.size);
      if (typeof s.meaning === "boolean") setMeaning(s.meaning);
    } catch {}
  }, []);
  const save = (next: Partial<{ script: Script; size: number; meaning: boolean }>) => {
    const all = { script, size, meaning, ...next };
    setScript(all.script); setSize(all.size); setMeaning(all.meaning);
    try { localStorage.setItem("reader", JSON.stringify(all)); } catch {}
  };

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-2 border-b border-line bg-white px-2 py-2 sm:mx-0 sm:px-3 sm:rounded-t-[10px] sm:border sm:border-b-0">
        <div role="group" aria-label="Script" className="flex rounded-lg border border-line p-0.5">
          {SCRIPTS.map(([k, name]) => (
            <button key={k} type="button" aria-pressed={script === k} onClick={() => save({ script: k })}
              className="min-h-10 rounded-md px-1.5 text-sm font-medium aria-pressed:bg-saffron aria-pressed:text-white sm:px-4">{name}</button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {hasMeanings && (
            <button type="button" aria-pressed={meaning} onClick={() => save({ meaning: !meaning })}
              className="min-h-10 rounded-lg border border-line px-2 text-sm font-medium aria-pressed:border-saffron aria-pressed:bg-saffron aria-pressed:text-white">Meaning</button>
          )}
          <div role="group" aria-label="Text size" className="flex items-center gap-1.5">
            <button type="button" className="min-h-10 min-w-8 rounded-lg border border-line text-sm font-medium disabled:opacity-40" aria-label="Smaller text"
              disabled={size === 0} onClick={() => save({ size: size - 1 })}>A−</button>
            <button type="button" className="min-h-10 min-w-8 rounded-lg border border-line text-lg font-medium disabled:opacity-40" aria-label="Larger text"
              disabled={size === SIZES.length - 1} onClick={() => save({ size: size + 1 })}>A+</button>
          </div>
        </div>
      </div>
      <div className="card rounded-t-none border-t-0 p-5 sm:p-8" style={{ "--size": SIZES[size] } as CSSProperties}>
        {verses.length > 0 && (
          <div className="grid gap-8">
            {verses.map((v, i) => <div key={i} className="reveal"><Verse p={v} script={script} meaning={meaning} n={verses.length > 1 ? i + 1 : undefined} /></div>)}
          </div>
        )}
        {steps.length > 0 && (
          <ol className="grid gap-7">
            {steps.map((s, i) => (
              <li key={i} className="reveal grid grid-cols-[2rem_1fr] gap-x-3">
                <span className="mt-0.5 grid size-8 place-items-center rounded-full bg-saffron text-sm font-semibold text-white" aria-hidden="true">{i + 1}</span>
                <div className="grid gap-2">
                  <h2 className="text-lg">{s.title}</h2>
                  <p className="max-w-prose">{s.body}</p>
                  {s.dev && s.latin && <Lines p={{ dev: s.dev, latin: s.latin }} script={script} />}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
