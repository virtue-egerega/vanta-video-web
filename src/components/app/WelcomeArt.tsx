/** Decorative stacked frames with a play button, top-right of the welcome panel. */
export function WelcomeArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 140" aria-hidden="true" className={className}>
      <rect x="6" y="14" width="150" height="100" rx="10" fill="#22222C" transform="rotate(-6 80 64)" />
      <rect x="50" y="28" width="164" height="104" rx="10" fill="#1B2A3A" />
      <path d="M50 108 L95 84 L130 100 L170 78 L214 98 V122 a10 10 0 0 1 -10 10 H60 a10 10 0 0 1 -10 -10Z" fill="#0F1C28" />
      <circle cx="182" cy="56" r="12" fill="#F4C66B" />
      <circle cx="112" cy="78" r="18" fill="#C6F432" />
      <path d="M106 69 L122 78 L106 87Z" fill="#0C0C10" />
    </svg>
  );
}
