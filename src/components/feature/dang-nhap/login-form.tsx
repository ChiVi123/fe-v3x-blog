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
import { type LoginFormValues, loginSchema } from "~/lib/auth.schema";

export function LoginForm() {
  const router = useRouter();
  const toast = useToast();
  const { login, user } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    try {
      await login(values);
      toast("Đăng nhập thành công!");
      router.push("/");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Đăng nhập thất bại";
      setServerError(message);
      toast(message);
    }
  }

  if (user) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <h1 className="font-serif text-2xl font-semibold tracking-tight">Bạn đã đăng nhập</h1>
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
        <h1 className="font-serif text-2xl font-semibold tracking-tight">Đăng nhập</h1>
        <p className="text-sm text-muted-foreground">
          Chưa có tài khoản?{" "}
          <Link href="/dang-ky" className="text-foreground underline-offset-4 hover:underline">
            Đăng ký ngay
          </Link>
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="login-email">Email</FieldLabel>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="ban@example.com"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            <FieldError errors={errors.email ? [errors.email] : []} />
          </Field>

          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="login-password">Mật khẩu</FieldLabel>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <FieldError errors={errors.password ? [errors.password] : []} />
          </Field>

          {serverError && (
            <p role="alert" className="text-sm text-destructive">
              {serverError}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Đang đăng nhập…" : "Đăng nhập"}
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
