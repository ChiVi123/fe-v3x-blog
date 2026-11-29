"use client";

import { useState } from "react";
import Image from "~/components/shared/image";
import { Button } from "~/components/ui/button";
import { Field, FieldError, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { getImageErrorMessage } from "~/lib/post-error";
import type { ManagedPost } from "~/types";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALT_MAX = 255;

type PostThumbnailFieldProps = {
  thumbnail: ManagedPost["thumbnail"];
  /** Ném lỗi nếu thất bại; component sẽ hiện thông báo tiếng Việt. */
  onUpload: (file: File, alt: string) => Promise<void>;
};

/* Cùng giới hạn với ImageController ở BE (JPEG/PNG/WebP, tối đa 5 MB, alt tối đa 255 ký tự). */
function validate(file: File | null, alt: string): string | null {
  if (!file) return "Vui lòng chọn một ảnh.";
  if (!ALLOWED_TYPES.includes(file.type)) return "Chỉ nhận ảnh JPEG, PNG hoặc WebP.";
  if (file.size > MAX_SIZE_BYTES) return "Ảnh lớn hơn 5 MB.";
  if (alt.trim().length === 0) return "Vui lòng nhập mô tả ảnh.";
  if (alt.trim().length > ALT_MAX) return `Mô tả ảnh tối đa ${ALT_MAX} ký tự.`;
  return null;
}

export function PostThumbnailField({ thumbnail, onUpload }: PostThumbnailFieldProps) {
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  // Đổi key để xóa file đã chọn trong ô input (input file không điều khiển được bằng value).
  const [inputKey, setInputKey] = useState(0);

  async function handleUpload() {
    const invalid = validate(file, alt);
    if (invalid || !file) {
      setError(invalid);
      return;
    }

    setError(null);
    setIsUploading(true);
    try {
      await onUpload(file, alt.trim());
      setFile(null);
      setAlt("");
      setInputKey((k) => k + 1);
    } catch (err) {
      setError(getImageErrorMessage(err));
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <section>
      <p className="mb-2 font-mono text-[.6rem] tracking-widest uppercase text-muted-foreground">Ảnh đại diện</p>

      {thumbnail ? (
        <Image
          src={thumbnail.url}
          alt={thumbnail.alt}
          width={600}
          height={400}
          className="aspect-3/2 w-full max-w-sm border border-border object-cover"
        />
      ) : (
        <p className="border border-dashed border-border p-6 text-sm text-muted-foreground">
          Chưa có ảnh đại diện. Bài cần có ảnh trước khi xuất bản.
        </p>
      )}

      <div className="mt-4 flex max-w-sm flex-col gap-4">
        <Field data-invalid={!!error}>
          <FieldLabel htmlFor="thumbnail-file">{thumbnail ? "Chọn ảnh thay thế" : "Chọn ảnh"}</FieldLabel>
          <Input
            key={inputKey}
            id="thumbnail-file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={isUploading}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </Field>

        <Field data-invalid={!!error}>
          <FieldLabel htmlFor="thumbnail-alt">Mô tả ảnh (alt)</FieldLabel>
          <Input
            id="thumbnail-alt"
            type="text"
            maxLength={ALT_MAX}
            placeholder="Mô tả ngắn nội dung ảnh"
            value={alt}
            disabled={isUploading}
            onChange={(e) => setAlt(e.target.value)}
          />
          <FieldError errors={error ? [{ message: error }] : []} />
        </Field>

        <Button type="button" variant="outline" disabled={isUploading} onClick={handleUpload}>
          {isUploading ? "Đang tải lên…" : thumbnail ? "Thay ảnh" : "Tải ảnh lên"}
        </Button>
      </div>
    </section>
  );
}
