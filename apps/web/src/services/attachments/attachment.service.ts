import apiClient from "@/lib/api-client";

export interface TaskAttachment {
  id: string;
  task_id: string;
  organization_id: string;
  uploaded_by: string;
  file_name: string;
  file_url: string;
  file_public_id: string;
  file_type: string;
  file_size: number | string;
  resource_type: string;
  uploader_name?: string;
  created_at: string;
}

export interface AttachmentsResponse {
  success: boolean;
  data: TaskAttachment[];
}

export interface AttachmentResponse {
  success: boolean;
  message: string;
  data: TaskAttachment;
}

export interface DeleteAttachmentResponse {
  success: boolean;
  message: string;
  attachmentId: string;
}

export interface UploadAttachmentRequest {
  taskId: string;
  projectId: string;
  organizationId: string;
  file: File;
}

// 1. Upload attachment
export async function uploadTaskAttachment(
  payload: UploadAttachmentRequest
): Promise<AttachmentResponse> {
  const formData = new FormData();

  formData.append("taskId", payload.taskId);
  formData.append("projectId", payload.projectId);
  formData.append("organizationId", payload.organizationId);
  formData.append("attachment", payload.file);

  const response = await apiClient.post<AttachmentResponse>(
    "/attachments/attachment-upload",
    formData
  );

  return response.data;
}

// 2. Get all task attachments
export async function getTaskAttachments(
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<AttachmentsResponse> {
  const response = await apiClient.get<AttachmentsResponse>(
    `/attachments/task/${taskId}/get-all-attachments`,
    {
      params: {
        projectId,
        organizationId,
      },
    }
  );

  return response.data;
}

// 3. Get attachment by ID
export async function getTaskAttachmentById(
  attachmentId: string,
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<AttachmentResponse> {
  const response = await apiClient.get<AttachmentResponse>(
    `/attachments/${attachmentId}/task/${taskId}/get-attachment`,
    {
      params: {
        projectId,
        organizationId,
      },
    }
  );

  return response.data;
}

// 4. Delete attachment
export async function deleteTaskAttachment(
  attachmentId: string,
  taskId: string,
  projectId: string,
  organizationId: string
): Promise<DeleteAttachmentResponse> {
  const response = await apiClient.delete<DeleteAttachmentResponse>(
    `/attachments/${attachmentId}/task/${taskId}/delete-attachment`,
    {
      params: {
        projectId,
        organizationId,
      },
    }
  );

  return response.data;
}
