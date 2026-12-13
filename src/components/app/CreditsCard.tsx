import Link from "next/link";
import { getCurrentUser } from "@/lib/app/data";

export async function CreditsCard() {
  const { plan, credits } = await getCurrentUser();
  const percent = Math.round((credits.remaining / credits.monthly) * 100);

  return (
    <div className="rounded-xl border border-line bg-panel p-4">
      <p className="text-xs text-zinc-400">Render credits</p>
      <p className="mt-1 text-lg font-bold">{credits.remaining} left</p>
      <div
        role="progressbar"
        aria-label="Render credits remaining"
        aria-valuemin={0}
        aria-valuemax={credits.monthly}
        aria-valuenow={credits.remaining}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"
      >
        <div className="h-full rounded-full bg-lime" style={{ width: `${percent}%` }} />
      </div>
      {plan === "free" && (
        <Link
          href="/settings/billing"
          className="mt-3 inline-block text-xs font-semibold text-lime hover:underline"
        >
          Upgrade to Pro
        </Link>
      )}
    </div>
  );
}

export function CreditsCardSkeleton() {
  return <div className="h-[118px] animate-pulse rounded-xl border border-line bg-panel" />;
}
