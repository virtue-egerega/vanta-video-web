import type { ScenePalette } from "@/lib/app/data";

/** Placeholder scene (sky, sun, hills) shown until a film has a rendered poster frame. */
export function FilmThumbnail({ palette, className }: { palette: ScenePalette; className?: string }) {
  return (
    <svg viewBox="0 0 240 135" aria-hidden="true" preserveAspectRatio="xMidYMid slice" className={className}>
      <rect width="240" height="135" fill={palette.sky} />
      <circle cx="176" cy="42" r="16" fill={palette.sun} />
      <path d="M0 100 L50 70 L95 92 L150 62 L240 98 V135 H0Z" fill={palette.hills} />
      <path d="M0 116 L70 96 L130 112 L200 92 L240 108 V135 H0Z" fill={palette.hills} opacity="0.7" />
    </svg>
  );
}
