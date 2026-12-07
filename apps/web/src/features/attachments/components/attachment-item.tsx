"use client";

import {
  FileText,
  FileImage,
  FileSpreadsheet,
  File,
  Download,
  Trash2,
} from "lucide-react";

import Button from "@/components/ui/button";
import type { TaskAttachment } from "@/services/attachments/attachment.service";

interface AttachmentItemProps {
  attachment: TaskAttachment;
  currentUserId: string;
  canManageAttachments: boolean;
  onDelete: (attachment: TaskAttachment) => void;
}

function getFileIcon(fileType: string) {
  if (fileType.startsWith("image/")) return FileImage;

  if (
    fileType.includes("spreadsheet") ||
    fileType.includes("excel")
  ) {
    return FileSpreadsheet;
  }

  if (
    fileType.includes("pdf") ||
    fileType.includes("word") ||
    fileType.includes("text")
  ) {
    return FileText;
  }

  return File;
}

function formatFileSize(size: number | string) {
  const bytes = Number(size);

  if (!Number.isFinite(bytes) || bytes < 0) return "Unknown size";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AttachmentItem({
  attachment,
  currentUserId,
  canManageAttachments,
  onDelete,
}: AttachmentItemProps) {
  const Icon = getFileIcon(attachment.file_type);

  const canDelete =
    attachment.uploaded_by === currentUserId ||
    canManageAttachments;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-[#334155] bg-[#0F172A] p-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="rounded-lg bg-[#1E293B] p-2">
          <Icon size={20} className="text-[#0D8BFF]" />
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[#F8FAFC]">
            {attachment.file_name}
          </p>

          <p className="text-xs text-[#94A3B8]">
            {formatFileSize(attachment.file_size)}
            {" · "}
            {attachment.uploader_name || "Unknown user"}
          </p>

          <p className="text-xs text-[#64748B]">
            {new Date(attachment.created_at).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="outline"
          onClick={() => window.open(
            attachment.file_url,
            "_blank",
            "noopener,noreferrer"
          )}
          aria-label="View or download attachment"
        >
          <Download size={16} />
        </Button>

        {canDelete && (
          <Button
            type="button"
            variant="danger"
            onClick={() => onDelete(attachment)}
            aria-label="Delete attachment"
          >
            <Trash2 size={16} />
          </Button>
        )}
      </div>
    </div>
  );
}
