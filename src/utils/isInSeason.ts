import { AUCTION_SEASON } from "../const/Numbers";

/** 최신 데이터가 7일 이내이면 시즌 중. ?season=on|off 로 강제 가능 */
const isInSeason = (latestDate: string): boolean => {
  const params = new URLSearchParams(window.location.search);
  const override = params.get("season");
  if (override === "on") return true;
  if (override === "off") return false;

  const latest = new Date(latestDate);
  const now = new Date();
  const diffMs = now.getTime() - latest.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays <= 7;
};

/**
 * 다음 공판 시즌 시작(9월 1일)까지 남은 일수를 반환합니다.
 * 공판 기간(9~11월)이면 0을 반환합니다.
 */
export const daysUntilNextSeason = (today: Date): number => {
  const normalizedToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  const seasonStartThisYear = new Date(
    normalizedToday.getFullYear(),
    AUCTION_SEASON.START_MONTH - 1,
    1,
  );
  const seasonEndThisYear = new Date(
    normalizedToday.getFullYear(),
    AUCTION_SEASON.END_MONTH,
    0,
  );

  if (
    normalizedToday >= seasonStartThisYear &&
    normalizedToday <= seasonEndThisYear
  ) {
    return 0;
  }

  const nextSeasonStart =
    normalizedToday < seasonStartThisYear
      ? seasonStartThisYear
      : new Date(
          normalizedToday.getFullYear() + 1,
          AUCTION_SEASON.START_MONTH - 1,
          1,
        );

  const diffMs = nextSeasonStart.getTime() - normalizedToday.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

export default isInSeason;
