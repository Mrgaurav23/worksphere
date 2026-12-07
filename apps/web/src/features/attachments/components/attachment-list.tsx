"use client";

import { Paperclip } from "lucide-react";

import { useAttachments } from "@/features/attachments/hooks/use-attachments";

import type { TaskAttachment } from "@/services/attachments/attachment.service";

import QueryState from "@/components/shared/query-state";
import AttachmentItem from "./attachment-item";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/layout/card";

interface AttachmentListProps {
  taskId: string;
  projectId: string;
  organizationId: string;
  currentUserId: string;
  canManageAttachments: boolean;
  onDelete: (attachment: TaskAttachment) => void;
}

export default function AttachmentList({
  taskId,
  projectId,
  organizationId,
  currentUserId,
  canManageAttachments,
  onDelete,
}: AttachmentListProps) {
  const {
    data: attachmentsResponse,
    isLoading,
    isError,
    refetch,
  } = useAttachments(taskId, projectId, organizationId);

  const attachments = attachmentsResponse?.data ?? [];
  const hasAttachments = attachments.length > 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Paperclip size={19} />
          <CardTitle>Attachments</CardTitle>
        </div>

        <CardDescription>
          Files and documents shared with this task.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex justify-end">
          <p className="text-xs text-[#94A3B8]">
            {attachments.length}{" "}
            {attachments.length === 1 ? "File" : "Files"}
          </p>
        </div>

        <QueryState
          isLoading={isLoading}
          isError={isError}
          isEmpty={
            !isLoading && !isError && !hasAttachments
          }
          loadingMessage="Loading attachments..."
          errorMessage="Unable to load attachments."
          emptyMessage="No attachments yet. Upload your first file."
          onRetry={() => void refetch()}
        />

        {!isLoading && !isError && hasAttachments && (
          <div className="space-y-3">
            {attachments.map((attachment: TaskAttachment) => (
              <AttachmentItem
                key={attachment.id}
                attachment={attachment}
                currentUserId={currentUserId}
                canManageAttachments={canManageAttachments}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
