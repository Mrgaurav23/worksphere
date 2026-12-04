import type { ReactNode } from "react";
import type { InputProps } from "./input";

interface FormFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export default function FormField({
  label,
  htmlFor,
  error,
  helperText,
  required = false,
  children,
  className = "",
}: FormFieldProps) {
  return (
    <div className={`w-full space-y-2 ${className}`}>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-[#F8FAFC]"
      >
        {label}

        {required && (
          <span className="ml-1 text-red-400" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {children}

      {error ? (
        <p
          id={`${htmlFor}-error`}
          role="alert"
          className="text-xs text-red-400"
        >
          {error}
        </p>
      ) : helperText ? (
        <p
          id={`${htmlFor}-helper`}
          className="text-xs text-[#94A3B8]"
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
