"use client";

import { useState, forwardRef } from "react";
import { Eye, EyeOff } from "lucide-react";
import Input, { type InputProps } from "./input";

type PasswordInputProps = Omit<InputProps, "type">;

const PasswordInput = forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(({ className = "", ...props }, ref) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative w-full">
      <Input
        {...props}
        ref={ref}
        type={showPassword ? "text" : "password"}
        className={`pr-12 ${className}`}
      />

      <button
        type="button"
        onClick={() => setShowPassword((prev) => !prev)}
        disabled={props.disabled}
        aria-label={showPassword ? "Hide password" : "Show password"}
        aria-pressed={showPassword}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] transition hover:text-[#F8FAFC] disabled:cursor-not-allowed"
      >
        {showPassword ? (
          <EyeOff size={18} />
        ) : (
          <Eye size={18} />
        )}
      </button>
    </div>
  );
});

PasswordInput.displayName = "PasswordInput";

export default PasswordInput;
