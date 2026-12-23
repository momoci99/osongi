import { median } from "d3";
import { REPORT_RULES } from "../../const/Interpretation";
import { addDays } from "../analysisQuery/rows";
import type { GradeRow } from "../analysisQuery/types";
import { isInScope, selectDays, toBandPercent, totalPrice } from "./season";
import type { DateSelection, Scope, SeasonDay } from "./season";

export type UsualFact = { price: number; ratio: number; low: number; high: number; verdict: "above" | "below" | "within" };
export type NormalFact = { price: number; ratio: number; seasons: number };
export type PreviousFact = { date: string; priceRatio: number; quantityRatio: number };
export type TrendFact = { first: SeasonDay; last: SeasonDay; highest: SeasonDay; lowest: SeasonDay };
export type BreadthFact = { total: number; up: number; down: number };
export type NationalFact = { price: number; ratio: number };

/** 문장으로 옮기기 전의 계산 결과. 해당 없는 항목은 null */
export type InterpretationFacts = {
  selection: DateSelection;
  tradingDays: number;
  records: number;
  price: number;
  quantity: number;
  usual: UsualFact;
  /** 열 번 중 여덟 번이 들어온 차이의 폭 (%) */
  bandPercent: number;
  normal: NormalFact | null;
  previous: PreviousFact | null;
  trend: TrendFact | null;
  breadth: BreadthFact | null;
  national: NationalFact | null;
};

type CollectFactsParams = {
  /** 같은 등급의 모든 시즌·모든 조합 */
  gradeRows: GradeRow[];
  days: SeasonDay[];
  year: number;
  scope: Scope;
  selection: DateSelection;
  spread: [number, number];
};

const compareToUsual = (days: SeasonDay[], price: number, quantity: number, [low, high]: [number, number]): UsualFact => {
  const usual = days.reduce((sum, day) => sum + day.usualPrice * day.quantity, 0) / quantity;
  const ratio = price / usual;
  const verdict = ratio > high ? "above" : ratio < low ? "below" : "within";
  return { price: usual, ratio, low: usual * low, high: usual * high, verdict };
};

/** 지난 시즌 같은 시기의 가운데값 */
const compareToNormal = (
  rows: GradeRow[],
  year: number,
  { start, end }: DateSelection,
  price: number,
): NormalFact | null => {
  const margin = start === end ? REPORT_RULES.NORMAL_WINDOW_DAYS : 0;
  const from = addDays(start, -margin).slice(5);
  const to = addDays(end, margin).slice(5);
  const byYear = new Map<number, GradeRow[]>();
  for (const row of rows) {
    if (row.year >= year || row.year < year - REPORT_RULES.NORMAL_SEASONS) continue;
    if (row.monthDay < from || row.monthDay > to) continue;
    byYear.set(row.year, [...(byYear.get(row.year) ?? []), row]);
  }
  if (byYear.size < REPORT_RULES.MIN_NORMAL_SEASONS) return null;
  const normal = median([...byYear.values()], (seasonRows) => totalPrice(seasonRows)?.price)!;
  return { price: normal, ratio: price / normal, seasons: byYear.size };
};

/** 그날 거래한 다른 조합들이 각자 직전 거래일보다 올랐는지 센다 */
const countBreadth = (seasonRows: GradeRow[], scope: Scope, date: string): BreadthFact | null => {
  const breadth = { total: 0, up: 0, down: 0 };
  const today = seasonRows.filter((row) => row.date === date && row.union !== scope.union);
  for (const row of today) {
    const previous = seasonRows
      .filter((other) => other.union === row.union && other.date < date)
      .reduce<GradeRow | null>((latest, other) => (!latest || other.date > latest.date ? other : latest), null);
    if (!previous) continue;
    const change = row.unitPrice / previous.unitPrice - 1;
    breadth.total += 1;
    if (change > REPORT_RULES.FLAT_CHANGE) breadth.up += 1;
    else if (change < -REPORT_RULES.FLAT_CHANGE) breadth.down += 1;
  }
  return breadth.total > 0 ? breadth : null;
};

const describeTrend = (days: SeasonDay[]): TrendFact => ({
  first: days[0],
  last: days[days.length - 1],
  highest: days.reduce((best, day) => (day.price > best.price ? day : best)),
  lowest: days.reduce((best, day) => (day.price < best.price ? day : best)),
});

const comparePrevious = (days: SeasonDay[], day: SeasonDay): PreviousFact | null => {
  const previous = days[days.indexOf(day) - 1];
  return previous
    ? { date: previous.date, priceRatio: day.price / previous.price, quantityRatio: day.quantity / previous.quantity }
    : null;
};

/** 고른 기간에 대해 말할 수 있는 사실을 모은다 */
export const collectFacts = ({ gradeRows, days, year, scope, selection, spread }: CollectFactsParams): InterpretationFacts | null => {
  const picked = selectDays(days, selection);
  if (picked.length === 0) return null;

  const scopeRows = gradeRows.filter((row) => isInScope(row, scope));
  const seasonRows = gradeRows.filter((row) => row.year === year);
  const inRange = (row: GradeRow) => row.date >= selection.start && row.date <= selection.end;
  const totals = totalPrice(scopeRows.filter(inRange))!;
  const { price, quantity, records } = totals;
  const isDay = picked.length === 1;
  const isNational = !scope.region && !scope.union;
  const national = isNational || isDay ? null : totalPrice(seasonRows.filter(inRange));

  return {
    selection,
    tradingDays: picked.length,
    records,
    price,
    quantity,
    usual: compareToUsual(picked, price, quantity, spread),
    bandPercent: toBandPercent(spread),
    normal: compareToNormal(scopeRows, year, selection, price),
    previous: isDay ? comparePrevious(days, picked[0]) : null,
    trend: isDay ? null : describeTrend(picked),
    breadth: isDay ? countBreadth(seasonRows, scope, picked[0].date) : null,
    national: national ? { price: national.price, ratio: price / national.price } : null,
  };
};

/** 바로 볼 만한 날 */
export const findNotableDays = (days: SeasonDay[]) => {
  if (days.length === 0) return null;
  const gap = (day: SeasonDay) => Math.abs(Math.log(day.price / day.usualPrice));
  const move = (index: number) => (index === 0 ? 0 : Math.abs(Math.log(days[index].price / days[index - 1].price)));
  const movedMost = days.reduce((best, _, index) => (move(index) > move(best) ? index : best), 0);
  return {
    highest: describeTrend(days).highest.date,
    mostUnusual: days.reduce((best, day) => (gap(day) > gap(best) ? day : best)).date,
    movedMost: days[movedMost].date,
  };
};

