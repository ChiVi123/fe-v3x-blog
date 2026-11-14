import type { AuthUser, LoginResponse, RegisterResponse } from "~/types";
import { apiClient, setAccessToken } from "./api-client";

export async function loginUser(payload: { email: string; password: string }): Promise<LoginResponse> {
  const data = await apiClient.post<LoginResponse>("/auth/login", payload, { skipAuth: true });
  setAccessToken(data.accessToken);
  return data;
}

export function registerUser(payload: {
  email: string;
  password: string;
  username: string;
}): Promise<RegisterResponse> {
  return apiClient.post<RegisterResponse>("/auth/register", payload, { skipAuth: true });
}

export async function logoutUser(): Promise<void> {
  try {
    await apiClient.post("/auth/logout");
  } finally {
    setAccessToken(null);
  }
}

export async function getMe(): Promise<AuthUser> {
  return apiClient.get<AuthUser>("/auth/me");
}
