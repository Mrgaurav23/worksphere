import fs from "node:fs/promises";

import {
  createTaskAttachment,
  findTaskAttachments,
  findTaskAttachmentById,
  deleteTaskAttachment as deleteTaskAttachmentRecord,
} from "../repositories/task-attachment.repository.js";

import { findOrganizationMembership } from "../repositories/team.repository.js";
import { findProjectById } from "../repositories/project.repository.js";
import { findTaskById } from "../repositories/task.repository.js";

import { uploadToCloudinary, deleteFromCloudinary } from "../utils/cloudinary.util.js";

interface UploadTaskAttachmentInput {
  taskId: string;
  projectId: string;
  organizationId: string;
  userId: string;
  file: Express.Multer.File;
}

async function verifyAttachmentAccess(
  taskId: string,
  projectId: string,
  organizationId: string,
  userId: string
) {
  const membership = await findOrganizationMembership(
    organizationId,
    userId
  );

  if (!membership || membership.status !== "ACTIVE") {
    throw new Error("ACTIVE_MEMBERSHIP_REQUIRED");
  }

  const project = await findProjectById(projectId, organizationId);

  if (!project) {
    throw new Error("PROJECT_NOT_FOUND");
  }

  const task = await findTaskById(
    taskId,
    projectId,
    organizationId
  );

  if (!task) {
    throw new Error("TASK_NOT_FOUND");
  }

  return { membership, project, task };
}

export async function uploadTaskAttachment(
  input: UploadTaskAttachmentInput
) {
  const {
    taskId,
    projectId,
    organizationId,
    userId,
    file,
  } = input;

  if (!file) {
    throw new Error("FILE_REQUIRED");
  }

  let cloudinaryFile:
    | Awaited<ReturnType<typeof uploadToCloudinary>>
    | null = null;

  try {
    await verifyAttachmentAccess(
      taskId,
      projectId,
      organizationId,
      userId
    );

    if (file.size <= 0 || file.size > 10 * 1024 * 1024) {
      throw new Error("INVALID_FILE_SIZE");
    }

    cloudinaryFile = await uploadToCloudinary(
      file.path,
      `worksphere/organizations/${organizationId}/tasks/${taskId}`
    );

    const attachment = await createTaskAttachment({
      taskId,
      organizationId,
      uploadedBy: userId,
      fileName: file.originalname,
      fileUrl: cloudinaryFile.secure_url,
      filePublicId: cloudinaryFile.public_id,
      fileType: file.mimetype,
      fileSize: cloudinaryFile.bytes,
      resourceType: cloudinaryFile.resource_type,
    });

    return attachment;
  } catch (error) {
    // If database insertion fails after Cloudinary upload,
    // remove the uploaded Cloudinary file as compensation.
    if (cloudinaryFile) {
      try {
        await deleteFromCloudinary(
          cloudinaryFile.public_id,
          cloudinaryFile.resource_type
        );
      } catch (cleanupError) {
        console.error(
          "Cloudinary compensation failed:",
          cleanupError
        );
      }
    }

    throw error;
  } finally {
    // Always remove the temporary local file.
    try {
      await fs.unlink(file.path);

      //console.log("Temporary file deleted:", file.path);
    } catch (cleanupError) {
      if ((cleanupError as NodeJS.ErrnoException).code !== "ENOENT") {
        console.error(
          "Temporary file cleanup failed:",
          cleanupError
        );
      }
    }
  }
}


export async function getTaskAttachments(
  taskId: string,
  projectId: string,
  organizationId: string,
  userId: string
) {
  await verifyAttachmentAccess(
    taskId,
    projectId,
    organizationId,
    userId
  );

  return findTaskAttachments(taskId, organizationId);
}

export async function getTaskAttachmentById(
  attachmentId: string,
  taskId: string,
  projectId: string,
  organizationId: string,
  userId: string
) {
  await verifyAttachmentAccess(
    taskId,
    projectId,
    organizationId,
    userId
  );

  const attachment = await findTaskAttachmentById(
    attachmentId,
    taskId,
    organizationId
  );

  if (!attachment) {
    throw new Error("ATTACHMENT_NOT_FOUND");
  }

  return attachment;
}


export async function removeTaskAttachment(
  attachmentId: string,
  taskId: string,
  projectId: string,
  organizationId: string,
  userId: string
) {
  const { membership } = await verifyAttachmentAccess(
    taskId,
    projectId,
    organizationId,
    userId
  );

  const attachment = await findTaskAttachmentById(
    attachmentId,
    taskId,
    organizationId
  );

  if (!attachment) {
    throw new Error("ATTACHMENT_NOT_FOUND");
  }

  const managerRoles = [
    "OWNER",
    "ORG_ADMIN",
    "PROJECT_MANAGER",
  ];

  const isUploader = attachment.uploaded_by === userId;
  const isManager = managerRoles.includes(membership.role);

  if (!isUploader && !isManager) {
    throw new Error("ATTACHMENT_DELETE_FORBIDDEN");
  }

  // Delete from Cloudinary first.
  await deleteFromCloudinary(
    attachment.file_public_id,
    attachment.resource_type
  );

  // Delete database record after successful Cloudinary deletion.
  const deletedAttachment = await deleteTaskAttachmentRecord(
    attachmentId,
    taskId,
    organizationId
  );

  if (!deletedAttachment) {
    throw new Error("ATTACHMENT_DELETE_FAILED");
  }

  return {
    message: "Attachment deleted successfully",
    attachmentId: deletedAttachment.id,
  };
}
