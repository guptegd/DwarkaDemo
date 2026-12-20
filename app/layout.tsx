import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/tiro-devanagari-sanskrit/400.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { logOut } from "./actions";
import { TabBar } from "@/components/tab-bar";
import { TempleMark } from "@/components/temple";
import { backend, isDemo } from "@/lib/backend";

export const metadata: Metadata = {
  title: { default: "Dwarkadhum: shlokas, stotras, rituals and poojas", template: "%s | Dwarkadhum" },
  description: "Find Hindu shlokas, stotras, rituals and poojas by god, festival, life problem, length or time of day. Read them in Devanagari or English letters.",
};
export const viewport: Viewport = { themeColor: "#f7941d" };

// Every page depends on who is signed in, so none is saved and shared between visitors.
export const dynamic = "force-dynamic";

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await backend().user();
  return (
    <html lang="en">
      <body>
        {isDemo && <p className="bg-ink px-4 py-1.5 text-center text-xs text-white sm:text-sm">Demo site: texts are unchecked drafts. Don&apos;t use a real password.</p>}
        <header className="hidden bg-slate text-white md:block">
          <div className="wrap flex items-center justify-between py-3">
            <Link href="/" className="flex items-center gap-2 text-xl font-semibold"><TempleMark className="size-8" />Dwarkadhum</Link>
            <nav aria-label="Main" className="flex items-center gap-6">
              {user ? (
                <>
                  <Link href="/library" className="py-1 hover:underline">Library</Link>
                  <Link href="/account" className="py-1 hover:underline">Account</Link>
                  <form action={logOut}><button className="py-1 hover:underline">Log out</button></form>
                </>
              ) : (
                <>
                  <Link href="/login" className="py-1 hover:underline">Log in</Link>
                  <Link href="/signup" className="py-1 hover:underline">Sign up</Link>
                </>
              )}
            </nav>
          </div>
        </header>
        {children}
        <footer className="wrap mt-16 hidden border-t border-line py-6 text-soft md:block">
          <Link href="/privacy" className="link">Privacy</Link>
        </footer>
        <TabBar />
      </body>
    </html>
  );
}
