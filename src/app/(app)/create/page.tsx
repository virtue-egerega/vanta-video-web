import type { Metadata } from "next";
import { Suspense } from "react";
import { initialStorySetup } from "@/lib/story/options";
import { StorySetupForm } from "./StorySetupForm";

export const metadata: Metadata = { title: "Set up your story" };

export default function CreateStoryPage({ searchParams }: PageProps<"/create">) {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-3xl font-bold tracking-tight">Set up your story</h1>
      <p className="mt-2 text-sm text-muted">
        Tell Vanta what happens and how it should feel. You&apos;ll refine scenes next.
      </p>
      <div className="mt-8">
        <Suspense fallback={<div className="h-[640px] animate-pulse rounded-2xl bg-panel/50" />}>
          <StorySetupWithParams searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

/** `?prompt=` comes from the dashboard and home page; `?template=` from the template buttons. */
async function StorySetupWithParams({ searchParams }: Pick<PageProps<"/create">, "searchParams">) {
  const { prompt, template } = await searchParams;
  return <StorySetupForm initial={initialStorySetup({ prompt, template })} />;
}
