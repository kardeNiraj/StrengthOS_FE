import type { InputHTMLAttributes, ReactNode } from "react";

export interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  icon?: ReactNode;
  variant?: "text" | "search";
}

/** PulseLift form input supporting numeric/mono inputs and pill search fields. */
export function InputField({
  label,
  hint,
  icon,
  variant = "text",
  id,
  className = "",
  ...props
}: InputFieldProps) {
  const isSearch = variant === "search";
  const inputClasses = isSearch
    ? "w-full rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant pl-10 pr-4 py-2.5 font-body text-[16px] leading-[22px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 transition-[border-color,box-shadow] duration-[140ms] ease-[var(--ease-state-change)] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20"
    : "w-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-mono text-[16px] leading-[22px] tabular-nums text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 transition-[border-color,box-shadow] duration-[140ms] ease-[var(--ease-state-change)] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20";

  return (
    <label className="flex flex-col gap-1.5 w-full">
      <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
        {label}
      </span>
      <div className="relative flex items-center">
        {icon && (
          <span
            className="absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none flex items-center"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <input
          id={id}
          aria-describedby={hint && id ? `${id}-hint` : undefined}
          className={`${inputClasses} ${className}`.trim()}
          {...props}
        />
      </div>
      {hint && (
        <span
          id={id ? `${id}-hint` : undefined}
          className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          {hint}
        </span>
      )}
    </label>
  );
}
