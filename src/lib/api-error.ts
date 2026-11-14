import type { ApiErrorPayload } from "~/types";

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  /** Message từ BE luôn được chuẩn hóa thành mảng (ValidationPipe trả string[]). */
  readonly messages: string[];
  /** Số giây chờ khi bị 429 (từ header Retry-After). */
  readonly retryAfter?: number;

  constructor(status: number, payload?: Partial<ApiErrorPayload>, retryAfter?: number) {
    const messages = Array.isArray(payload?.message) ? payload.message : [payload?.message ?? "Request failed"];
    super(messages.join(", "));
    this.name = "ApiError";
    this.status = status;
    this.code = payload?.code;
    this.messages = messages;
    this.retryAfter = retryAfter;
  }
}
