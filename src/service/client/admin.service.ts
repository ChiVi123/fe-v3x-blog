import type { AdminStats } from "~/types";
import { apiClient } from "./api-client";

export function getAdminStats(): Promise<AdminStats> {
  return apiClient.get<AdminStats>("/admin/stats");
}
