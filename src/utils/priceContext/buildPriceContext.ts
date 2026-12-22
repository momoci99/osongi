import * as d3 from "d3";
import { PRICE_CONTEXT } from "../../const/PriceContext";
import type {
  NormalRange,
  PriceContextManifest,
  PricePoint,
  ScopePriceContext,
} from "../../types/priceContext";

/** 하루·조합·등급 한 건 */
export type TradeRow = {
  date: string;
  region: string;
  union: string;
  gradeKey: string;
  quantityKg: number;
  unitPriceWon: number;
};

type Total = { quantity: number; amount: number };
/** 거래일 → 합계 */
type DailyTotals = Map<string, Total>;

const MS_PER_DAY = 86_400_000;

const yearOf = (date: string): number => Number(date.slice(0, 4));

const addTrade = (total: Total, quantity: number, amount: number): void => {
  total.quantity += quantity;
  total.amount += amount;
};

/** 범위 → 등급 → 거래일별 합계 */
const totalsByScope = (rows: TradeRow[]): Map<string, Map<string, DailyTotals>> => {
  const scopes = new Map<string, Map<string, DailyTotals>>();

  for (const row of rows) {
    if (row.quantityKg <= 0 || row.unitPriceWon <= 0) continue;
    for (const scope of [PRICE_CONTEXT.NATIONAL_KEY, row.region, row.union]) {
      const grades = scopes.get(scope) ?? new Map<string, DailyTotals>();
      const daily = grades.get(row.gradeKey) ?? new Map<string, Total>();
      const total = daily.get(row.date) ?? { quantity: 0, amount: 0 };
      addTrade(total, row.quantityKg, row.quantityKg * row.unitPriceWon);
      daily.set(row.date, total);
      grades.set(row.gradeKey, daily);
      scopes.set(scope, grades);
    }
  }
  return scopes;
};

/** 같은 월·일을 기준으로 앞뒤 며칠 안에 드는 거래인지 */
const isSamePeriod = (date: string, latestDate: string): boolean => {
  const anchor = Date.parse(`${date.slice(0, 4)}${latestDate.slice(4)}`);
  return (
    Math.abs(Date.parse(date) - anchor) <= PRICE_CONTEXT.WINDOW_DAYS * MS_PER_DAY
  );
};

/** 지난 시즌마다 같은 시기 평균 단가를 하나씩 구해 그 분포를 요약한다 */
const normalRange = (daily: DailyTotals, latestDate: string): NormalRange | null => {
  const byYear = new Map<number, Total>();

  for (const [date, { quantity, amount }] of daily) {
    const year = yearOf(date);
    if (year >= yearOf(latestDate) || !isSamePeriod(date, latestDate)) continue;
    const total = byYear.get(year) ?? { quantity: 0, amount: 0 };
    addTrade(total, quantity, amount);
    byYear.set(year, total);
  }
  if (byYear.size < PRICE_CONTEXT.MIN_NORMAL_YEARS) return null;

  const prices = [...byYear.values()].map((total) => total.amount / total.quantity);
  return {
    min: Math.round(d3.min(prices)!),
    median: Math.round(d3.median(prices)!),
    max: Math.round(d3.max(prices)!),
    years: prices.length,
  };
};

const seasonSeries = (daily: DailyTotals, year: number): PricePoint[] =>
  [...daily]
    .filter(([date]) => yearOf(date) === year)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([date, total]) => [date, Math.round(total.amount / total.quantity)]);

/** 거래 기록 전체에서 최신 공판일의 가격 맥락을 만든다. 거래가 없으면 null */
const buildPriceContext = (rows: TradeRow[]): PriceContextManifest | null => {
  const traded = rows.filter((row) => row.quantityKg > 0 && row.unitPriceWon > 0);
  const latestDate = d3.max(traded, (row) => row.date);
  if (!latestDate) return null;

  const year = yearOf(latestDate);
  const scopes: Record<string, ScopePriceContext> = {};

  for (const [scope, grades] of totalsByScope(traded)) {
    const context: ScopePriceContext = {};
    for (const [gradeKey, daily] of grades) {
      const series = seasonSeries(daily, year);
      if (series.length === 0) continue;
      context[gradeKey] = { series, normal: normalRange(daily, latestDate) };
    }
    if (Object.keys(context).length > 0) scopes[scope] = context;
  }

  return {
    latestDate,
    seasonStart: d3.min(traded.filter((row) => yearOf(row.date) === year), (row) => row.date)!,
    firstYear: yearOf(d3.min(traded, (row) => row.date)!),
    scopes,
  };
};

export default buildPriceContext;
