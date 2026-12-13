import type { Metadata } from "next";
import { Suspense } from "react";
import { StudioHeaderSkeleton } from "@/components/studio/StudioHeader";
import { NewFilmStudio } from "@/components/studio/NewFilmStudio";
import { sampleScript } from "@/lib/studio/sample";
import { newScript } from "@/lib/studio/script";

export const metadata: Metadata = { title: "New film" };

/**
 * Write and review a film that doesn't exist yet: there's no id until the
 * script is locked and generation starts.
 *
 * - `?prompt=` (dashboard "Start story", home page) becomes the logline.
 * - `?template=` (dashboard templates) presets genre, format, length and style.
 * - `?sample` loads the mockup's script in development, to try the review step.
 */
export default function NewFilmPage({ searchParams }: PageProps<"/studio/video/new">) {
  return (
    <Suspense fallback={<StudioHeaderSkeleton />}>
      <NewFilm searchParams={searchParams} />
    </Suspense>
  );
}

async function NewFilm({ searchParams }: Pick<PageProps<"/studio/video/new">, "searchParams">) {
  const { prompt, template, sample } = await searchParams;
  const useSample = sample !== undefined && process.env.NODE_ENV !== "production";
  return <NewFilmStudio initialScript={useSample ? sampleScript() : newScript({ prompt, template })} />;
}
