import {
  forwardRef,
  type ButtonHTMLAttributes,
} from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      isLoading = false,
      fullWidth = false,
      disabled = false,
      className = "",
      type = "button",
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D8BFF]/40 disabled:cursor-not-allowed disabled:opacity-50";

    const variants: Record<ButtonVariant, string> = {
      primary:
        "bg-[#0D8BFF] text-white hover:bg-[#0057D9]",
      secondary:
        "bg-[#1E293B] text-[#F8FAFC] hover:bg-[#334155]",
      outline:
        "border border-[#334155] bg-transparent text-[#F8FAFC] hover:bg-[#1E293B]",
      ghost:
        "bg-transparent text-[#94A3B8] hover:bg-[#1E293B] hover:text-white",
      danger:
        "bg-[#EF4444] text-white hover:bg-red-600",
    };

    const sizes: Record<ButtonSize, string> = {
      sm: "h-9 px-3 text-xs",
      md: "h-11 px-4 text-sm",
      lg: "h-12 px-6 text-base",
    };

    const widthStyles = fullWidth ? "w-full" : "";

    const buttonStyles = [
      baseStyles,
      variants[variant],
      sizes[size],
      widthStyles,
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={buttonStyles}
        {...props}
      >
        {isLoading && (
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden="true"
          />
        )}

        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
