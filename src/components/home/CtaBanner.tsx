import Link from "next/link";

// TODO: replace with real plan values before launch.
const FREE_CREDITS = "[FREE CREDITS]";
const PRO_PRICE = "[YOUR PRICE]";

export function CtaBanner() {
  return (
    <section id="pricing" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16">
      <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-lime px-8 py-10 text-ink sm:flex-row sm:items-center sm:px-12">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Your first film is on us.</h2>
          <p className="mt-2 text-sm text-ink/80">
            Free plan includes {FREE_CREDITS} render credits. Pro from {PRO_PRICE}/month.
          </p>
        </div>
        <Link
          href="/sign-up"
          className="rounded-full bg-ink px-6 py-3 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-zinc-800"
        >
          Create free account
        </Link>
      </div>
    </section>
  );
}
