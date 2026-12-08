"use client";

import { useEffect } from "react";

/*
 * global-error thay thế cả root layout nên KHÔNG có globals.css, font hay theme của app.
 * Vì vậy dùng inline style với bảng màu giấy/mực/son của TẠP. và tự theo màu hệ điều hành
 * (prefers-color-scheme) bằng thẻ <style> bên dưới.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Mã định danh để đối chiếu với log phía server (chỉ có ở lỗi từ Server Component).
  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined;

  return (
    <html lang="vi">
      <body>
        <title>Có lỗi xảy ra — TẠP.</title>
        <main className="ge">
          <p className="ge-eyebrow">( lỗi — có gì đó trục trặc )</p>
          <h1 className="ge-title">
            Tạp chí vừa <em>vấp</em> một chút.
          </h1>
          <p className="ge-text">
            Có lỗi nghiêm trọng khi tải trang. Đôi khi chỉ là sự cố tạm thời, bạn thử tải lại nhé.
          </p>
          <div className="ge-actions">
            <button type="button" className="ge-btn ge-btn-primary" onClick={() => retry()}>
              Thử lại
            </button>
            <a className="ge-btn" href="/">
              Về trang chủ
            </a>
          </div>
          {digest && <p className="ge-digest">Mã lỗi: {digest}</p>}
        </main>
        <style>{`
          :root { --bg:#F5F1E8; --fg:#181410; --son:#C03B14; --muted:rgba(24,20,16,.6); }
          @media (prefers-color-scheme: dark) {
            :root { --bg:#151210; --fg:#EDE7DA; --son:#E86A38; --muted:rgba(237,231,218,.5); }
          }
          html, body { margin:0; background:var(--bg); color:var(--fg); }
          body { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
          .ge { min-height:100dvh; box-sizing:border-box; display:flex; flex-direction:column;
                justify-content:center; padding:clamp(2rem,8vw,6rem); max-width:1240px; margin:0 auto; }
          .ge-eyebrow { font-family: ui-monospace, Menlo, Consolas, monospace; font-size:.66rem;
                letter-spacing:.13em; text-transform:uppercase; color:var(--son); margin:0; }
          .ge-title { font-family: Georgia, "Times New Roman", serif; font-weight:400; line-height:1.04;
                letter-spacing:-.02em; font-size:clamp(2.4rem,7vw,5rem); max-width:16ch; margin:1.25rem 0 0; }
          .ge-title em { color:var(--son); }
          .ge-text { max-width:46ch; line-height:1.75; color:var(--muted); margin:2rem 0; }
          .ge-actions { display:flex; flex-wrap:wrap; gap:.8rem; }
          .ge-btn { display:inline-flex; align-items:center; cursor:pointer; text-decoration:none;
                font-family: ui-monospace, Menlo, Consolas, monospace; font-size:.7rem; letter-spacing:.12em;
                text-transform:uppercase; padding:.9rem 1.4rem; border:1px solid var(--fg);
                background:transparent; color:var(--fg); }
          .ge-btn:hover { background:var(--fg); color:var(--bg); }
          .ge-btn-primary { background:var(--fg); color:var(--bg); }
          .ge-btn-primary:hover { background:var(--son); border-color:var(--son); color:#fff; }
          .ge-digest { margin-top:2rem; font-family: ui-monospace, Menlo, Consolas, monospace;
                font-size:.64rem; letter-spacing:.08em; color:var(--muted); }
        `}</style>
      </body>
    </html>
  );
}
