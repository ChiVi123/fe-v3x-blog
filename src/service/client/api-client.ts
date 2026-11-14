import { ApiError } from "~/lib/api-error";
import type { ApiErrorPayload, AuthTokens } from "~/types";

const API_PREFIX = "/api";
const REFRESH_PATH = "/auth/refresh";
const REFRESH_LOCK = "tap-auth-refresh";
/** Các endpoint không được tự refresh khi gặp 401 (tránh vòng lặp, và 401 ở đây là lỗi thật). */
const NO_REFRESH_PATHS = ["/auth/login", "/auth/register", REFRESH_PATH];
/** Đặt ở MỘT chỗ. Đổi thành "include" nếu sau này bỏ proxy và gọi thẳng domain khác. */
const CREDENTIALS: RequestCredentials = "same-origin";

/* ─── Session state (chỉ nằm trong bộ nhớ của tab này) ─── */
let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
const unauthorizedListeners = new Set<() => void>();

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

/** Gọi khi phiên hết hạn hẳn (refresh thất bại). Dùng để redirect về trang đăng nhập. */
export function onUnauthorized(listener: () => void) {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

function endSession() {
  accessToken = null;
  for (const listener of unauthorizedListeners) listener();
}

/* ─── Refresh (single-flight) ─── */

/**
 * Nhiều tab dùng chung một cookie refresh-token, mà BE xoay token mỗi lần refresh
 * (2 request đồng thời thì 1 cái bị 401). Web Locks xếp hàng các tab để tránh race.
 */
async function runExclusive<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks) {
    return await navigator.locks.request(REFRESH_LOCK, task);
  }
  return task();
}

async function requestRefresh(): Promise<string | null> {
  const res = await fetch(`${API_PREFIX}${REFRESH_PATH}`, { method: "POST", credentials: CREDENTIALS });
  if (res.status === 401) return null; // phiên thật sự hết hạn
  if (!res.ok) throw await toApiError(res); // lỗi khác (5xx, 429...) không có nghĩa là đã đăng xuất
  const data = (await res.json()) as AuthTokens;
  accessToken = data.accessToken;
  return accessToken;
}

/** Nhiều request cùng gặp 401 sẽ dùng chung MỘT lần refresh. */
export function refreshAccessToken(): Promise<string | null> {
  refreshPromise ??= runExclusive(requestRefresh).finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

/* ─── Request ─── */

export type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  /** Không gắn Authorization và không tự refresh. */
  skipAuth?: boolean;
};

function send(path: string, { body, headers: initHeaders, skipAuth, ...init }: RequestOptions) {
  const headers = new Headers(initHeaders);
  if (!skipAuth && accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  let payload: BodyInit | undefined;
  if (body === undefined) {
    payload = undefined;
  } else if (typeof body === "string" || body instanceof FormData || body instanceof Blob) {
    payload = body;
  } else {
    headers.set("Content-Type", "application/json");
    payload = JSON.stringify(body);
  }

  return fetch(`${API_PREFIX}${path}`, { ...init, headers, body: payload, credentials: CREDENTIALS });
}

async function toApiError(res: Response): Promise<ApiError> {
  const payload = (await res.json().catch(() => undefined)) as Partial<ApiErrorPayload> | undefined;
  const retryAfter = Number(res.headers.get("retry-after")) || undefined;
  return new ApiError(res.status, payload, retryAfter);
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const canRefresh = !options.skipAuth && !NO_REFRESH_PATHS.includes(path);
  const tokenUsed = accessToken;

  let res = await send(path, options);

  if (res.status === 401 && canRefresh) {
    // Nếu token đã được request khác làm mới trong lúc chờ thì retry luôn, không refresh thêm.
    const token = accessToken && accessToken !== tokenUsed ? accessToken : await refreshAccessToken();
    if (!token) {
      endSession();
      throw await toApiError(res);
    }
    res = await send(path, options);
  }

  if (!res.ok) throw await toApiError(res);

  const text = await res.text(); // 204 No Content → chuỗi rỗng
  return (text ? JSON.parse(text) : undefined) as T;
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  delete: <T = void>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: "DELETE" }),
};
