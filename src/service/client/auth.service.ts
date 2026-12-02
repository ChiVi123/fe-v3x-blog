import type { AuthUser, ChangePasswordInput, LoginResponse, RegisterResponse } from "~/types";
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

/**
 * Đổi mật khẩu. BE xóa hết session nên phiên này kết thúc: sau khi thành công, bỏ access token trong bộ nhớ.
 * Sai mật khẩu hiện tại trả 400 (code INCORRECT_PASSWORD), không phải 401, nên không kích hoạt tự refresh.
 */
export async function changePassword(payload: ChangePasswordInput): Promise<void> {
  await apiClient.patch<void>("/auth/password", payload);
  setAccessToken(null);
}
