/** Hand-drawn style prompt mark: a ">" with an underline and a lime dot. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden className={className}>
      <path
        d="M7 9 L22 20 L7 31"
        stroke="currentColor"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 31 H34"
        stroke="currentColor"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <circle cx="31" cy="12" r="4" fill="#bff23f" />
    </svg>
  );
}
