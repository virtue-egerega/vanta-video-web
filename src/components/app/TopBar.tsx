import { Suspense } from "react";
import { getCurrentUser } from "@/lib/app/data";
import { initials } from "@/lib/format";
import { BellIcon, SearchIcon } from "./icons";

export function TopBar() {
  return (
    <div className="flex items-center gap-3">
      <form action="/films" role="search" className="relative max-w-sm flex-1">
        <label htmlFor="app-search" className="sr-only">
          Search films, templates, characters
        </label>
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
        <input
          id="app-search"
          name="q"
          type="search"
          placeholder="Search films, templates, characters"
          className="h-10 w-full rounded-lg border border-line bg-panel pr-3 pl-9 text-sm text-white placeholder:text-zinc-500 focus:border-lime focus:outline-none"
        />
      </form>

      <div className="ml-auto flex items-center gap-3">
        <button
          type="button"
          aria-label="Notifications"
          className="flex size-9 items-center justify-center rounded-lg border border-line bg-panel text-zinc-300 transition-colors hover:text-white"
        >
          <BellIcon />
        </button>
        <Suspense fallback={<span className="size-9 animate-pulse rounded-full bg-panel" />}>
          <UserAvatar />
        </Suspense>
      </div>
    </div>
  );
}

async function UserAvatar() {
  const { name } = await getCurrentUser();
  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      className="flex size-9 items-center justify-center rounded-full bg-[#E5533D] text-xs font-bold text-white"
    >
      {initials(name)}
    </span>
  );
}
