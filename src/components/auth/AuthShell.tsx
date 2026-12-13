import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/Logo";

type AuthShellProps = {
  title: string;
  subtitle?: ReactNode;
  /** Shown top-right, e.g. "Have an account?" + "Sign in". */
  topLink: { prompt?: string; label: string; href: string };
  /** Renders the "Step x of y" label and progress bar. */
  step?: { current: number; total: number };
  children: ReactNode;
};

export function AuthShell({ title, subtitle, topLink, step, children }: AuthShellProps) {
  return (
    <div className="flex min-h-full flex-col px-6 py-5 sm:px-8">
      <header className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          <LogoMark />
          vanta
        </Link>
        <p className="text-sm text-zinc-400">
          {topLink.prompt && <>{topLink.prompt} </>}
          <Link href={topLink.href} className="font-medium text-lime hover:underline">
            {topLink.label}
          </Link>
        </p>
      </header>

      <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
        {step && <StepProgress {...step} />}
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </main>
    </div>
  );
}

function StepProgress({ current, total }: { current: number; total: number }) {
  return (
    <div className="mb-6">
      <div
        role="progressbar"
        aria-label="Sign-up progress"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        className="mb-4 flex gap-1"
      >
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full ${i < current ? "bg-lime" : "bg-line"}`}
          />
        ))}
      </div>
      <p className="text-xs text-zinc-400">
        Step {current} of {total}
      </p>
    </div>
  );
}
