import { FEATURE_RULES } from "../../const/Interpretation";
import { MS_PER_DAY } from "../../const/Analysis";
import type { GradeRow } from "../analysisQuery/types";
import type { ConditionedTrade } from "./types";

type Total = { amount: number; quantity: number };
type MarketDay = {
  quantityChange: number | null;
  recentPrice: number | null;
  recentPriceLong: number | null;
};

const toTime = (date: string): number => Date.parse(`${date}T00:00:00Z`);

/** 9월 1일부터 센 날짜 */
const toSeasonDay = (date: string): number =>
  Math.round((toTime(date) - toTime(`${date.slice(0, 4)}-${FEATURE_RULES.SEASON_ORIGIN}`)) / MS_PER_DAY);

/** 거래일별 합계를 (시즌, 묶음) 단위로 모은다 */
const collectTotals = (rows: GradeRow[], keyOf: (row: GradeRow) => string) => {
  const groups = new Map<string, Map<string, Total>>();
  for (const row of rows) {
    const key = `${row.year}|${keyOf(row)}`;
    const days = groups.get(key) ?? new Map<string, Total>();
    const total = days.get(row.date) ?? { amount: 0, quantity: 0 };
    total.amount += row.amount;
    total.quantity += row.quantity;
    days.set(row.date, total);
    groups.set(key, days);
  }
  return groups;
};

/** 직전 거래일들의 수량 가중 평균 로그 단가. 그날은 넣지 않는다 */
const recentLogPrice = (totals: Total[], index: number, count: number): number | null => {
  const previous = totals.slice(Math.max(0, index - count), index);
  if (previous.length === 0) return null;
  const amount = previous.reduce((sum, day) => sum + day.amount, 0);
  const quantity = previous.reduce((sum, day) => sum + day.quantity, 0);
  return Math.log(amount / quantity);
};

/** 거래일마다 직전 거래일과 견준 시장 상황 */
const describeMarketDays = (groups: Map<string, Map<string, Total>>): Map<string, MarketDay> => {
  const result = new Map<string, MarketDay>();
  for (const [key, days] of groups) {
    const dates = [...days.keys()].sort();
    const totals = dates.map((date) => days.get(date)!);
    dates.forEach((date, index) => {
      result.set(`${key}|${date}`, {
        quantityChange: index === 0 ? null : Math.log(totals[index].quantity / totals[index - 1].quantity),
        recentPrice: recentLogPrice(totals, index, FEATURE_RULES.RECENT_DAYS.SHORT),
        recentPriceLong: recentLogPrice(totals, index, FEATURE_RULES.RECENT_DAYS.LONG),
      });
    });
  }
  return result;
};

/** 거래마다 같은 시즌, 같은 조합·등급의 직전 거래를 찾는다 */
const findPreviousTrades = (rows: GradeRow[]): Map<GradeRow, GradeRow> => {
  const latest = new Map<string, GradeRow>();
  const previous = new Map<GradeRow, GradeRow>();
  for (const row of [...rows].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))) {
    const key = `${row.year}|${row.union}|${row.grade}`;
    const before = latest.get(key);
    if (before) previous.set(row, before);
    latest.set(key, row);
  }
  return previous;
};

/** 모든 거래에 모델이 보는 조건을 붙인다. 전국 시세가 필요하므로 전체 행을 넘겨야 한다 */
export const attachConditions = (rows: GradeRow[]): ConditionedTrade[] => {
  const byGrade = describeMarketDays(collectTotals(rows, (row) => row.grade));
  const overall = describeMarketDays(collectTotals(rows, () => "all"));

  const previousTrades = findPreviousTrades(rows);

  return rows.map((row) => {
    const own = previousTrades.get(row);
    const market = byGrade.get(`${row.year}|${row.grade}|${row.date}`)!;
    return {
      row,
      conditions: {
        grade: row.grade,
        seasonDay: toSeasonDay(row.date),
        union: row.union,
        region: row.region,
        logQuantity: Math.log(row.quantity),
        gradeQuantityChange: market.quantityChange,
        totalQuantityChange: overall.get(`${row.year}|all|${row.date}`)!.quantityChange,
        recentPrice: market.recentPrice,
        recentPriceLong: market.recentPriceLong,
        ownPriceGap: own && market.recentPrice !== null ? Math.log(own.unitPrice) - market.recentPrice : null,
        ownPriceAge: own ? toSeasonDay(row.date) - toSeasonDay(own.date) : null,
      },
    };
  });
};
