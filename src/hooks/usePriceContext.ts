import { useEffect, useState } from "react";
import { PRICE_CONTEXT } from "../const/PriceContext";
import type { PriceContextManifest } from "../types/priceContext";

/**
 * 시즌 추이·예년 범위 매니페스트.
 * 오늘 시세는 이것 없이도 보여야 하므로, 받는 중이거나 실패하면 null 로 둔다.
 * 최신 공판일이 바뀌면(새로고침) 다시 받고, 날짜가 어긋난 매니페스트는 쓰지 않는다.
 */
const usePriceContext = (
  latestDate: string | undefined,
): PriceContextManifest | null => {
  const [manifest, setManifest] = useState<PriceContextManifest | null>(null);

  useEffect(
    function fetchPriceContext() {
      if (!latestDate) return;
      let cancelled = false;

      fetch(PRICE_CONTEXT.PUBLIC_PATH)
        .then((response) => {
          if (!response.ok) throw new Error(`응답 오류: ${response.status}`);
          return response.json() as Promise<PriceContextManifest>;
        })
        .then((data) => {
          if (!cancelled) setManifest(data);
        })
        .catch((cause) => console.error("가격 맥락 조회 실패:", cause));

      return () => {
        cancelled = true;
      };
    },
    [latestDate],
  );

  return manifest?.latestDate === latestDate ? manifest : null;
};

export default usePriceContext;
