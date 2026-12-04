"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

interface SidebarNavItemProps {
  label: string;
  href: string;
  icon: LucideIcon;
  collapsed?: boolean;
}

export default function SidebarNavItem({
  label,
  href,
  icon: Icon,
  collapsed = false,
}: SidebarNavItemProps) {
  const pathname = usePathname();

  const isActive =
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      aria-current={isActive ? "page" : undefined}
      className={`
        group flex h-11 items-center gap-3 rounded-lg px-3
        text-sm font-medium transition-colors duration-200
        ${
          isActive
            ? "bg-[#15365B] text-[#60A5FA]"
            : "text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F8FAFC]"
        }
        ${collapsed ? "justify-center px-0" : ""}
      `}
    >
      <Icon
        size={20}
        strokeWidth={1.8}
        className="shrink-0"
      />

      {!collapsed && (
        <span className="truncate">{label}</span>
      )}
    </Link>
  );
}
