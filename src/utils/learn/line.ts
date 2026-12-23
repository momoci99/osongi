type Pair = readonly [number, number];

export type Line = { w: number; b: number };

/** 예측이 평균 얼마나 틀렸는지 */
export const meanMiss = (predict: (x: number) => number, pairs: readonly Pair[]): number =>
  pairs.reduce((sum, [x, y]) => sum + Math.abs(predict(x) - y), 0) / pairs.length;

/** 경사 하강법 한 걸음 */
export const descend = ({ w, b }: Line, pairs: readonly Pair[], learningRate: number): Line => {
  const count = pairs.length;
  let gradW = 0;
  let gradB = 0;
  for (const [x, y] of pairs) {
    const error = w * x + b - y;
    gradW += (2 * error * x) / count;
    gradB += (2 * error) / count;
  }
  return { w: w - learningRate * gradW, b: b - learningRate * gradB };
};

/** 가격 표기. 자료는 100만원 단위다 */
export const formatMillion = (value: number): string => `${Math.round(value * 100)}만원`;
