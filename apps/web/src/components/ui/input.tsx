import {
  forwardRef,
  type InputHTMLAttributes,
} from "react";

export interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  fullWidth?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      error = false,
      fullWidth = true,
      className = "",
      disabled = false,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "h-11 rounded-lg border bg-[#0B1120] px-4 text-sm text-[#F8FAFC] outline-none transition placeholder:text-[#64748B] focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50";

    const normalStyles =
      "border-[#334155] focus:border-[#0D8BFF] focus:ring-[#0D8BFF]/20";

    const errorStyles =
      "border-red-500 focus:border-red-500 focus:ring-red-500/20";

    const widthStyles = fullWidth ? "w-full" : "";

    const inputStyles = [
      baseStyles,
      error ? errorStyles : normalStyles,
      widthStyles,
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <input
        ref={ref}
        disabled={disabled}
        aria-invalid={error || undefined}
        className={inputStyles}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

export default Input;
