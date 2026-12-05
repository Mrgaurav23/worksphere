"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";

import Sidebar from "./sidebar";
import Topbar from "./topbar";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  toggleSidebar,
  setMobileSidebarOpen,
} from "@/redux/slices/uiSlice";
import { useOrganizations } from "@/features/organizations/hooks/use-organizations";

interface AppLayoutProps {
  children: ReactNode;
  title?: string;
}

export default function AppLayout({
  children,
  title = "Dashboard",
}: AppLayoutProps) {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  

  const {
    sidebarCollapsed,
    mobileSidebarOpen,
  } = useAppSelector((state) => state.ui);

  const { isLoading: organizationsLoading } = useOrganizations();

  // Close mobile drawer after navigation
  useEffect(() => {
    dispatch(setMobileSidebarOpen(false));
  }, [pathname, dispatch]);

  return (
    <div className="flex h-screen overflow-hidden bg-[#0B1120]">
      {/* Desktop Sidebar */}
      <div className="relative hidden h-full shrink-0 lg:block">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => dispatch(toggleSidebar())}
        />

        {/* Expand Sidebar Button - visible only when collapsed */}
        {sidebarCollapsed && (
          <button
            type="button"
            onClick={() => dispatch(toggleSidebar())}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="absolute right-0 top-20 z-30 flex h-8 w-6 translate-x-full items-center justify-center rounded-r-md border border-l-0 border-[#334155] bg-[#151D2B] text-[#94A3B8] transition-colors hover:bg-[#1E293B] hover:text-white"
          >
            <span className="text-lg leading-none">›</span>
          </button>
        )}
      </div>

      {/* Mobile Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() =>
              dispatch(setMobileSidebarOpen(false))
            }
            className="absolute inset-0 bg-black/60"
          />

          <div className="relative z-10 h-full shadow-2xl">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={title}
          onMenuClick={() =>
            dispatch(setMobileSidebarOpen(true))
          }
        />

        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
