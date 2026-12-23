export type PairValues = { none: number; price: number; place: number; both: number };

/** 입력이 둘일 때의 섀플리 값. 먼저 넣을 때와 나중에 넣을 때의 몫을 평균 낸다 */
export const splitPair = ({ none, price, place, both }: PairValues) => ({
  price: (price - none + (both - place)) / 2,
  place: (place - none + (both - price)) / 2,
});
