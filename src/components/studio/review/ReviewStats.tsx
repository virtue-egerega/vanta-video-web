import { formatDuration } from "@/lib/format";
import { estimateCredits } from "@/lib/story/options";
import { dialogueLineCount, runtimeSeconds } from "@/lib/studio/script";
import type { Review, Script } from "@/lib/studio/types";

/** Runtime more than 5% off the target length is flagged. */
const TOLERANCE = 0.05;

export function ReviewStats({ script, review }: { script: Script; review: Review | null }) {
  const runtime = runtimeSeconds(script);
  const target = script.brief.lengthSeconds;
  const offTarget = Math.abs(runtime - target) > target * TOLERANCE;
  const openNotes = review?.notes.filter((n) => !n.resolution).length ?? 0;
  const lines = dialogueLineCount(script);
  const credits = estimateCredits(runtime);

  const stats = [
    {
      label: "Est. runtime",
      value: formatDuration(runtime),
      detail: `Target ${formatDuration(target)}`,
      warn: offTarget,
    },
    { label: "Scenes", value: String(script.scenes.length), detail: `${lines} ${lines === 1 ? "line" : "lines"} of dialogue` },
    { label: "Open notes", value: String(openNotes), detail: "from Vanta" },
    { label: "Render cost", value: credits === null ? "—" : String(credits), detail: "credits" },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-xl border border-line bg-panel px-4 py-3">
          <dt className="text-xs text-zinc-400">{stat.label}</dt>
          <dd>
            <span className={`block text-xl font-bold ${stat.warn ? "text-orange-400" : ""}`}>{stat.value}</span>
            <span className="text-[11px] text-zinc-500">{stat.detail}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
