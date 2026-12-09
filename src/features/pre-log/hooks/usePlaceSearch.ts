import { useEffect, useState } from "react";
import { loadKakaoMaps } from "@/lib/kakaoMaps";

type SearchState = {
  query: string;
  status: "idle" | "loading" | "success" | "error";
  places: kakao.maps.services.Place[];
};

export function usePlaceSearch(query: string, enabled: boolean) {
  const keyword = query.trim();
  const [state, setState] = useState<SearchState>({ query: "", status: "idle", places: [] });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!enabled || !keyword) return;

    let current = true;
    let searchTimeout: number | undefined;
    setState({ query: keyword, status: "loading", places: [] });
    const debounce = window.setTimeout(async () => {
      try {
        const maps = await loadKakaoMaps();
        if (!current) return;

        searchTimeout = window.setTimeout(() => {
          if (current) {
            current = false;
            setState({ query: keyword, status: "error", places: [] });
          }
        }, 15_000);

        new maps.services.Places().keywordSearch(keyword, (places, status) => {
          if (!current) return;
          window.clearTimeout(searchTimeout);
          current = false;
          if (status === maps.services.Status.OK) {
            setState({ query: keyword, status: "success", places });
          } else if (status === maps.services.Status.ZERO_RESULT) {
            setState({ query: keyword, status: "success", places: [] });
          } else {
            setState({ query: keyword, status: "error", places: [] });
          }
        });
      } catch {
        window.clearTimeout(searchTimeout);
        if (current) setState({ query: keyword, status: "error", places: [] });
      }
    }, 300);

    return () => {
      current = false;
      window.clearTimeout(debounce);
      window.clearTimeout(searchTimeout);
    };
  }, [keyword, enabled, retryCount]);

  const visible = enabled && keyword;
  const result = !visible
    ? { status: "idle" as const, places: [] }
    : state.query === keyword
      ? state
      : { status: "loading" as const, places: [] };

  return {
    ...result,
    retry: () => {
      setState({ query: keyword, status: "loading", places: [] });
      setRetryCount((count) => count + 1);
    },
  };
}
