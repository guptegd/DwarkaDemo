export const TYPES = ["shloka", "stotra", "ritual", "pooja"] as const;
export const KINDS = ["god", "festival", "problem", "time"] as const;
export type TextType = (typeof TYPES)[number];
export type Kind = (typeof KINDS)[number];

export type Label = { kind: Kind; slug: string; name: string; name_dev: string; grp?: string | null; note?: string | null };
export type Filters = Partial<Record<Kind | "type" | "length", string>>;
export type Query = { q: string; filters: Filters };

export type PreviewTitle = { slug: string; type: TextType; title: string; title_dev: string };
export type Preview = { total: number; titles: PreviewTitle[] };
export type ListItem = PreviewTitle & { length: "short" | "long"; minutes: number; gods: string[] };

export type Passage = { dev: string; latin: string; meaning?: string | null };
export type Step = { title: string; body: string; dev?: string | null; latin?: string | null };
export type Source = { title: string; url: string; compared: string };
export type FullText = ListItem & {
  language: "sa" | "hi" | "mr";
  intro: string;
  origin: string;
  rights: string;
  who?: string | null;
  caution?: string | null;
  variants?: string | null;
  recite?: string | null;
  things: string[];
  status: "draft" | "published";
  reviewer?: string | null;
  labels: Label[];
  verses: Passage[];
  steps: Step[];
  sources: Source[];
};
export type User = { name: string; email: string };
