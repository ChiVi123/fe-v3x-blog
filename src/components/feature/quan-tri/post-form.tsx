"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "~/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Textarea } from "~/components/ui/textarea";
import { type PostFormValues, postSchema } from "~/lib/post.schema";
import { getPostErrorMessage } from "~/lib/post-error";
import type { CategoryRow } from "~/types";

type PostFormProps = {
  categories: CategoryRow[];
  defaultValues?: PostFormValues;
  submitLabel: string;
  /** Ném lỗi (ApiError) nếu thất bại; form sẽ hiện thông báo tiếng Việt. */
  onSubmit: (values: PostFormValues) => Promise<void>;
};

const EMPTY_VALUES: PostFormValues = { title: "", content: "", categoryId: "" };

export function PostForm({ categories, defaultValues = EMPTY_VALUES, submitLabel, onSubmit }: PostFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues,
  });

  // Danh sách { [id]: tên } để SelectValue hiện tên chuyên mục thay vì id.
  const categoryItems = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  async function submit(values: PostFormValues) {
    setServerError(null);
    try {
      await onSubmit(values);
    } catch (err) {
      setServerError(getPostErrorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.title}>
          <FieldLabel htmlFor="post-title">Tiêu đề</FieldLabel>
          <Input
            id="post-title"
            type="text"
            maxLength={255}
            placeholder="Tiêu đề bài viết"
            aria-invalid={!!errors.title}
            {...register("title")}
          />
          <FieldError errors={errors.title ? [errors.title] : []} />
        </Field>

        <Field data-invalid={!!errors.categoryId}>
          <FieldLabel htmlFor="post-category">Chuyên mục</FieldLabel>
          <Controller
            name="categoryId"
            control={control}
            render={({ field }) => (
              <Select
                items={categoryItems}
                value={field.value || null}
                onValueChange={(value) => field.onChange(value ?? "")}
              >
                <SelectTrigger
                  id="post-category"
                  className="w-full"
                  aria-invalid={!!errors.categoryId}
                  onBlur={field.onBlur}
                >
                  <SelectValue placeholder="Chọn chuyên mục" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={errors.categoryId ? [errors.categoryId] : []} />
        </Field>

        <Field data-invalid={!!errors.content}>
          <FieldLabel htmlFor="post-content">Nội dung</FieldLabel>
          <Textarea
            id="post-content"
            rows={14}
            maxLength={50000}
            placeholder="Viết nội dung bài viết… (xuống dòng để tách đoạn)"
            aria-invalid={!!errors.content}
            {...register("content")}
          />
          <FieldError errors={errors.content ? [errors.content] : []} />
        </Field>

        {serverError && (
          <p role="alert" className="text-sm text-destructive">
            {serverError}
          </p>
        )}

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Đang lưu…" : submitLabel}
        </Button>
      </FieldGroup>
    </form>
  );
}
