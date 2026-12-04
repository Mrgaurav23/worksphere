"use client";

import { Menu } from "lucide-react";

import SearchInput from "./search-input";
import NotificationButton from "./notification-button";
import ThemeToggle from "./theme-toggle";

interface TopbarProps {
  title?: string;
  onMenuClick?: () => void;
  onSearch?: (value: string) => void;
}

export default function Topbar({
  title = "Dashboard",
  onMenuClick,
  onSearch,
}: TopbarProps) {
  return (
    <header className="flex h-16 w-full items-center justify-between gap-4 border-b border-[#334155] bg-[#0B1120] px-4 sm:px-6">
      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#1E293B] hover:text-white lg:hidden"
        >
          <Menu size={21} />
        </button>

        <h1 className="truncate text-lg font-semibold text-[#F8FAFC] sm:text-xl">
          {title}
        </h1>
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden sm:block">
          <SearchInput
            placeholder="Search anything..."
            onSearch={onSearch}
          />
        </div>

        <ThemeToggle />

        <NotificationButton count={0} />
      </div>
    </header>
  );
}
