import Link from "next/link";
import type { ReactNode } from "react";
import type { PreviewTitle } from "@/lib/types";
import { Chevron } from "./icons";
import { Tile } from "./tile";

/** One text in a list. The whole card opens it. */
export function TextRow({ text, meta }: { text: PreviewTitle; meta?: ReactNode }) {
  return (
    <li>
      <Link href={`/read/${text.slug}`} className="card flex items-center gap-3 p-3 hover:border-saffron">
        <Tile text={text.title_dev} type={text.type} />
        <span className="grid min-w-0 grow">
          <span className="truncate font-semibold">{text.title}</span>
          <span lang="sa" className="truncate font-verse text-soft">{text.title_dev}</span>
          <span className="truncate text-sm text-soft">{meta ?? <span className="capitalize">{text.type}</span>}</span>
        </span>
        <span className="shrink-0 text-soft"><Chevron /></span>
      </Link>
    </li>
  );
}
