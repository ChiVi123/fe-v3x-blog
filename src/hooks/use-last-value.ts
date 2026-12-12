import { useState } from "react";

/**
 * Giữ lại giá trị khác null gần nhất. Dùng cho dialog: khi đóng (giá trị về null),
 * nội dung vẫn hiển thị đúng trong lúc hiệu ứng đóng chạy.
 */
export function useLastValue<T>(value: T | null): T | null {
  const [last, setLast] = useState<T | null>(value);

  if (value !== null && value !== last) {
    setLast(value);
  }

  return value ?? last;
}
