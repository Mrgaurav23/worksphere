"use client";

import { useState } from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";

import Dialog from "@/components/layout/dialog";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import FormField from "@/components/ui/form-field";
import { Card } from "@/components/layout/card";

interface ConfirmDeleteDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  itemName: string;
  itemType: string;
  isPending: boolean;
  warningMessage?: string;
}

export default function ConfirmDeleteDialog({
  open,
  onClose,
  onConfirm,
  itemName,
  itemType,
  isPending,
  warningMessage,
}: ConfirmDeleteDialogProps) {
  const [confirmation, setConfirmation] = useState("");

  const isConfirmed = confirmation === itemName;

  const handleClose = () => {
    if (isPending) return;

    setConfirmation("");
    onClose();
  };

  const handleConfirm = async () => {
    if (!isConfirmed || isPending) return;

    await onConfirm();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={`Delete ${itemType}`}
      description="This action cannot be undone."
      maxWidth="md"
    >
      <div className="space-y-5">
        <Card className="border border-[#EF4444]/30 bg-[#EF4444]/10">
          <div className="flex gap-3 p-4">
            <AlertTriangle
              size={22}
              className="shrink-0 text-[#EF4444]"
            />

            <div>
              <p className="font-medium text-[#F8FAFC]">
                Are you sure you want to delete this{" "}
                {itemType.toLowerCase()}?
              </p>

              <p className="mt-1 text-sm text-[#94A3B8]">
                You are about to delete{" "}
                <span className="font-semibold text-[#F8FAFC]">
                  {itemName}
                </span>
                .
              </p>

              {warningMessage && (
                <p className="mt-2 text-sm text-[#EF4444]">
                  {warningMessage}
                </p>
              )}
            </div>
          </div>
        </Card>

        <FormField
            label={`Type "${itemName}" to confirm deletion.`}
            htmlFor="delete-confirmation"
            required
        >
          <Input
            id="delete-confirmation"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            placeholder={`Enter ${itemType.toLowerCase()} name`}
            disabled={isPending}
          />
        </FormField>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isPending}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="danger"
            disabled={!isConfirmed || isPending}
            onClick={handleConfirm}
          >
            {isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                Delete {itemType}
              </>
            )}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
