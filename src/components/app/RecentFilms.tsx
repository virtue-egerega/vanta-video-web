import Link from "next/link";
import { getRecentFilms, type Film } from "@/lib/app/data";
import { formatDuration, formatRelativeTime } from "@/lib/format";
import { FilmThumbnail } from "./FilmThumbnail";

const gridClass = "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4";

export async function RecentFilms() {
  const films = await getRecentFilms(4);
  const now = new Date();

  if (films.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-line px-6 py-10 text-center text-sm text-muted">
        No films yet. Describe a story above to make your first one.
      </p>
    );
  }

  return (
    <ul className={gridClass}>
      {films.map((film) => (
        <li key={film.id}>
          <FilmCard film={film} now={now} />
        </li>
      ))}
    </ul>
  );
}

function FilmCard({ film, now }: { film: Film; now: Date }) {
  return (
    <Link
      href={`/studio/video/${film.id}`}
      className="group block overflow-hidden rounded-xl border border-line bg-panel transition-colors hover:border-zinc-500"
    >
      <div className="relative aspect-video">
        <FilmThumbnail palette={film.palette} className="size-full" />
        <span className="absolute right-2 bottom-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-white">
          {formatDuration(film.durationSeconds)}
        </span>
      </div>
      <div className="p-3">
        <h3 className="truncate text-sm font-semibold group-hover:text-lime">{film.title}</h3>
        <p className="mt-1 text-xs">
          <FilmStatus film={film} now={now} />
        </p>
      </div>
    </Link>
  );
}

function FilmStatus({ film, now }: { film: Film; now: Date }) {
  switch (film.status.kind) {
    case "rendered":
      return (
        <span className="text-zinc-400">
          Rendered · {formatRelativeTime(film.updatedAt, now)}
        </span>
      );
    case "draft":
      return (
        <span className="text-lime">
          Draft · {film.status.scenes} {film.status.scenes === 1 ? "scene" : "scenes"}
        </span>
      );
    case "rendering":
      return <span className="text-lime">Rendering… {film.status.progress}%</span>;
  }
}

export function RecentFilmsSkeleton() {
  return (
    <div className={gridClass} aria-hidden="true">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-line bg-panel">
          <div className="aspect-video animate-pulse bg-line/50" />
          <div className="space-y-2 p-3">
            <div className="h-3 w-2/3 animate-pulse rounded bg-line" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-line" />
          </div>
        </div>
      ))}
    </div>
  );
}
