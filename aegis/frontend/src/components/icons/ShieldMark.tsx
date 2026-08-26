interface ShieldMarkProps {
  className?: string;
}

/** The app's one deliberate signature visual: a single-path line-drawn
 * shield, echoing the "Aegis" name. Used small and sparingly (header
 * mark, empty-state watermark) — not decorated further. */
export function ShieldMark({ className = "h-6 w-6" }: ShieldMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 2.5L4 5.5v6c0 5.2 3.4 8.7 8 10 4.6-1.3 8-4.8 8-10v-6L12 2.5z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 12l2.5 2.5 4.5-5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
