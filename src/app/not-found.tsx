import type { Metadata } from "next";
import { NotFoundView } from "~/components/shared/not-found-view";

export const metadata: Metadata = {
  title: "Không tìm thấy trang",
};

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center">
      <NotFoundView />
    </main>
  );
}
