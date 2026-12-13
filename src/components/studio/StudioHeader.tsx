import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftIcon, CheckIcon } from "@/components/app/icons";

export type StudioStep = "script" | "review" | "generate";

const steps: { id: StudioStep; label: string }[] = [
  { id: "script", label: "Write script" },
  { id: "review", label: "Review with Vanta" },
  { id: "generate", label: "Generate" },
];

/**
 * Works on both sides of film creation: on /studio/video/new the steps switch
 * in place (onSelectStep), and on a created film they're just a progress trail.
 */
export function StudioHeader({
  title,
  subtitle,
  step,
  reachable = [],
  onSelectStep,
  action,
}: {
  title: string;
  subtitle: string;
  step: StudioStep;
  /** Steps the user may switch to. */
  reachable?: StudioStep[];
  onSelectStep?: (step: StudioStep) => void;
  action?: ReactNode;
}) {
  const current = steps.findIndex((s) => s.id === step);

  return (
    <header className="flex flex-wrap items-center gap-4 border-b border-line/60 px-5 py-4 sm:px-8">
      <Link
        href="/dashboard"
        aria-label="Back to dashboard"
        className="flex size-9 items-center justify-center rounded-lg border border-line bg-panel text-zinc-300 transition-colors hover:text-white"
      >
        <ArrowLeftIcon />
      </Link>
      <div className="min-w-0">
        <p className="text-xs text-zinc-400">{subtitle}</p>
        <p className="truncate text-base font-bold">{title || "Untitled story"}</p>
      </div>

      <nav aria-label="Film steps" className="order-last w-full md:order-none md:mx-auto md:w-auto">
        <ol className="flex flex-wrap items-center gap-2 text-xs font-medium">
          {steps.map((s, i) => {
            const done = i < current;
            const active = i === current;
            const clickable = !active && Boolean(onSelectStep) && reachable.includes(s.id);
            const className = `flex items-center gap-1.5 rounded-full border px-3 py-1.5 ${
              active ? "border-lime text-white" : "border-line text-zinc-300"
            } ${clickable ? "hover:border-zinc-500" : ""} ${!active && !done && !clickable ? "opacity-50" : ""}`;
            const content = (
              <>
                {done ? (
                  <CheckIcon className="size-3.5 text-lime" />
                ) : (
                  <span className={active ? "text-lime" : "text-zinc-500"}>{i + 1}</span>
                )}
                {s.label}
              </>
            );
            return (
              <li key={s.id}>
                {clickable ? (
                  <button type="button" onClick={() => onSelectStep?.(s.id)} className={className}>
                    {content}
                  </button>
                ) : (
                  <span aria-current={active ? "step" : undefined} className={className}>
                    {content}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="ml-auto md:ml-0">{action}</div>
    </header>
  );
}

export function StudioHeaderSkeleton() {
  return <div className="h-[69px] animate-pulse border-b border-line/60 bg-panel/40" />;
}
