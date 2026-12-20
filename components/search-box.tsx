import type { Filters } from "@/lib/types";
import { Search } from "./icons";

export function SearchBox({ action, q, filters = {}, placeholder = "Try laxmi or diwali" }: { action: string; q: string; filters?: Filters; placeholder?: string }) {
  return (
    <form action={action} role="search" className="flex max-w-xl gap-2">
      <label className="sr-only" htmlFor="q">Search shlokas, stotras, rituals and poojas</label>
      <div className="relative grow">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-soft"><Search /></span>
        <input id="q" name="q" type="search" defaultValue={q} className="field pl-10" placeholder={placeholder} autoComplete="off" />
      </div>
      {Object.entries(filters).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      <button className="button">Search</button>
    </form>
  );
}
