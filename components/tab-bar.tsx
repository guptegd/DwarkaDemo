"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Book, Home, User } from "./icons";

const TABS = [["/", "Home", Home], ["/library", "Library", Book], ["/account", "Account", User]] as const;

export function TabBar() {
  const path = usePathname();
  if (/^\/(login|signup|reset|auth)/.test(path)) return null;
  const on = (href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/library" && path.startsWith("/read")));
  return (
    <>
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-line bg-white md:hidden">
      {TABS.map(([href, name, Icon]) => (
        <Link key={href} href={href} aria-current={on(href) ? "page" : undefined}
          className={`flex flex-col items-center gap-0.5 py-2 text-xs ${on(href) ? "font-semibold text-saffron" : "text-soft"}`}>
          <Icon />{name}
        </Link>
      ))}
    </nav>
    <div aria-hidden="true" className="h-[4.5rem] md:hidden" />
    </>
  );
}
