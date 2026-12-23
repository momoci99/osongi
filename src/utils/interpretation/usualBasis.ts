import koreanDate from "../koreanDate";
import { formatWeight } from "../seasonReview";
import { approximateWon } from "./approximateWon";
import type { DateSelection, Scope } from "./season";
import type { ConditionedTrade } from "./types";

/** 보통 가격을 계산할 때 넣은 값 하나 */
export type BasisItem = { label: string; value: string };

const PERCENT = 100;
/** 이보다 작은 물량은 소수 첫째 자리까지 적는다 (kg) */
const SMALL_QUANTITY_KG = 10;

export const formatQuantity = (quantity: number): string =>
  quantity < SMALL_QUANTITY_KG ? `${quantity.toFixed(1)}kg` : formatWeight(quantity);

export const formatPeriod = ({ start, end }: DateSelection): string =>
  start === end ? koreanDate(start) : `${koreanDate(start)} ~ ${koreanDate(end)}`;

const describePlace = (trades: ConditionedTrade[], { region, union }: Scope): string => {
  if (union) return union;
  const count = new Set(trades.map(({ row }) => row.union)).size;
  return `${region ?? "전국"}에서 거래한 조합 ${count}곳을 따로 계산해 평균`;
};

/** 로그 변화량을 "직전 거래일보다 30% 늘어남"으로 옮긴다 */
const describeMarketChange = (change: number | null): string | null => {
  if (change === null) return null;
  const percent = Math.round((Math.exp(change) - 1) * PERCENT);
  if (percent === 0) return "직전 거래일과 같음";
  if (percent >= PERCENT) return `직전 거래일의 ${Math.exp(change).toFixed(1)}배`;
  return `직전 거래일보다 ${Math.abs(percent)}% ${percent > 0 ? "늘어남" : "줄어듦"}`;
};

const describeRecentPrice = (trades: ConditionedTrade[]): string => {
  const prices = trades.flatMap(({ conditions }) => (conditions.recentPrice === null ? [] : [Math.exp(conditions.recentPrice)]));
  if (prices.length === 0) return "시즌 첫 거래일이라 없음 (지난 시즌들의 평균으로 대신)";
  const low = approximateWon(Math.min(...prices)).text;
  const high = approximateWon(Math.max(...prices)).text;
  return low === high ? low : `${low} ~ ${high}`;
};

/** 고른 거래의 보통 가격이 무엇을 넣어 나온 값인지 그대로 적는다 */
export const describeUsualBasis = (trades: ConditionedTrade[], scope: Scope, selection: DateSelection): BasisItem[] => {
  const isDay = selection.start === selection.end;
  const tradingDays = new Set(trades.map(({ row }) => row.date)).size;
  const quantity = trades.reduce((sum, { row }) => sum + row.quantity, 0);
  const change = isDay ? describeMarketChange(trades[0]?.conditions.gradeQuantityChange ?? null) : null;
  const own = isDay ? formatQuantity(quantity) : `${formatQuantity(quantity)} (날마다의 물량으로 계산)`;
  return [
    { label: "날짜", value: isDay ? formatPeriod(selection) : `${formatPeriod(selection)}, 거래일 ${tradingDays}일을 하루씩` },
    { label: "장소", value: describePlace(trades, scope) },
    { label: "물량", value: change ? `${own}, 전국 물량은 ${change}` : own },
    { label: "직전 거래일 전국 시세", value: describeRecentPrice(trades) },
  ];
};
