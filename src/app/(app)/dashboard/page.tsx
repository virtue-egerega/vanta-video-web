import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Greeting } from "@/components/app/Greeting";
import { RecentFilms, RecentFilmsSkeleton } from "@/components/app/RecentFilms";
import { StoryPrompt } from "@/components/app/StoryPrompt";
import { WelcomeArt } from "@/components/app/WelcomeArt";
import { getCurrentUser } from "@/lib/app/data";
import { templates } from "@/lib/story/options";
import { firstName } from "@/lib/format";

export const metadata: Metadata = { title: "Home" };

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12">
      <section className="relative overflow-hidden rounded-2xl border border-line bg-panel p-6 sm:p-8">
        <WelcomeArt className="pointer-events-none absolute top-6 right-6 hidden w-48 md:block lg:w-56" />
        <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          <Suspense fallback="Welcome back.">
            <WelcomeName />
          </Suspense>
          <span className="block text-zinc-400">What story are we telling today?</span>
        </h1>
        <div className="mt-6 md:pr-56">
          <StoryPrompt />
        </div>
      </section>

      <section aria-labelledby="recent-films">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 id="recent-films" className="text-xl font-bold tracking-tight">
            Recent films
          </h2>
          <Link href="/films" className="text-xs font-semibold text-lime hover:underline">
            View all
          </Link>
        </div>
        <Suspense fallback={<RecentFilmsSkeleton />}>
          <RecentFilms />
        </Suspense>
      </section>

      <section aria-labelledby="templates">
        <h2 id="templates" className="mb-4 text-xl font-bold tracking-tight">
          Start from a template
        </h2>
        <ul className="flex flex-wrap gap-3">
          {templates.map((template) => (
            <li key={template.slug}>
              <Link
                href={`/studio/video/new?template=${template.slug}`}
                className="block min-w-44 rounded-xl border border-line bg-panel px-4 py-3 transition-colors hover:border-lime"
              >
                <span className="block text-sm font-semibold">{template.name}</span>
                <span className="mt-1 block text-xs text-zinc-400">
                  {template.length} · {template.preset.format}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

async function WelcomeName() {
  const user = await getCurrentUser();
  return <Greeting firstName={firstName(user.name)} />;
}
