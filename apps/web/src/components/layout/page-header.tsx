import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export default function PageHeader({
  title,
  description,
  action,
  className = "",
}: PageHeaderProps) {
  return (
    <div
      className={`flex flex-col justify-between gap-4 sm:flex-row sm:items-center ${className}`}
    >
      <div>
        <h1 className="text-2xl font-bold text-[#F8FAFC]">
          {title}
        </h1>

        {description && (
          <p className="mt-2 text-sm text-[#94A3B8]">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="flex shrink-0 items-center gap-2">
          {action}
        </div>
      )}
    </div>
  );
}
