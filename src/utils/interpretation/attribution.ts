import { ATTRIBUTION_SAMPLES } from "../../const/Interpretation";
import { predictLogPrices } from "./runModel";
import type { ConditionedTrade, ConditionGroup, Contribution, TradeConditions, UsualPriceModel } from "./types";

/** 묶음마다 함께 바꿔 끼우는 조건 */
const GROUP_FIELDS: Record<ConditionGroup, (keyof TradeConditions)[]> = {
  season: ["seasonDay"],
  place: ["union", "region"],
  ownQuantity: ["logQuantity"],
  marketQuantity: ["gradeQuantityChange", "totalQuantityChange"],
  marketPrice: ["recentPrice", "recentPriceLong"],
  ownPrice: ["ownPriceGap", "ownPriceAge"],
};
const GROUPS = Object.keys(GROUP_FIELDS) as ConditionGroup[];
const COALITIONS = 1 << GROUPS.length;

const factorial = (value: number): number => (value <= 1 ? 1 : value * factorial(value - 1));
const countBits = (mask: number): number => GROUPS.filter((_, index) => mask & (1 << index)).length;

/** 켜진 묶음은 고른 거래에서, 나머지는 비교 거래에서 가져온다 */
const mixConditions = (target: TradeConditions, background: TradeConditions, mask: number): TradeConditions => {
  const mixed = { ...background, grade: target.grade };
  GROUPS.forEach((group, index) => {
    if (!(mask & (1 << index))) return;
    for (const field of GROUP_FIELDS[group]) Object.assign(mixed, { [field]: target[field] });
  });
  return mixed;
};

/** 목록 전체에서 고르게 뽑는다. 무작위가 아니라 늘 같은 결과가 나온다 */
export const sampleEvenly = <T>(items: T[], count: number): T[] =>
  items.length <= count ? items : Array.from({ length: count }, (_, i) => items[Math.floor(((i + 0.5) * items.length) / count)]);

/** 묶음을 켜고 끈 모든 조합의 평균값에서 섀플리 값을 구한다 */
export const toShapleyValues = (coalitionValues: number[]): Contribution[] =>
  GROUPS.map((group, index) => {
    let effect = 0;
    for (let mask = 0; mask < COALITIONS; mask += 1) {
      if (mask & (1 << index)) continue;
      const size = countBits(mask);
      const weight = (factorial(size) * factorial(GROUPS.length - size - 1)) / factorial(GROUPS.length);
      effect += weight * (coalitionValues[mask | (1 << index)] - coalitionValues[mask]);
    }
    return { group, effect };
  });

/**
 * 고른 거래의 통상 가격이 다른 시즌의 같은 등급과 왜 다른지 조건별로 나눈다.
 * 조건을 바꿔 끼운 표본 수만 개를 한 번에 돌리므로 여기서 GPU 가 쓸모 있다.
 */
export const explainUsualPrice = async (
  selected: ConditionedTrade[],
  others: ConditionedTrade[],
  model: UsualPriceModel,
  device?: "auto" | "cpu",
) => {
  const explained = [...selected].sort((a, b) => b.row.quantity - a.row.quantity).slice(0, ATTRIBUTION_SAMPLES.EXPLAINED);
  const background = sampleEvenly(others, ATTRIBUTION_SAMPLES.BACKGROUND);
  if (explained.length === 0 || background.length === 0) return null;

  const mixed: TradeConditions[] = [];
  for (const target of explained) {
    for (let mask = 0; mask < COALITIONS; mask += 1) {
      for (const other of background) mixed.push(mixConditions(target.conditions, other.conditions, mask));
    }
  }
  const { logPrices, run } = await predictLogPrices(mixed, model, device);

  const totalQuantity = explained.reduce((sum, { row }) => sum + row.quantity, 0);
  const coalitionValues = new Array<number>(COALITIONS).fill(0);
  logPrices.forEach((value, index) => {
    const target = Math.floor(index / (COALITIONS * background.length));
    const mask = Math.floor(index / background.length) % COALITIONS;
    coalitionValues[mask] += (value * explained[target].row.quantity) / totalQuantity / background.length;
  });
  return { contributions: toShapleyValues(coalitionValues), sampleCount: mixed.length, run };
};
