import multer from "multer";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, os.tmpdir());
  },

  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${randomUUID()}${extension}`);
  },
});


const fileFilter: multer.Options["fileFilter"] = (
  _req,
  file,
  callback
) => {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    const error = new Error("UNSUPPORTED_FILE_TYPE");
    return callback(error);
  }

  callback(null, true);
};


export const uploadAttachment = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  },
}).single("attachment");
