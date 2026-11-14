import type { Metadata } from "next";
import { RegisterForm } from "~/components/feature/dang-ky/register-form";

export const metadata: Metadata = {
  title: "Đăng ký",
};

export default function DangKyPage() {
  return <RegisterForm />;
}

