import Link from "next/link";
import { Page } from "@/components/bar";

export default function NotFound() {
  return <Page title="This page is not here"><p>The text may have moved or is still being checked.</p><Link className="button" href="/library">Go to the library</Link></Page>;
}
