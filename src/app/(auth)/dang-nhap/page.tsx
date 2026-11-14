import type { Metadata } from "next";
import { LoginForm } from "~/components/feature/dang-nhap/login-form";

export const metadata: Metadata = {
  title: "Đăng nhập",
};

export default function DangNhapPage() {
  return <LoginForm />;
}

