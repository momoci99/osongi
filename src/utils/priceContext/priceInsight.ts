import { PRICE_INSIGHT } from "../../const/PriceContext";
import type {
  NormalRange,
  PricePoint,
  ScopePriceContext,
} from "../../types/priceContext";
import type { DayComparison, GradeRow } from "../dashboardScope/types";

/** 퍼센트 환산 */
const PERCENT = 100;

/** 같은 등급이 마지막으로 거래된 날과의 비교 */
export type PreviousTrade = {
  date: string;
  changePercent: number;
};

/** 오늘 한 등급의 시세와 그 맥락 */
export type GradeInsight = {
  gradeKey: string;
  quantityKg: number;
  unitPriceWon: number;
  series: PricePoint[];
  previous: PreviousTrade | null;
  normal: NormalRange | null;
};

type BuildInsightsParams = {
  rows: GradeRow[];
  latestDate: string;
  /** 매니페스트가 아직 없거나 날짜가 다르면 null */
  context: ScopePriceContext | null;
  /** 맥락이 없을 때 쓰는 전일 대비 */
  dayComparison: DayComparison;
};

/** 어제 거래가 없던 등급도 비교할 수 있게, 등급마다 자기 직전 거래일을 찾는다 */
export const previousFromSeries = (
  series: PricePoint[],
  price: number,
  latestDate: string,
): PreviousTrade | null => {
  const previous = series.filter(([date]) => date < latestDate).at(-1);
  if (!previous) return null;
  const [date, previousPrice] = previous;
  return { date, changePercent: (price / previousPrice - 1) * PERCENT };
};

const previousFromDay = (
  comparison: DayComparison,
  gradeKey: string,
): PreviousTrade | null => {
  const change = comparison?.gradeChanges.find((item) => item.gradeKey === gradeKey);
  return comparison && change
    ? { date: comparison.previousDate, changePercent: change.changePercent }
    : null;
};

export const buildGradeInsights = ({
  rows,
  latestDate,
  context,
  dayComparison,
}: BuildInsightsParams): GradeInsight[] =>
  rows
    .filter((row) => row.quantityKg > 0 && row.unitPriceWon > 0)
    .map((row) => {
      const grade = context?.[row.gradeKey];
      return {
        ...row,
        series: grade?.series ?? [],
        previous: grade
          ? previousFromSeries(grade.series, row.unitPriceWon, latestDate)
          : previousFromDay(dayComparison, row.gradeKey),
        normal: grade?.normal ?? null,
      };
    });

/** "2026-10-08" → "10/8" */
export const shortDate = (date: string): string =>
  `${Number(date.slice(5, 7))}/${Number(date.slice(8, 10))}`;

const previousSentence = ({ date, changePercent }: PreviousTrade): string => {
  const base = `직전 거래(${shortDate(date)})`;
  if (Math.abs(changePercent) < PRICE_INSIGHT.FLAT_CHANGE_PERCENT) {
    return `${base}와 비슷합니다.`;
  }
  const amount = `${Math.abs(changePercent).toFixed(1)}%`;
  return `${base}보다 ${amount} ${changePercent > 0 ? "올랐습니다." : "내렸습니다."}`;
};

const normalSentence = (price: number, { median }: NormalRange): string => {
  const ratio = price / median;
  if (ratio >= PRICE_INSIGHT.MULTIPLE_FROM) {
    return `예년 이맘때의 ${ratio.toFixed(1)}배입니다.`;
  }
  const difference = Math.round((ratio - 1) * PERCENT);
  if (Math.abs(difference) <= PRICE_INSIGHT.SIMILAR_NORMAL_PERCENT) {
    return "예년 이맘때와 비슷합니다.";
  }
  return `예년 이맘때보다 ${Math.abs(difference)}% ${difference > 0 ? "높습니다." : "낮습니다."}`;
};

/** 오늘 시세가 어느 정도인지 말로 풀어 준다. 비교할 기록이 없는 문장은 뺀다 */
export const describeInsight = ({
  unitPriceWon,
  previous,
  normal,
}: GradeInsight): string[] => [
  ...(previous ? [previousSentence(previous)] : []),
  ...(normal ? [normalSentence(unitPriceWon, normal)] : []),
];
