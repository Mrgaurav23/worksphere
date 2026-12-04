import axios from "axios";
import type { ApiError } from "@/types/api.types";

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    if (error.response) {
      return (
        error.response.data?.message ||
        "Something went wrong. Please try again."
      );
    }

    if (error.request) {
      return "Unable to connect to the server. Please check your connection.";
    }

    return "Unable to process your request.";
  }

  return "An unexpected error occurred.";
}
