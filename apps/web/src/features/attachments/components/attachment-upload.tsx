"use client";

import { useState } from "react";
import { toast } from "sonner";

import FormField from "@/components/ui/form-field";
import FileUpload from "@/components/ui/file-upload";

import { useUploadAttachment } from "@/features/attachments/hooks/use-attachments";

import { getApiErrorMessage } from "@/lib/api-error";

interface AttachmentUploadProps {
  taskId: string;
  projectId: string;
  organizationId: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

const ACCEPTED_EXTENSIONS =
  ".jpg,.jpeg,.png,.webp,.pdf,.txt,.doc,.docx,.xls,.xlsx";

export default function AttachmentUpload({
  taskId,
  projectId,
  organizationId,
}: AttachmentUploadProps) {
  const [files, setFiles] = useState<File[]>([]);

  const uploadAttachment = useUploadAttachment();

  const handleInvalidFile = (
    _file: File,
    reason: "type" | "size"
  ) => {
    if (reason === "type") {
      toast.error("This file type is not supported.");
    } else {
      toast.error("File size must be between 1 byte and 10 MB.");
    }
  };

  const handleUpload = async () => {
    const file = files[0];

    if (!file) {
      toast.error("Please select a file first.");
      return;
    }

    try {
      const response = await uploadAttachment.mutateAsync({
        taskId,
        projectId,
        organizationId,
        file,
      });

      toast.success(
        response.message || "Attachment uploaded successfully."
      );

      setFiles([]);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <FormField
      label="Add Attachment"
      htmlFor="task-attachment"
      required
    >
      <FileUpload
        id="task-attachment"
        files={files}
        onFilesChange={setFiles}
        onInvalidFile={handleInvalidFile}
        onUpload={handleUpload}
        accept={ACCEPTED_EXTENSIONS}
        allowedTypes={ALLOWED_FILE_TYPES}
        maxFileSize={MAX_FILE_SIZE}
        multiple={false}
        isUploading={uploadAttachment.isPending}
        uploadLabel="Upload Attachment"
        helperText="PDF, images, Word, Excel or TXT · Maximum 10 MB"
      />
    </FormField>
  );
}
