import type { ReactNode } from "react";

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  className: "size-5",
};

const steps: { title: string; body: string; icon: ReactNode }[] = [
  {
    title: "Write or paste a story",
    body: "Start from a one-line idea or a full script. Vanta breaks it into scenes and shots.",
    icon: (
      <svg {...iconProps}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    ),
  },
  {
    title: "Direct every shot",
    body: "Pick a visual style, cast characters, set camera moves, voices and music.",
    icon: (
      <svg {...iconProps}>
        <rect x="2" y="6" width="14" height="12" rx="2" />
        <path d="m22 8-6 4 6 4V8Z" />
      </svg>
    ),
  },
  {
    title: "Render and share",
    body: "Export for YouTube, Reels, TikTok or the big screen in one click.",
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="10" />
        <path d="m10 8 6 4-6 4V8Z" />
      </svg>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
        From idea to film in three moves
      </h2>
      <p className="mt-2 text-muted">
        You stay the director. Vanta does the heavy lifting.
      </p>

      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {steps.map((step) => (
          <li key={step.title} className="rounded-2xl border border-line bg-panel p-6">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-lime/10 text-lime">
              {step.icon}
            </span>
            <h3 className="mt-5 font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
