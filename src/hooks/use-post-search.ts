import { useEffect, useState } from "react";
import { searchPosts } from "~/service/client/posts.service";
import type { PostRow } from "~/types";

const DEBOUNCE_MS = 300;
const RESULT_LIMIT = 8;

type PostSearchState = {
  results: PostRow[];
  isLoading: boolean;
  error: string | null;
};

const IDLE_STATE: PostSearchState = { results: [], isLoading: false, error: null };

/**
 * Tìm bài theo từ khóa: đợi người dùng ngừng gõ rồi mới gọi API,
 * và hủy request cũ khi từ khóa đổi. `enabled = false` thì xóa kết quả.
 */
export function usePostSearch(query: string, enabled: boolean): PostSearchState {
  const keyword = query.trim();
  const [state, setState] = useState<PostSearchState>(IDLE_STATE);

  useEffect(() => {
    if (!enabled || keyword === "") {
      setState(IDLE_STATE);
      return;
    }

    const controller = new AbortController();
    // Giữ kết quả cũ trong lúc chờ để danh sách không nháy.
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    const timer = setTimeout(() => {
      searchPosts(keyword, RESULT_LIMIT, controller.signal)
        .then(({ data }) => setState({ results: data, isLoading: false, error: null }))
        .catch(() => {
          if (controller.signal.aborted) return;
          setState({
            results: [],
            isLoading: false,
            error: "Không tìm được bài viết lúc này — thử lại sau.",
          });
        });
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [keyword, enabled]);

  return state;
}
