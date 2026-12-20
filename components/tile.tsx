import type { TextType } from "@/lib/types";

const TONES: Record<TextType, [string, string]> = {
  shloka: ["#fff1b8", "#f7c948"],
  stotra: ["#ffd9a8", "#f7a14a"],
  ritual: ["#ffd0c2", "#f28b6b"],
  pooja: ["#ffe6c7", "#e8a15a"],
};

/** A small square with the first Devanagari letter of the title, in place of a photo. */
export function Tile({ text, type }: { text: string; type: TextType }) {
  const first = [...new Intl.Segmenter("hi", { granularity: "grapheme" }).segment(text)][0]?.segment ?? "ॐ";
  const [a, b] = TONES[type] ?? TONES.shloka;
  return (
    <span aria-hidden="true" lang="sa" className="grid size-12 shrink-0 place-items-center rounded-lg font-verse text-2xl text-maroon"
      style={{ background: `linear-gradient(145deg, ${a}, ${b})` }}>{first}</span>
  );
}
