import { FEATURE_RULES } from "../../const/Interpretation";
import type { TradeConditions, UsualPriceModel } from "./types";

/** 조건 → 신경망 입력. 순서는 ml/features.py 의 encode 와 같다 */
export const encodeConditions = (trades: TradeConditions[], { manifest, stats }: UsualPriceModel) => {
  const { inputSize, grades, unions, regions } = manifest;
  const gradeIndex = new Map(grades.map((name, index) => [name, index]));
  const unionIndex = new Map(unions.map((name, index) => [name, index]));
  const regionIndex = new Map(regions.map((name, index) => [name, index]));
  const inputs = new Float32Array(trades.length * inputSize);
  /** 신경망은 직전 전국 시세와의 차이를 맞히므로, 이 값을 더해야 로그 단가가 된다 */
  const base = new Float64Array(trades.length);

  const dayAt = grades.length;
  const unionAt = dayAt + 2;
  const regionAt = unionAt + unions.length;
  const quantityAt = regionAt + regions.length;
  const priceAt = quantityAt + 3;
  const ownPriceAt = priceAt + 3;

  trades.forEach((trade, row) => {
    const offset = row * inputSize;
    const grade = gradeIndex.get(trade.grade)!;
    const union = unionIndex.get(trade.union);
    const region = regionIndex.get(trade.region);
    const day = (trade.seasonDay - FEATURE_RULES.DAY_CENTER) / FEATURE_RULES.DAY_SCALE;
    const gradePrice = stats.gradePrice[grade];

    inputs[offset + grade] = 1;
    inputs[offset + dayAt] = day;
    inputs[offset + dayAt + 1] = day * day;
    /** 처음 보는 조합은 지역만으로 판단한다 */
    if (union !== undefined) inputs[offset + unionAt + union] = 1;
    if (region !== undefined) inputs[offset + regionAt + region] = 1;
    inputs[offset + quantityAt] = (trade.logQuantity - stats.ownQuantity[0]) / stats.ownQuantity[1];
    inputs[offset + quantityAt + 1] = trade.gradeQuantityChange ?? 0;
    inputs[offset + quantityAt + 2] = trade.totalQuantityChange ?? 0;

    const age = trade.ownPriceAge ?? FEATURE_RULES.OWN_AGE_LIMIT;
    inputs[offset + ownPriceAt] = trade.ownPriceGap ?? 0;
    inputs[offset + ownPriceAt + 1] = Math.min(age, FEATURE_RULES.OWN_AGE_LIMIT) / FEATURE_RULES.OWN_AGE_LIMIT;
    inputs[offset + ownPriceAt + 2] = trade.ownPriceGap === null ? 1 : 0;

    if (trade.recentPrice === null) {
      inputs[offset + priceAt + 2] = 1;
      base[row] = gradePrice;
      return;
    }
    inputs[offset + priceAt] = trade.recentPrice - gradePrice;
    inputs[offset + priceAt + 1] = (trade.recentPriceLong ?? trade.recentPrice) - trade.recentPrice;
    base[row] = trade.recentPrice;
  });

  return { inputs, base };
};
