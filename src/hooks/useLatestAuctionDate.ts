import { useEffect, useState } from "react";

const DAILY_MANIFEST_URL = "/auction-stats/daily-manifest.json";

/**
 * 상단바에 표시할 최신 공판일.
 * 전체 데이터셋 로더에서 읽으면 어느 페이지에서든 13MB를 받게 되므로 일일 매니페스트만 읽는다.
 */
const useLatestAuctionDate = (): string | undefined => {
  const [latestDate, setLatestDate] = useState<string>();

  useEffect(function fetchLatestAuctionDate() {
    let cancelled = false;

    fetch(DAILY_MANIFEST_URL)
      .then((response) => response.json())
      .then((manifest: { latestDate?: string }) => {
        if (!cancelled) setLatestDate(manifest.latestDate);
      })
      .catch((cause) => console.error("최신 공판일 조회 실패:", cause));

    return () => {
      cancelled = true;
    };
  }, []);

  return latestDate;
};

export default useLatestAuctionDate;
