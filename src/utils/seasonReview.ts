import type { YearlyChartEntry } from "../hooks/useSeasonOffData";
import { KILOGRAMS_PER_TON, KRW_TEN_THOUSAND_UNIT, WON_PER_EOK } from "../const/Units";
import formatWon from "./formatWon";

/** 퍼센트 환산 */
const PERCENT = 100;

export type SeasonMetric = "quantity" | "price";

/** 연도별 그래프에서 고르는 값 */
export const SEASON_METRIC_OPTIONS: { value: SeasonMetric; label: string }[] = [
  { value: "quantity", label: "거래량" },
  { value: "price", label: "평균 단가" },
];

/** 한 시즌의 거래량·금액·평균 단가 */
export type SeasonStat = {
  year: number;
  quantityKg: number;
  amountWon: number;
  avgPriceWon: number;
};

/** 순위를 말로 옮길 때 쓰는 표현 */
const RANK_WORDS: Record<SeasonMetric, { high: string; low: string }> = {
  quantity: { high: "많았습니다", low: "적었습니다" },
  price: { high: "비쌌습니다", low: "쌌습니다" },
};

export const metricValue = (stat: SeasonStat, metric: SeasonMetric): number =>
  metric === "quantity" ? stat.quantityKg : stat.avgPriceWon;

/** 거래가 없던 해는 단가를 낼 수 없으므로 뺀다 */
export const toSeasonStats = (entries: YearlyChartEntry[]): SeasonStat[] =>
  entries
    .filter((entry) => entry.totalQuantityKg > 0)
    .map(({ year, totalQuantityKg, totalAmountWon }) => ({
      year,
      quantityKg: totalQuantityKg,
      amountWon: totalAmountWon,
      avgPriceWon: totalAmountWon / totalQuantityKg,
    }));

const oneDecimal = (value: number): string =>
  value.toLocaleString("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** 1톤이 안 되면 "0.1톤" 대신 kg 으로 쓴다. 1kg 도 안 되는 거래는 0 으로 보이지 않게 소수까지 남긴다 */
export const formatWeight = (kg: number): string => {
  if (kg >= KILOGRAMS_PER_TON) return `${oneDecimal(kg / KILOGRAMS_PER_TON)}톤`;
  return kg > 0 && kg < 1 ? `${oneDecimal(kg)}kg` : `${Math.round(kg)}kg`;
};

/** 1억원이 안 되면 만원 단위로 쓴다 */
export const formatEok = (won: number): string =>
  won >= WON_PER_EOK
    ? `${oneDecimal(won / WON_PER_EOK)}억원`
    : `${Math.round(won / KRW_TEN_THOUSAND_UNIT).toLocaleString("ko-KR")}만원`;

export const formatMetric = (stat: SeasonStat, metric: SeasonMetric): string =>
  metric === "quantity" ? formatWeight(stat.quantityKg) : `${formatWon(stat.avgPriceWon)}원`;

/** 그 시즌이 전체 기록에서 몇 번째인지 말로 풀어 준다. 비교할 해가 없으면 null */
export const describeRank = (
  stats: SeasonStat[],
  year: number,
  metric: SeasonMetric,
): string | null => {
  const target = stats.find((stat) => stat.year === year);
  if (!target || stats.length < 2) return null;

  const value = metricValue(target, metric);
  const fromTop = stats.filter((stat) => metricValue(stat, metric) > value).length + 1;
  const fromBottom = stats.filter((stat) => metricValue(stat, metric) < value).length + 1;
  /** "14번 중 13번째로 많았다"보다 "2번째로 적었다"가 읽기 쉬워 가까운 쪽에서 센다 */
  const isHigh = fromTop <= fromBottom;
  const rank = isHigh ? fromTop : fromBottom;
  const word = RANK_WORDS[metric][isHigh ? "high" : "low"];
  return `${stats[0].year}년 이후 ${rank === 1 ? "가장" : `${rank}번째로`} ${word}.`;
};

/** 바로 앞 해보다 거래량이 얼마나 늘고 줄었는지 (%). 앞 해 기록이 없으면 null */
export const quantityChange = (stats: SeasonStat[], year: number): number | null => {
  const current = stats.find((stat) => stat.year === year);
  const previous = stats.find((stat) => stat.year === year - 1);
  return current && previous ? (current.quantityKg / previous.quantityKg - 1) * PERCENT : null;
};
