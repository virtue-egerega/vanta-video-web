import type { RenderStatus } from "@/lib/studio/types";

export function renderSummary({ jobs, etaSeconds }: RenderStatus) {
  const total = jobs.length;
  const done = jobs.filter((j) => j.status === "rendered").length;
  // Each scene counts by its own progress, so the bar moves while a scene renders.
  const percent = total ? Math.round(jobs.reduce((sum, j) => sum + (j.status === "rendered" ? 100 : j.progress), 0) / total) : 0;
  const current = Math.min(done + 1, total);
  const minutesLeft = etaSeconds === null ? null : Math.max(1, Math.round(etaSeconds / 60));
  return { total, done, percent, current, minutesLeft, finished: total > 0 && done === total };
}

export function RenderProgress({ status }: { status: RenderStatus }) {
  const { total, percent, current, minutesLeft, finished } = renderSummary(status);

  return (
    <section
      aria-label="Render progress"
      className="flex flex-col gap-4 rounded-2xl border border-line bg-panel px-5 py-4 md:flex-row md:items-center"
    >
      <div className="flex-1">
        <div className="flex items-baseline justify-between gap-4 text-xs">
          <p className="font-semibold">
            {finished ? "Your film is rendered" : <>Rendering your film · scene {current} of {total}</>}
          </p>
          {!finished && minutesLeft !== null && <p className="text-zinc-400">about {minutesLeft} min left</p>}
        </div>
        <div
          role="progressbar"
          aria-label="Film render progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"
        >
          <div className="h-full rounded-full bg-lime transition-[width]" style={{ width: `${percent}%` }} />
        </div>
      </div>
      <p className="text-xs leading-relaxed text-zinc-400 md:max-w-xs">
        {finished
          ? "Approve each scene, then export your film."
          : "Storyboards are ready for every scene. Approve or redo a shot while the rest renders."}
      </p>
    </section>
  );
}
