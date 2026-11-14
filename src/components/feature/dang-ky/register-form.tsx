"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "~/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { useAuth } from "~/hooks/use-auth";
import { useToast } from "~/hooks/use-toast";
import { type RegisterFormValues, registerSchema } from "~/lib/auth.schema";
import { registerUser } from "~/service/client/auth.service";

export function RegisterForm() {
  const router = useRouter();
  const toast = useToast();
  const { user } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    try {
      // confirmPassword is client-only — do not send to server
      const { confirmPassword: _, ...payload } = values;
      await registerUser(payload);
      toast("Đăng ký thành công! Vui lòng đăng nhập.");
      router.push("/dang-nhap");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Đăng ký thất bại";
      setServerError(message);
      toast(message);
    }
  }

  if (user) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <h1 className="font-serif text-2xl font-semibold tracking-tight">Bạn đã có tài khoản</h1>
        <p className="text-sm text-muted-foreground">
          Đang đăng nhập với tài khoản <strong className="text-foreground">{user.username}</strong> ({user.email}).
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex font-mono text-[.7rem] tracking-widest uppercase bg-foreground text-background px-4 py-2 hover:bg-son hover:text-white transition-colors"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Heading */}
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-2xl font-semibold tracking-tight">Đăng ký</h1>
        <p className="text-sm text-muted-foreground">
          Đã có tài khoản?{" "}
          <Link href="/dang-nhap" className="text-foreground underline-offset-4 hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Field data-invalid={!!errors.username}>
            <FieldLabel htmlFor="register-username">Username</FieldLabel>
            <Input
              id="register-username"
              type="text"
              autoComplete="username"
              placeholder="ten_cua_ban"
              aria-invalid={!!errors.username}
              {...register("username")}
            />
            <FieldError errors={errors.username ? [errors.username] : []} />
          </Field>

          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="register-email">Email</FieldLabel>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="ban@example.com"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            <FieldError errors={errors.email ? [errors.email] : []} />
          </Field>

          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="register-password">Mật khẩu</FieldLabel>
            <Input
              id="register-password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <FieldError errors={errors.password ? [errors.password] : []} />
          </Field>

          <Field data-invalid={!!errors.confirmPassword}>
            <FieldLabel htmlFor="register-confirm-password">Xác nhận mật khẩu</FieldLabel>
            <Input
              id="register-confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              aria-invalid={!!errors.confirmPassword}
              {...register("confirmPassword")}
            />
            <FieldError errors={errors.confirmPassword ? [errors.confirmPassword] : []} />
          </Field>

          {serverError && (
            <p role="alert" className="text-sm text-destructive">
              {serverError}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Đang đăng ký…" : "Đăng ký"}
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
