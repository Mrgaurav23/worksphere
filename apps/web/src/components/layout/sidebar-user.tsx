"use client";

import { UserRound } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";

interface SidebarUserProps {
  collapsed?: boolean;
}

export default function SidebarUser({
  collapsed = false,
}: SidebarUserProps) {
  const user = useAppSelector((state) => state.auth.user);

  const initials = user?.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="flex items-center gap-3 rounded-lg border border-[#334155] bg-[#151D2B] p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0D8BFF]/15 text-sm font-semibold text-[#60A5FA]">
        {initials || <UserRound size={18} />}
      </div>

      {!collapsed && (
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-[#F8FAFC]">
            {user?.name ?? "Loading user..."}
          </p>

          <p className="truncate text-xs text-[#94A3B8]">
            {user?.email ?? " "}
          </p>
        </div>
      )}
    </div>
  );
}
