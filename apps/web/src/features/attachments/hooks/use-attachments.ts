"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getTaskAttachments,
  uploadTaskAttachment,
  deleteTaskAttachment,
} from "@/services/attachments/attachment.service";

import type {
  UploadAttachmentRequest,
} from "@/services/attachments/attachment.service";

// Query keys
export const attachmentKeys = {
  all: ["attachments"] as const,

  list: (
    taskId: string,
    projectId: string,
    organizationId: string
  ) =>
    [
      ...attachmentKeys.all,
      "list",
      taskId,
      projectId,
      organizationId,
    ] as const,
};

// 1. Get task attachments
export function useAttachments(
  taskId: string | null,
  projectId: string | null,
  organizationId: string | null
) {
  return useQuery({
    queryKey:
      taskId && projectId && organizationId
        ? attachmentKeys.list(taskId, projectId, organizationId)
        : [...attachmentKeys.all, "disabled"],

    queryFn: () =>
      getTaskAttachments(
        taskId!,
        projectId!,
        organizationId!
      ),

    enabled: Boolean(taskId && projectId && organizationId),
  });
}

// 2. Upload attachment
export function useUploadAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UploadAttachmentRequest) =>
      uploadTaskAttachment(payload),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: attachmentKeys.list(
          variables.taskId,
          variables.projectId,
          variables.organizationId
        ),
      });
    },
  });
}

// 3. Delete attachment
export function useDeleteAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      attachmentId,
      taskId,
      projectId,
      organizationId,
    }: {
      attachmentId: string;
      taskId: string;
      projectId: string;
      organizationId: string;
    }) =>
      deleteTaskAttachment(
        attachmentId,
        taskId,
        projectId,
        organizationId
      ),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: attachmentKeys.list(
          variables.taskId,
          variables.projectId,
          variables.organizationId
        ),
      });
    },
  });
}
