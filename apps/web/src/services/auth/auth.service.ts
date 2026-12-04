import apiClient from "@/lib/api-client";
import type {
  ApiSuccess,
} from "@/types/api.types";
import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from "@/types/auth.types";

// Register user
export async function registerUser(
  payload: RegisterRequest
): Promise<AuthUser> {
  const response = await apiClient.post<ApiSuccess<AuthUser>>(
    "/auth/register",
    payload
  );

  return response.data.data;
}

// Login user
export async function loginUser(
  payload: LoginRequest
): Promise<AuthUser> {
  const response = await apiClient.post<
    ApiSuccess<{ user: AuthUser }>
  >("/auth/login", payload);

  return response.data.data.user;
}

// Get currently authenticated user
export async function getCurrentUser(): Promise<AuthUser> {
  const response = await apiClient.get<ApiSuccess<AuthUser>>(
    "/auth/me"
  );

  return response.data.data;
}

// Refresh authentication cookies
export async function refreshSession(): Promise<void> {
  await apiClient.post("/auth/refresh");
}

// Logout user
export async function logoutUser(): Promise<void> {
  await apiClient.post("/auth/logout");
}
