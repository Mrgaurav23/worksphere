import cloudinary from "../config/cloudinary.js";

interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  resource_type: string;
  format: string;
  bytes: number;
}

export async function uploadToCloudinary(
  filePath: string,
  folder: string
): Promise<CloudinaryUploadResult> {
  const result = await cloudinary.uploader.upload(filePath, {
    folder,
    resource_type: "auto",
  });

  return {
    secure_url: result.secure_url,
    public_id: result.public_id,
    resource_type: result.resource_type,
    format: result.format,
    bytes: result.bytes,
  };
}

export async function deleteFromCloudinary(
  publicId: string,
  resourceType: string
): Promise<void> {
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType as "image" | "raw" | "video",
  });

  if (result.result !== "ok" && result.result !== "not found") {
    throw new Error("CLOUDINARY_FILE_DELETE_FAILED");
  }
}
