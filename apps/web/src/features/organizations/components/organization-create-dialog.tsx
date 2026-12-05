"use client";

import { useState } from "react";
import { toast } from "sonner";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { useCreateOrganization } from "@/features/organizations/hooks/use-organizations";
import { getApiErrorMessage } from "@/lib/api-error";

interface Props {
  onClose: () => void;
}

export default function OrganizationCreateDialog({ onClose }: Props) {
  const [name, setName] = useState("");
  const createOrganization = useCreateOrganization();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 150) {
      toast.error("Name must be between 2 and 150 characters");
      return;
    }

    try {
      await createOrganization.mutateAsync({ name: trimmedName });
      toast.success("Organization created successfully");
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="organization-dialog-title"
        className="w-full max-w-md rounded-2xl border border-[#334155] bg-[#151D2B] p-6"
      >
        <h2
          id="organization-dialog-title"
          className="text-xl font-semibold text-[#F8FAFC]"
        >
          Create Organization
        </h2>

        <p className="mt-2 text-sm text-[#94A3B8]">
          Create a workspace for your projects and team.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="organization-name"
              className="mb-2 block text-sm font-medium text-[#F8FAFC]"
            >
              Organization Name
            </label>

            <Input
              id="organization-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter organization name"
              maxLength={150}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={createOrganization.isPending}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              isLoading={createOrganization.isPending}
              disabled={name.trim().length < 2}
            >
              Create
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}