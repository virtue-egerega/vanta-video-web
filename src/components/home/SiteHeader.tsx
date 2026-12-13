import Link from "next/link";
import { LogoMark } from "@/components/Logo";

const navLinks = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#styles", label: "Styles" },
  { href: "#pricing", label: "Pricing" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line/60 bg-ink/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <LogoMark />
          <span className="text-lg">Vanta</span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8 text-sm text-zinc-300">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition-colors hover:text-white">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-4 text-sm">
          <Link href="/sign-in" className="text-zinc-300 transition-colors hover:text-white">
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="rounded-full bg-lime px-4 py-2 font-semibold text-ink transition-colors hover:bg-lime-hover"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
