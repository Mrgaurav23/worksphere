import type { HTMLAttributes } from "react";

interface ProgressBarProps
  extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  indicatorColor?: string;
}

const sizeClasses = {
  sm: "h-1",
  md: "h-2",
  lg: "h-3",
};

export default function ProgressBar({
  value,
  max = 100,
  showLabel = false,
  size = "md",
  indicatorColor = "bg-[#0D8BFF]",
  className = "",
  ...props
}: ProgressBarProps) {
  const percentage =
    max > 0
      ? Math.min(100, Math.max(0, (value / max) * 100))
      : 0;

  return (
    <div className={className} {...props}>
      <div className="flex items-center gap-3">
        <div
          className={`w-full overflow-hidden rounded-full bg-[#334155] ${sizeClasses[size]}`}
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${indicatorColor}`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        {showLabel && (
          <span className="min-w-[40px] text-right text-xs font-medium text-[#94A3B8]">
            {Math.round(percentage)}%
          </span>
        )}
      </div>
    </div>
  );
}