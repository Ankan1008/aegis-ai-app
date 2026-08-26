import { ButtonHTMLAttributes, forwardRef } from "react";

type Tone = "default" | "brass" | "danger";
type Size = "sm" | "md";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string; // required — icon-only buttons must still be labeled for screen readers
  active?: boolean;
  tone?: Tone;
  size?: Size;
}

const toneClasses: Record<Tone, string> = {
  default: "text-slate hover:bg-ink-700 hover:text-bone",
  brass: "text-brass hover:bg-brass/10",
  danger: "text-rust-bright hover:bg-rust/15",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-7 w-7",
  md: "h-9 w-9",
};

// tone/size are deliberately props, not raw className overrides: two
// Tailwind classes targeting the same CSS property (e.g. a base text-slate
// plus an override text-brass) don't reliably resolve by string order —
// it depends on Tailwind's generated stylesheet order, not the order they
// appear in the class attribute. Picking a complete class string via a
// Record lookup sidesteps that entirely. `className` stays available only
// for genuinely non-conflicting additions.
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, active, tone = "default", size = "sm", className = "", children, ...props }, ref) => (
    <button
      ref={ref}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center rounded-md transition-colors disabled:opacity-40 ${
        sizeClasses[size]
      } ${active ? "text-brass" : toneClasses[tone]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
);
IconButton.displayName = "IconButton";
