"use client";

import { useState } from "react";
import { ChevronDown, Check, Building2, Plus } from "lucide-react";

import {
  useAppDispatch,
  useAppSelector,
} from "@/redux/hooks";

import { setActiveOrganization } from "@/redux/slices/organizationSlice";

import OrganizationCreateDialog from "@/features/organizations/components/organization-create-dialog";

interface OrganizationSwitcherProps {
  collapsed?: boolean;
}

export default function OrganizationSwitcher({
  collapsed = false,
}: OrganizationSwitcherProps) {
  const dispatch = useAppDispatch();

  const { organizations, activeOrganizationId, isLoading } =
    useAppSelector((state) => state.organization);

  const [isOpen, setIsOpen] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const activeOrganization = organizations.find(
    (org) => org.id === activeOrganizationId
  );

  const handleOrganizationChange = (organizationId: string) => {
    dispatch(setActiveOrganization(organizationId));
    setIsOpen(false);
  };

  if (isLoading) {
    return (
      <div className="h-12 animate-pulse rounded-lg bg-[#1E293B]" />
    );
  }

  return (
    <>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label="Switch organization"
          className="flex h-12 w-full items-center gap-3 rounded-lg border border-[#334155] bg-[#151D2B] px-3 text-left transition-colors hover:bg-[#1E293B]"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0D8BFF]/15 text-sm font-semibold text-[#60A5FA]">
            {activeOrganization?.name.charAt(0).toUpperCase() ?? "O"}
          </div>

          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#F8FAFC]">
                  {activeOrganization?.name ?? "Select organization"}
                </p>

                <p className="text-xs text-[#94A3B8]">
                  {activeOrganization?.role ?? "Workspace"}
                </p>
              </div>

              <ChevronDown
                size={16}
                className={`shrink-0 text-[#94A3B8] transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </>
          )}
        </button>

        {isOpen && (
          <div
            className={`absolute top-full z-50 mt-2 overflow-hidden rounded-lg border border-[#334155] bg-[#151D2B] p-1 shadow-xl ${
              collapsed ? "left-full ml-2 w-56" : "left-0 w-full"
            }`}
          >
            {organizations.map((organization) => {
              const isActive = organization.id === activeOrganizationId;

              return (
                <button
                  key={organization.id}
                  type="button"
                  onClick={() => handleOrganizationChange(organization.id)}
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-[#1E293B]"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#0D8BFF]/15 text-sm font-semibold text-[#60A5FA]">
                    {organization.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-[#F8FAFC]">
                      {organization.name}
                    </p>

                    <p className="text-xs text-[#94A3B8]">
                      {organization.role}
                    </p>
                  </div>

                  {isActive && (
                    <Check size={16} className="text-[#0D8BFF]" />
                  )}
                </button>
              );
            })}

            <div className="my-1 border-t border-[#334155]" />

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setShowCreateDialog(true);
              }}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-[#60A5FA] transition-colors hover:bg-[#1E293B]"
            >
              <Plus size={18} />
              Create Organization
            </button>
          </div>
        )}

        {collapsed && (
          <button
            type="button"
            title="Create Organization"
            aria-label="Create Organization"
            onClick={() => setShowCreateDialog(true)}
            className="mt-2 flex h-10 w-full items-center justify-center rounded-lg border border-dashed border-[#334155] text-[#60A5FA] transition-colors hover:bg-[#1E293B]"
          >
            <Plus size={18} />
          </button>
        )}
      </div>

      {showCreateDialog && (
        <OrganizationCreateDialog
          onClose={() => setShowCreateDialog(false)}
        />
      )}
    </>
  );
}