"use client";

import { useRef } from "react";
import { FileUp, Upload, X, Loader2 } from "lucide-react";

import Button from "@/components/ui/button";

type InvalidFileReason = "type" | "size";

interface FileUploadProps {
  id?: string;
  files: File[];
  onFilesChange: (files: File[]) => void;
  onInvalidFile?: (
    file: File,
    reason: InvalidFileReason
  ) => void;
  onUpload?: () => void;
  accept?: string;
  allowedTypes?: string[];
  maxFileSize?: number;
  multiple?: boolean;
  disabled?: boolean;
  isUploading?: boolean;
  uploadLabel?: string;
  helperText?: string;
}

const DEFAULT_MAX_SIZE = 10 * 1024 * 1024;

export default function FileUpload({
  id,
  files,
  onFilesChange,
  onInvalidFile,
  onUpload,
  accept,
  allowedTypes,
  maxFileSize = DEFAULT_MAX_SIZE,
  multiple = false,
  disabled = false,
  isUploading = false,
  uploadLabel = "Upload File",
  helperText = "Select a file to upload.",
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    const validFiles: File[] = [];

    selectedFiles.forEach((file) => {
      if (
        allowedTypes?.length &&
        !allowedTypes.includes(file.type)
      ) {
        onInvalidFile?.(file, "type");
        return;
      }

      if (file.size <= 0 || file.size > maxFileSize) {
        onInvalidFile?.(file, "size");
        return;
      }

      validFiles.push(file);
    });

    if (multiple) {
      onFilesChange([...files, ...validFiles]);
    } else if (validFiles.length > 0) {
      onFilesChange([validFiles[0]]);
    }

    event.target.value = "";
  };

  const removeFile = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  const formatFileSize = (size: number) =>
    size >= 1024 * 1024
      ? `${(size / (1024 * 1024)).toFixed(2)} MB`
      : `${(size / 1024).toFixed(2)} KB`;

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        disabled={disabled || isUploading}
        onChange={handleFileChange}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || isUploading}
        className="flex w-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[#475569] bg-[#0B1120] px-4 py-8 text-center transition hover:border-[#0D8BFF] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FileUp size={28} className="text-[#0D8BFF]" />

        <span className="text-sm font-medium text-[#F8FAFC]">
          Choose {multiple ? "files" : "a file"} to upload
        </span>

        <span className="text-xs text-[#94A3B8]">
          {helperText}
        </span>
      </button>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${file.lastModified}-${index}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#334155] bg-[#0F172A] p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#F8FAFC]">
                  {file.name}
                </p>

                <p className="text-xs text-[#94A3B8]">
                  {formatFileSize(file.size)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => removeFile(index)}
                disabled={disabled || isUploading}
                aria-label={`Remove ${file.name}`}
                className="rounded-md p-2 text-[#94A3B8] transition hover:bg-[#334155] hover:text-[#EF4444] disabled:opacity-50"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {onUpload && (
        <div className="flex justify-end">
          <Button
            type="button"
            onClick={onUpload}
            disabled={
              disabled || isUploading || files.length === 0
            }
          >
            {isUploading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload size={16} />
                {uploadLabel}
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
