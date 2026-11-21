import type { Metadata } from "next";
import { DashboardContent } from "~/components/feature/quan-tri/dashboard-content";

export const metadata: Metadata = { title: "Tổng quan" };

export default function AdminDashboardPage() {
  return <DashboardContent />;
}
