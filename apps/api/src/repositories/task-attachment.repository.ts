import { pool } from "../config/db.js";
import type { QueryResultRow } from "pg";

// Database attachment record structure
export interface TaskAttachmentRecord extends QueryResultRow {
  id: string;
  task_id: string;
  organization_id: string;
  uploaded_by: string;
  file_name: string;
  file_url: string;
  file_public_id: string;
  file_type: string;
  file_size: string;
  uploader_name?: string;
  created_at: Date;
}

// Input for creating attachment
interface CreateTaskAttachmentInput {
  taskId: string;
  organizationId: string;
  uploadedBy: string;
  fileName: string;
  fileUrl: string;
  filePublicId: string;
  fileType: string;
  fileSize: number;
  resourceType: string;
}

// 1. Create task attachment

export async function createTaskAttachment(input: {
  taskId: string;
  organizationId: string;
  uploadedBy: string;
  fileName: string;
  fileUrl: string;
  filePublicId: string;
  fileType: string;
  fileSize: number;
  resourceType: string;
}) {
  const query = `
    INSERT INTO task_attachments (
      task_id,
      organization_id,
      uploaded_by,
      file_name,
      file_url,
      file_public_id,
      file_type,
      file_size,
      resource_type
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *
  `;

  const values = [
    input.taskId,
    input.organizationId,
    input.uploadedBy,
    input.fileName,
    input.fileUrl,
    input.filePublicId,
    input.fileType,
    input.fileSize,
    input.resourceType,
  ];

  const result = await pool.query(query, values);

  return result.rows[0];
}


// 2. Get all attachments of a task
export async function findTaskAttachments(
  taskId: string,
  organizationId: string
): Promise<TaskAttachmentRecord[]> {
  const result = await pool.query<TaskAttachmentRecord>(
    `SELECT
      ta.*,
      u.name AS uploader_name
    FROM task_attachments ta
    INNER JOIN users u ON u.id = ta.uploaded_by
    WHERE ta.task_id = $1
      AND ta.organization_id = $2
    ORDER BY ta.created_at DESC`,
    [taskId, organizationId]
  );

  return result.rows;
}

// 3. Find attachment by ID
export async function findTaskAttachmentById(
  attachmentId: string,
  taskId: string,
  organizationId: string
): Promise<TaskAttachmentRecord | null> {
  const result = await pool.query<TaskAttachmentRecord>(
    `SELECT *
    FROM task_attachments
    WHERE id = $1
      AND task_id = $2
      AND organization_id = $3
    LIMIT 1`,
    [attachmentId, taskId, organizationId]
  );

  return result.rows[0] ?? null;
}

// 4. Delete attachment record
export async function deleteTaskAttachment(
  attachmentId: string,
  taskId: string,
  organizationId: string
): Promise<TaskAttachmentRecord | null> {
  const result = await pool.query<TaskAttachmentRecord>(
    `DELETE FROM task_attachments
    WHERE id = $1
      AND task_id = $2
      AND organization_id = $3
    RETURNING *`,
    [attachmentId, taskId, organizationId]
  );

  return result.rows[0] ?? null;
}
