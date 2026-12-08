"use client";

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Flag,
  Users,
  Building2,
  ChartNoAxesCombined,
  Bell,
  Settings,
  UserRound,
  ChevronLeft,
} from "lucide-react";

import SidebarLogo from "./sidebar-logo";
import SidebarSection from "./sidebar-section";
import SidebarNavItem from "./sidebar-nav-item";
import OrganizationSwitcher from "./organization-switcher";
import SidebarUser from "./sidebar-user";

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export default function Sidebar({
  collapsed = false,
  onToggle,
}: SidebarProps) {
  return (
    <aside
      className={`
        flex h-full flex-col border-r border-[#334155]
        bg-[#0B1120] px-3 py-4 transition-all duration-300
        ${collapsed ? "w-[76px]" : "w-[260px]"}
      `}
    >
      {/* Logo */}
      <div className="mb-6 flex items-center justify-between">
        <SidebarLogo collapsed={collapsed} />

        {!collapsed && onToggle && (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Collapse sidebar"
            className="rounded-lg p-2 text-[#94A3B8] transition-colors hover:bg-[#1E293B] hover:text-white"
          >
            <ChevronLeft size={18} />
          </button>
        )}
      </div>

      {/* Organization Switcher */}
      <div className="mb-5">
        <OrganizationSwitcher collapsed={collapsed} />
      </div>

      {/* Navigation */}
      <div className="sidebar-scrollbar flex-1 space-y-4 overflow-y-auto">
        <SidebarSection
          title="Workspace"
          collapsed={collapsed}
        >
          <SidebarNavItem
            label="Dashboard"
            href="/dashboard"
            icon={LayoutDashboard}
            collapsed={collapsed}
          />

          <SidebarNavItem
            label="Projects"
            href="/dashboard/projects"
            icon={FolderKanban}
            collapsed={collapsed}
          />

          <SidebarNavItem
            label="Tasks"
            href="/dashboard/tasks"
            icon={CheckSquare}
            collapsed={collapsed}
          />

          <SidebarNavItem
            label="Milestones"
            href="/dashboard/milestones"
            icon={Flag}
            collapsed={collapsed}
          />

          <SidebarNavItem
            label="Teams"
            href="/dashboard/teams"
            icon={Users}
            collapsed={collapsed}
          />
        </SidebarSection>

        <SidebarSection
          title="Management"
          collapsed={collapsed}
        >
          <SidebarNavItem
            label="Organization"
            href="/dashboard/organization"
            icon={Building2}
            collapsed={collapsed}
          />

          <SidebarNavItem
            label="Reports"
            href="/reports"
            icon={ChartNoAxesCombined}
            collapsed={collapsed}
          />

          <SidebarNavItem
            label="Notifications"
            href="/notifications"
            icon={Bell}
            collapsed={collapsed}
          />
        </SidebarSection>

        <SidebarSection
          title="Personal"
          collapsed={collapsed}
        >
          <SidebarNavItem
            label="Profile"
            href="/profile"
            icon={UserRound}
            collapsed={collapsed}
          />

          <SidebarNavItem
            label="Settings"
            href="/settings"
            icon={Settings}
            collapsed={collapsed}
          />
        </SidebarSection>
      </div>

      {/* User Information */}
      <div className="mt-4 border-t border-[#334155] pt-4">
        <SidebarUser collapsed={collapsed} />
      </div>
    </aside>
  );
}