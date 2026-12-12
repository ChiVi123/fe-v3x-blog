"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import Image from "~/components/shared/image";
import { Button } from "~/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { useAuth } from "~/hooks/use-auth";
import { useToast } from "~/hooks/use-toast";
import { getImageErrorMessage } from "~/lib/post-error";
import { type ProfileFormValues, profileSchema } from "~/lib/profile.schema";
import { getProfileErrorMessage } from "~/lib/profile-error";
import { getAuthorInitials } from "~/lib/utils";
import { uploadImage } from "~/service/client/images.service";
import { updateProfile } from "~/service/client/profile.service";
import { revalidatePosts } from "~/service/server/revalidate.action";
import type { Author, UpdateProfileInput } from "~/types";

/* Cùng giới hạn với ImageController ở BE (JPEG/PNG/WebP, tối đa 5 MB). */
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

type ProfileEditFormProps = {
  author: Author;
  onClose: () => void;
};

/* Làm mới cache công khai (bài viết nhúng tên và avatar tác giả); nếu lỗi thì bỏ qua vì hồ sơ đã lưu ở BE. */
async function syncPublicCache() {
  try {
    await revalidatePosts();
  } catch {
    // bỏ qua: cache công khai sẽ tự hết hạn theo cacheLife
  }
}

export function ProfileEditForm({ author, onClose }: ProfileEditFormProps) {
  const router = useRouter();
  const toast = useToast();
  const { refreshUser } = useAuth();

  const [file, setFile] = useState<File | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  // Đổi key để xóa file đã chọn trong ô input (input file không điều khiển được bằng value).
  const [inputKey, setInputKey] = useState(0);
  // Giữ ảnh đã tải lên để lần lưu lại (ví dụ sau lỗi trùng username) không tải lại.
  const uploadedRef = useRef<{ file: File; id: string } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { username: author.username, bio: author.bio ?? "" },
  });

  const currentAvatar = author.avatar ?? null;

  function rejectFile(message: string) {
    setAvatarError(message);
    setFile(null);
    setInputKey((k) => k + 1);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] ?? null;
    setAvatarError(null);
    if (!picked) {
      setFile(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(picked.type)) {
      rejectFile("Chỉ nhận ảnh JPEG, PNG hoặc WebP.");
      return;
    }
    if (picked.size > MAX_SIZE_BYTES) {
      rejectFile("Ảnh lớn hơn 5 MB.");
      return;
    }
    setFile(picked);
    setRemoveAvatar(false);
  }

  async function submit(values: ProfileFormValues) {
    setServerError(null);

    const patch: UpdateProfileInput = {};
    if (values.username !== author.username) patch.username = values.username;
    const bio = values.bio === "" ? null : values.bio;
    if (bio !== (author.bio ?? null)) patch.bio = bio;

    if (file) {
      try {
        let imageId = uploadedRef.current?.file === file ? uploadedRef.current.id : null;
        if (!imageId) {
          const image = await uploadImage(file, `Ảnh đại diện của ${values.username}`);
          imageId = image.id;
          uploadedRef.current = { file, id: imageId };
        }
        patch.avatarId = imageId;
      } catch (err) {
        setAvatarError(getImageErrorMessage(err));
        return;
      }
    } else if (removeAvatar && author.avatarId) {
      patch.avatarId = null;
    }

    if (Object.keys(patch).length === 0) {
      toast("Không có thay đổi nào để lưu.");
      onClose();
      return;
    }

    try {
      await updateProfile(patch);
    } catch (err) {
      setServerError(getProfileErrorMessage(err));
      return;
    }

    await refreshUser();
    await syncPublicCache();
    router.refresh();
    toast("Đã cập nhật hồ sơ.");
    onClose();
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="mt-8 max-w-xl border border-border p-5">
      <p className="mb-5 font-mono text-[.68rem] tracking-[.18em] uppercase text-son">Sửa hồ sơ</p>

      <FieldGroup>
        <Field data-invalid={!!avatarError}>
          <FieldLabel htmlFor="profile-avatar">Ảnh đại diện</FieldLabel>
          <div className="flex items-center gap-4">
            {currentAvatar && !removeAvatar ? (
              <Image
                src={currentAvatar.url}
                alt={currentAvatar.alt}
                width={192}
                height={192}
                className="size-16 shrink-0 object-cover"
                style={{ filter: "grayscale(1)" }}
              />
            ) : (
              <span className="grid size-16 shrink-0 place-items-center bg-foreground font-serif text-[1.1rem] font-[560] text-background">
                {getAuthorInitials(author.username)}
              </span>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Input
                key={inputKey}
                id="profile-avatar"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isSubmitting}
                onChange={handleFileChange}
              />
              {currentAvatar && !file && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  disabled={isSubmitting}
                  onClick={() => setRemoveAvatar((v) => !v)}
                >
                  {removeAvatar ? "Giữ ảnh hiện tại" : "Gỡ ảnh hiện tại"}
                </Button>
              )}
            </div>
          </div>
          {file && <p className="text-sm text-muted-foreground">Đã chọn: {file.name}</p>}
          <FieldError errors={avatarError ? [{ message: avatarError }] : []} />
        </Field>

        <Field data-invalid={!!errors.username}>
          <FieldLabel htmlFor="profile-username">Username</FieldLabel>
          <Input
            id="profile-username"
            type="text"
            autoComplete="username"
            maxLength={30}
            disabled={isSubmitting}
            aria-invalid={!!errors.username}
            {...register("username")}
          />
          <FieldError errors={errors.username ? [errors.username] : []} />
        </Field>

        <Field data-invalid={!!errors.bio}>
          <FieldLabel htmlFor="profile-bio">Giới thiệu</FieldLabel>
          <Textarea
            id="profile-bio"
            rows={4}
            maxLength={500}
            placeholder="Vài dòng về bạn…"
            disabled={isSubmitting}
            aria-invalid={!!errors.bio}
            {...register("bio")}
          />
          <FieldError errors={errors.bio ? [errors.bio] : []} />
        </Field>

        {serverError && (
          <p role="alert" className="text-sm text-destructive">
            {serverError}
          </p>
        )}

        <div className="flex gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang lưu…" : "Lưu hồ sơ"}
          </Button>
          <Button type="button" variant="outline" disabled={isSubmitting} onClick={onClose}>
            Hủy
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
