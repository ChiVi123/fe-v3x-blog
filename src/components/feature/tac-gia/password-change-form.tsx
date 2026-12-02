"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "~/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { useAuth } from "~/hooks/use-auth";
import { useToast } from "~/hooks/use-toast";
import { type ChangePasswordFormValues, changePasswordSchema } from "~/lib/auth.schema";
import { getPasswordErrorMessage } from "~/lib/password-error";

type PasswordChangeFormProps = {
  onClose: () => void;
};

export function PasswordChangeForm({ onClose }: PasswordChangeFormProps) {
  const router = useRouter();
  const toast = useToast();
  const { changePassword } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  async function submit(values: ChangePasswordFormValues) {
    setServerError(null);
    try {
      // confirmPassword is client-only — do not send to server
      await changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
    } catch (err) {
      setServerError(getPasswordErrorMessage(err));
      return;
    }

    // Phiên đã kết thúc (user = null): đưa người dùng về trang đăng nhập.
    toast("Đã đổi mật khẩu — vui lòng đăng nhập lại.");
    router.push("/dang-nhap");
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="mt-8 max-w-xl border border-border p-5">
      <p className="mb-2 font-mono text-[.68rem] tracking-[.18em] uppercase text-son">Đổi mật khẩu</p>
      <p className="mb-5 text-sm text-muted-foreground">
        Sau khi đổi, bạn sẽ bị đăng xuất khỏi mọi thiết bị và cần đăng nhập lại.
      </p>

      <FieldGroup>
        <Field data-invalid={!!errors.currentPassword}>
          <FieldLabel htmlFor="password-current">Mật khẩu hiện tại</FieldLabel>
          <Input
            id="password-current"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            disabled={isSubmitting}
            aria-invalid={!!errors.currentPassword}
            {...register("currentPassword")}
          />
          <FieldError errors={errors.currentPassword ? [errors.currentPassword] : []} />
        </Field>

        <Field data-invalid={!!errors.newPassword}>
          <FieldLabel htmlFor="password-new">Mật khẩu mới</FieldLabel>
          <Input
            id="password-new"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            disabled={isSubmitting}
            aria-invalid={!!errors.newPassword}
            {...register("newPassword")}
          />
          <FieldError errors={errors.newPassword ? [errors.newPassword] : []} />
        </Field>

        <Field data-invalid={!!errors.confirmPassword}>
          <FieldLabel htmlFor="password-confirm">Xác nhận mật khẩu mới</FieldLabel>
          <Input
            id="password-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            disabled={isSubmitting}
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

        <div className="flex gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang đổi…" : "Đổi mật khẩu"}
          </Button>
          <Button type="button" variant="outline" disabled={isSubmitting} onClick={onClose}>
            Hủy
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
