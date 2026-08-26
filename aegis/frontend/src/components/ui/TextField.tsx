import { InputHTMLAttributes, forwardRef } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, error, id, className = "", ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-mono uppercase tracking-widest2 text-slate"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`h-11 rounded-lg border border-line bg-ink-900 px-3.5 text-[15px] text-bone placeholder:text-slate-dim outline-none transition-colors focus:border-brass ${
            error ? "border-rust" : ""
          } ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-rust-bright">{error}</p>}
      </div>
    );
  }
);
TextField.displayName = "TextField";
