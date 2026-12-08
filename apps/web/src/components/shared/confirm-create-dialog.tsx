"use client";

import { Loader2, Plus } from "lucide-react";

import Dialog from "@/components/layout/dialog";
import Button from "@/components/ui/button";

interface ConfirmCreateDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description?: string;
  itemType: string;
  isPending: boolean;
  children: React.ReactNode;
  submitLabel?: string;
}

export default function ConfirmCreateDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  itemType,
  isPending,
  children,
  submitLabel,
}: ConfirmCreateDialogProps) {
  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const handleConfirm = async () => {
    if (isPending) return;
    await onConfirm();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={title}
      description={description}
      maxWidth="md"
    >
      <div className="space-y-5">
        {children}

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
            onClick={handleConfirm}
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus size={16} />
                {submitLabel ?? `Create ${itemType}`}
              </>
            )}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
