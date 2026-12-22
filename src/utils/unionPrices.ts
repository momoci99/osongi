import { PRICE_INSIGHT } from "../const/PriceContext";
import type { PriceContextManifest } from "../types/priceContext";
import type { UnionGrades } from "./dashboardScope";
import formatWon from "./formatWon";
import { previousFromSeries, type PreviousTrade } from "./priceContext/priceInsight";

/** 한 등급의 조합별 단가 */
export type UnionPrice = {
  union: string;
  region: UnionGrades["region"];
  quantityKg: number;
  unitPriceWon: number;
  /** 거래량이 적어 높고 낮음을 말하기 어려운 단가 */
  isLowVolume: boolean;
  previous: PreviousTrade | null;
};

type BuildUnionPricesParams = {
  peers: UnionGrades[];
  gradeKey: string;
  latestDate: string;
  context: PriceContextManifest | null;
};

/** 고른 등급이 거래된 조합을 단가가 높은 순서로 늘어놓는다 */
export const buildUnionPrices = ({
  peers,
  gradeKey,
  latestDate,
  context,
}: BuildUnionPricesParams): UnionPrice[] =>
  peers
    .flatMap(({ union, region, rows }) => {
      const row = rows.find((item) => item.gradeKey === gradeKey);
      if (!row || row.quantityKg <= 0 || row.unitPriceWon <= 0) return [];
      const { quantityKg, unitPriceWon } = row;
      const series = context?.scopes[union]?.[gradeKey]?.series ?? [];
      return [
        {
          union,
          region,
          quantityKg,
          unitPriceWon,
          isLowVolume: quantityKg < PRICE_INSIGHT.LOW_VOLUME_KG,
          previous: previousFromSeries(series, unitPriceWon, latestDate),
        },
      ];
    })
    .sort((left, right) => right.unitPriceWon - left.unitPriceWon);

/** 거래량으로 가중한 평균 단가. 위쪽 큰 숫자와 같은 방식이다 */
export const averagePrice = (prices: UnionPrice[]): number => {
  let amount = 0;
  let quantity = 0;
  for (const { quantityKg, unitPriceWon } of prices) {
    amount += quantityKg * unitPriceWon;
    quantity += quantityKg;
  }
  return quantity > 0 ? amount / quantity : 0;
};

/**
 * 가장 높은 곳과 낮은 곳을 말로 풀어 준다. 단가가 높은 순서로 받는다.
 * 1kg도 안 되는 거래가 최고가인 날이 잦아, 그런 조합은 빼고 견준다.
 */
export const describeUnionSpread = (prices: UnionPrice[]): string => {
  const reliable = prices.filter(({ isLowVolume }) => !isLowVolume);
  const highest = reliable[0];
  const lowest = reliable.at(-1);
  if (!highest || !lowest || reliable.length < 2) {
    return "거래량이 적은 곳이 많아 높고 낮음을 견주기 어렵습니다.";
  }

  const scope =
    reliable.length < prices.length ? `${PRICE_INSIGHT.LOW_VOLUME_KG}kg 이상 거래된 곳 가운데 ` : "";
  const gap = formatWon(highest.unitPriceWon - lowest.unitPriceWon);
  if (gap === "0") return `${scope}단가가 모두 같습니다.`;
  return `${scope}가장 높은 곳은 ${highest.union}, 가장 낮은 곳은 ${lowest.union}입니다. 1kg에 ${gap}원 차이 납니다.`;
};
