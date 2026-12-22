import { GradeKeyToKorean } from "../../../const/Common";

export type PriceDatum = { gradeKey: string; unitPriceWon: number };

const BASE_MARGIN = { top: 16, right: 16, left: 48 } as const;

/**
 * bottom margin 을 라벨 길이에 따라 계산합니다.
 */
export const computeBottomMargin = (data: PriceDatum[]): number => {
  const labels = data.map(
    (d) =>
      (GradeKeyToKorean as Record<string, string>)[d.gradeKey] ?? d.gradeKey,
  );
  const longest = labels.reduce((a, b) => (b.length > a.length ? b : a), "");
  return Math.min(70, 28 + Math.floor(longest.length / 4) * 10);
};

/**
 * 차트 margin 객체를 반환합니다.
 */
export const getMargin = (data: PriceDatum[]) => ({
  ...BASE_MARGIN,
  bottom: computeBottomMargin(data),
});
