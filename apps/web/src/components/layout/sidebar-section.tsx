import type { ReactNode } from "react";

interface SidebarSectionProps {
  title: string;
  children: ReactNode;
  collapsed?: boolean;
}

export default function SidebarSection({
  title,
  children,
  collapsed = false,
}: SidebarSectionProps) {
  return (
    <div className="flex flex-col gap-1">
      {!collapsed && (
        <h3 className="px-3 pb-2 pt-4 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          {title}
        </h3>
      )}

      <nav
        aria-label={title}
        className="flex flex-col gap-1"
      >
        {children}
      </nav>
    </div>
  );
}