"use client";

import { Bell } from "lucide-react";

interface NotificationButtonProps {
  count?: number;
  onClick?: () => void;
}

export default function NotificationButton({
  count = 0,
  onClick,
}: NotificationButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        count > 0
          ? `Notifications, ${count} unread`
          : "Notifications"
      }
      className="relative flex h-10 w-10 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#1E293B] hover:text-[#F8FAFC]"
    >
      <Bell size={20} strokeWidth={1.8} />

      {count > 0 && (
        <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-semibold text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}