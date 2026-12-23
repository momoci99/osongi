import { PRICE_PAIRS } from "../../../const/LearnData";
import { formatMillion } from "../../../utils/learn/line";
import type { LearnAxis, LearnPoint } from "../LearnChart/useDrawLearnChart";

/** 1장과 2장이 함께 쓰는 직전 가격 → 그날 가격 자료 */
export const PRICE_POINTS: LearnPoint[] = PRICE_PAIRS.map(([x, y]) => ({ x, y }));

export const PRICE_AXIS: LearnAxis = {
  xDomain: [0.6, 1.7],
  yDomain: [0.4, 1.8],
  xTicks: [0.75, 1, 1.25, 1.5].map((value) => ({ value, label: formatMillion(value) })),
  yTicks: [0.5, 1, 1.5],
  xLabel: "직전 가격",
};
