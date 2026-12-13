type LogoProps = {
  className?: string;
};

/** Vanta mark, inlined so it never costs a request and scales cleanly. */
export function LogoMark({ className = "size-7" }: LogoProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" fill="#C6F432" />
      <path
        d="M9 10 L16 23 L23 10"
        fill="none"
        stroke="#0C0C10"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
