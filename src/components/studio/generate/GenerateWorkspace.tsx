"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FilmThumbnail } from "@/components/app/FilmThumbnail";
import { CheckIcon, PlayIcon } from "@/components/app/icons";
import { approveSceneAction, redoShotAction } from "@/app/studio/video/[videoId]/actions";
import { formatDuration } from "@/lib/format";
import { scenePalette, sceneHeading } from "@/lib/studio/script";
import type { RenderJob, Scene, Script } from "@/lib/studio/types";

const POLL_MS = 5_000;

type Row = { scene: Scene; job: RenderJob | undefined; number: number };

export function GenerateWorkspace({
  videoId,
  script,
  jobs,
}: {
  videoId: string;
  script: Script;
  jobs: RenderJob[];
}) {
  const rows: Row[] = script.scenes.map((scene, i) => ({
    scene,
    job: jobs.find((j) => j.sceneId === scene.id),
    number: i + 1,
  }));
  const [selectedId, setSelectedId] = useState(rows[0]?.scene.id);
  const selected = rows.find((r) => r.scene.id === selectedId) ?? rows[0];
  const stillRendering = jobs.some((j) => j.status !== "rendered");

  useRenderPolling(stillRendering);

  if (!selected) return <p className="text-sm text-muted">This film has no scenes.</p>;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <ScenePlayer videoId={videoId} row={selected} script={script} />

      <section aria-labelledby="scenes-heading">
        <h2 id="scenes-heading" className="mb-3 text-base font-bold">
          Scenes
        </h2>
        <ul className="space-y-2">
          {rows.map((row) => (
            <li key={row.scene.id}>
              <button
                type="button"
                onClick={() => setSelectedId(row.scene.id)}
                aria-pressed={row.scene.id === selected.scene.id}
                className={`flex w-full items-center gap-3 rounded-xl border bg-panel p-2 text-left transition-colors ${
                  row.scene.id === selected.scene.id ? "border-lime" : "border-line hover:border-zinc-500"
                }`}
              >
                <FilmThumbnail palette={scenePalette(row.scene)} className="aspect-video w-24 shrink-0 rounded-md" />
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold">
                    {row.number}. {titleCase(row.scene.location) || "Untitled location"}
                  </span>
                  <JobStatus job={row.job} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ScenePlayer({ videoId, row, script }: { videoId: string; row: Row; script: Script }) {
  const [pending, startTransition] = useTransition();
  const { scene, job } = row;
  const firstLine = scene.lines[0];
  const speaker = firstLine && script.characters.find((c) => c.id === firstLine.characterId)?.name;
  const rendered = job?.status === "rendered";

  return (
    <section aria-label={`Scene ${row.number} preview`} className="min-w-0">
      <div className="relative aspect-video overflow-hidden rounded-xl border border-line bg-black">
        {job?.videoUrl ? (
          <video key={job.videoUrl} src={job.videoUrl} controls className="size-full" />
        ) : (
          <>
            <FilmThumbnail palette={scenePalette(scene)} className="size-full" />
            {rendered ? (
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-black/60 text-white">
                  <PlayIcon />
                </span>
                <span className="sr-only">Rendered. Playback appears here once clips are available.</span>
              </span>
            ) : (
              <span className="absolute top-3 left-3 rounded-md bg-black/60 px-2 py-1 text-[11px] font-medium text-white">
                Storyboard
              </span>
            )}
            {firstLine?.text && (
              <p className="absolute inset-x-4 bottom-4 rounded bg-black/70 px-3 py-1.5 text-xs text-white sm:text-sm">
                {speaker ? `${speaker}: ` : ""}
                {firstLine.text}
              </p>
            )}
          </>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs font-bold tracking-wide">{sceneHeading(scene)}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pending || !job || job.status === "queued"}
            onClick={() => startTransition(() => redoShotAction(videoId, scene.id))}
            className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500 disabled:opacity-50"
          >
            Redo shot
          </button>
          {/* TODO: talking to Vanta about a rendered scene needs the AI backend. */}
          <button
            type="button"
            disabled
            title="Not available yet"
            className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-zinc-200 disabled:opacity-50"
          >
            Discuss with Vanta
          </button>
          {job?.approved ? (
            <span className="flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-lime">
              <CheckIcon className="size-3.5" /> Approved
            </span>
          ) : (
            <button
              type="button"
              disabled={pending || !rendered}
              onClick={() => startTransition(() => approveSceneAction(videoId, scene.id))}
              className="rounded-lg bg-lime px-3 py-2 text-xs font-semibold text-ink hover:bg-lime-hover disabled:opacity-50"
            >
              Approve scene
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function JobStatus({ job }: { job: RenderJob | undefined }) {
  if (!job || job.status === "queued") {
    return <span className="block text-[11px] text-zinc-500">Storyboard ready · queued</span>;
  }
  if (job.status === "rendering") {
    return <span className="block text-[11px] text-orange-400">Rendering… {job.progress}%</span>;
  }
  const length = job.renderedSeconds !== undefined ? ` · ${formatDuration(job.renderedSeconds)}` : "";
  return (
    <span className="block text-[11px] text-lime">
      {job.approved ? "Approved" : "Rendered"}
      {length}
    </span>
  );
}

/** Re-fetches the page every few seconds while scenes are still rendering. */
function useRenderPolling(active: boolean) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => router.refresh(), POLL_MS);
    return () => clearInterval(timer);
  }, [active, router]);
}

function titleCase(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replace(/(^|\s)\S/g, (c) => c.toUpperCase());
}
