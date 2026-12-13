"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CharactersIcon,
  FilmIcon,
  HomeIcon,
  MusicIcon,
  SettingsIcon,
  TemplatesIcon,
} from "./icons";

export const appNavItems = [
  { href: "/dashboard", label: "Home", Icon: HomeIcon },
  { href: "/films", label: "My films", Icon: FilmIcon },
  { href: "/templates", label: "Templates", Icon: TemplatesIcon },
  { href: "/characters", label: "Characters", Icon: CharactersIcon },
  { href: "/voices", label: "Voices & music", Icon: MusicIcon },
  { href: "/settings", label: "Settings", Icon: SettingsIcon },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Vertical list in the sidebar, horizontal scroller on small screens. */
export function AppNav({ layout }: { layout: "sidebar" | "bar" }) {
  const pathname = usePathname();
  const vertical = layout === "sidebar";

  return (
    <nav aria-label="App">
      <ul className={vertical ? "space-y-1" : "flex gap-1 overflow-x-auto pb-1"}>
        {appNavItems.map(({ href, label, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors ${
                  active
                    ? "bg-panel font-semibold text-white"
                    : "text-zinc-400 hover:bg-panel/60 hover:text-white"
                }`}
              >
                <Icon />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
