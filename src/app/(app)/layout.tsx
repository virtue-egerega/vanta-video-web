import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { LogoMark } from "@/components/Logo";
import { AppNav } from "@/components/app/AppNav";
import { CreditsCard, CreditsCardSkeleton } from "@/components/app/CreditsCard";
import { PlusIcon } from "@/components/app/icons";
import { TopBar } from "@/components/app/TopBar";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line/60 px-4 py-5 lg:flex">
        <Link href="/dashboard" className="flex items-center gap-2 px-1 text-lg font-semibold">
          <LogoMark />
          vanta
        </Link>
        <Link
          href="/studio/video/new"
          className="mt-6 flex h-11 items-center justify-center gap-2 rounded-lg bg-lime text-sm font-semibold text-ink transition-colors hover:bg-lime-hover"
        >
          <PlusIcon />
          New story
        </Link>
        <div className="mt-6 flex-1">
          <AppNav layout="sidebar" />
        </div>
        <Suspense fallback={<CreditsCardSkeleton />}>
          <CreditsCard />
        </Suspense>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="space-y-4 px-5 pt-5 sm:px-8">
          <div className="flex items-center justify-between lg:hidden">
            <Link href="/dashboard" className="flex items-center gap-2 text-lg font-semibold">
              <LogoMark />
              vanta
            </Link>
            <Link
              href="/studio/video/new"
              className="flex h-9 items-center gap-1.5 rounded-lg bg-lime px-3 text-sm font-semibold text-ink"
            >
              <PlusIcon />
              New story
            </Link>
          </div>
          <div className="lg:hidden">
            <AppNav layout="bar" />
          </div>
          <TopBar />
        </header>
        <main className="flex-1 px-5 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
