import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExportButton } from "@/components/studio/generate/ExportButton";
import { GenerateWorkspace } from "@/components/studio/generate/GenerateWorkspace";
import { RenderProgress, renderSummary } from "@/components/studio/generate/RenderProgress";
import { StudioHeader, StudioHeaderSkeleton } from "@/components/studio/StudioHeader";
import { getVideo, getRenderStatus } from "@/lib/studio/data";

export const metadata: Metadata = { title: "Generate" };

/** A created film: its script is locked and it is rendering (or rendered). */
export default function FilmPage({ params }: PageProps<"/studio/video/[videoId]">) {
  return (
    <Suspense fallback={<StudioHeaderSkeleton />}>
      <FilmPageContent params={params} />
    </Suspense>
  );
}

async function FilmPageContent({ params }: Pick<PageProps<"/studio/video/[videoId]">, "params">) {
  const { videoId } = await params;
  const [film, status] = await Promise.all([getVideo(videoId), getRenderStatus(videoId)]);
  if (!film || !status) notFound();

  const { finished } = renderSummary(status);

  return (
    <>
      <StudioHeader
        title={film.script.brief.title}
        subtitle={`Script locked · v${film.version}`}
        step="generate"
        action={<ExportButton videoId={videoId} ready={finished} />}
      />
      <div className="space-y-6 px-5 py-6 sm:px-8">
        <RenderProgress status={status} />
        <GenerateWorkspace videoId={videoId} script={film.script} jobs={status.jobs} />
      </div>
    </>
  );
}
