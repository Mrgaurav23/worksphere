import type { ReactNode } from "react";

import {
  Card,
  CardContent,
} from "@/components/layout/card";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: {
    value: string;
    label: string;
    direction: "up" | "down" | "neutral";
  };
  description?: string;
  className?: string;
}

export default function StatCard({
  title,
  value,
  icon,
  trend,
  description,
  className = "",
}: StatCardProps) {
  const trendColors = {
    up: "text-[#22C55E]",
    down: "text-[#EF4444]",
    neutral: "text-[#94A3B8]",
  };

  const trendSymbols = {
    up: "↑",
    down: "↓",
    neutral: "→",
  };

  return (
    <Card className={className}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-[#94A3B8]">
            {title}
          </p>

          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0D8BFF]/10 text-[#0D8BFF]">
            {icon}
          </div>
        </div>

        <div className="mt-4">
          <h3 className="text-2xl font-bold text-[#F8FAFC]">
            {value}
          </h3>

          {trend && (
            <div className="mt-2 flex flex-wrap items-center gap-1">
              <span
                className={`text-xs font-semibold ${trendColors[trend.direction]}`}
              >
                {trendSymbols[trend.direction]} {trend.value}
              </span>

              <span className="text-xs text-[#94A3B8]">
                {trend.label}
              </span>
            </div>
          )}

          {description && (
            <p className="mt-2 text-xs text-[#94A3B8]">
              {description}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}