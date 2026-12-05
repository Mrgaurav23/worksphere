import {
  forwardRef,
  type SelectHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";

interface SelectProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  fullWidth?: boolean;
  error?: boolean;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className = "",
      fullWidth = true,
      error = false,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        className={`relative ${fullWidth ? "w-full" : "w-auto"}`}
      >
        <select
          ref={ref}
          className={`
            h-10 appearance-none rounded-lg border bg-[#0B1120]
            px-3 pr-10 text-sm text-[#F8FAFC] outline-none
            transition-colors
            ${fullWidth ? "w-full" : "w-auto"}
            ${
              error
                ? "border-[#EF4444] focus:border-[#EF4444]"
                : "border-[#334155] focus:border-[#0D8BFF]"
            }
            disabled:cursor-not-allowed disabled:opacity-50
            ${className}
          `}
          {...props}
        >
          {children}
        </select>

        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
        />
      </div>
    );
  }
);

Select.displayName = "Select";

export default Select;
