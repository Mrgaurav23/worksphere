"use client";

import { AlertCircle, Inbox, Loader2 } from "lucide-react";

import Button from "@/components/ui/button";

interface QueryStateProps {
  isLoading?: boolean;
  isError?: boolean;
  isEmpty?: boolean;
  loadingMessage?: string;
  errorMessage?: string;
  emptyMessage?: string;
  onRetry?: () => void;
}

export default function QueryState({
  isLoading = false,
  isError = false,
  isEmpty = false,
  loadingMessage = "Loading...",
  errorMessage = "Something went wrong.",
  emptyMessage = "No data found.",
  onRetry,
}: QueryStateProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-8">
        <Loader2
          size={28}
          className="animate-spin text-[#0D8BFF]"
        />
        <p className="text-sm text-[#94A3B8]">
          {loadingMessage}
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-8">
        <AlertCircle size={28} className="text-[#EF4444]" />

        <p className="text-sm text-[#EF4444]">
          {errorMessage}
        </p>

        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Try Again
          </Button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-8">
        <Inbox size={28} className="text-[#64748B]" />

        <p className="text-sm text-[#94A3B8]">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return null;
}
