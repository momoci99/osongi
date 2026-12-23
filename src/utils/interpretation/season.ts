import { REPORT_RULES } from "../../const/Interpretation";
import type { GradeRow } from "../analysisQuery/types";
import type { ConditionedTrade, ModelManifest, SpreadKey } from "./types";

/** 보는 범위. 둘 다 비면 전국 */
export type Scope = { region: string | null; union: string | null };

/** 고른 기간. 하루면 두 날짜가 같다 */
export type DateSelection = { start: string; end: string };

/** 차트의 하루 */
export type SeasonDay = {
  date: string;
  /** 수량 가중 평균 단가 (원/kg) */
  price: number;
  quantity: number;
  /** 모델이 본 통상 가격 (원/kg) */
  usualPrice: number;
  /** 통상 범위를 벗어난 날 */
  unusual: boolean;
};

export type PriceTotals = { price: number; quantity: number; records: number };

export const isInScope = (row: GradeRow, { region, union }: Scope): boolean =>
  union ? row.union === union : !region || row.region === region;

/** 수량 가중 평균 단가와 물량 */
export const totalPrice = (rows: GradeRow[]): PriceTotals | null => {
  if (rows.length === 0) return null;
  let amount = 0;
  let quantity = 0;
  for (const row of rows) {
    amount += row.amount;
    quantity += row.quantity;
  }
  return { price: amount / quantity, quantity, records: rows.length };
};

/** 범위에 맞는 통상 범위. 지역은 조합 수가 적어 더 넓은 조합용을 쓴다 */
export const pickSpread = (manifest: ModelManifest, scope: Scope, tradingDays: number): [number, number] => {
  const place = scope.region || scope.union ? "union" : "national";
  const span = tradingDays >= REPORT_RULES.RANGE_BAND_DAYS ? "range" : "day";
  return manifest.spread[`${place}.${span}` as SpreadKey];
};

/** 통상 범위의 폭을 퍼센트 하나로 줄인다. 위아래가 다르면 넓은 쪽을 쓴다 */
export const toBandPercent = ([low, high]: [number, number]): number => Math.round(Math.max(1 - low, high - 1) * 100);

/** 시즌의 하루하루를 실제 가격과 통상 가격으로 묶는다 */
export const buildSeasonDays = (
  trades: ConditionedTrade[],
  logPrices: Float64Array,
  [low, high]: [number, number],
): SeasonDay[] => {
  const days = new Map<string, { amount: number; quantity: number; usualAmount: number }>();
  trades.forEach(({ row }, index) => {
    const day = days.get(row.date) ?? { amount: 0, quantity: 0, usualAmount: 0 };
    day.amount += row.amount;
    day.quantity += row.quantity;
    day.usualAmount += row.quantity * Math.exp(logPrices[index]);
    days.set(row.date, day);
  });
  return [...days.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, { amount, quantity, usualAmount }]) => {
      const ratio = amount / usualAmount;
      return {
        date,
        price: amount / quantity,
        quantity,
        usualPrice: usualAmount / quantity,
        unusual: ratio < low || ratio > high,
      };
    });
};

/** 크게 차이 난 날이 너무 많아 통상 가격을 믿기 어려운 시즌인지 */
export const isPoorFit = (days: SeasonDay[]): boolean =>
  days.length >= REPORT_RULES.POOR_FIT_MIN_DAYS &&
  days.filter(({ unusual }) => unusual).length / days.length > REPORT_RULES.POOR_FIT_SHARE;

/** 고른 기간의 날들 */
export const selectDays = (days: SeasonDay[], { start, end }: DateSelection): SeasonDay[] =>
  days.filter(({ date }) => date >= start && date <= end);
