import { ADAM, SEASON_NET } from "../../const/Learn";

type Pair = readonly [number, number];

/** 은닉층이 하나인 신경망. params 는 노드마다 [입력 가중치, 편향, 출력 가중치], 끝에 출력 편향 */
export type SeasonNet = {
  size: number;
  params: number[];
  momentum: number[];
  variance: number[];
  step: number;
};

const RANDOM = { MULTIPLIER: 16807, MODULUS: 2147483647 } as const;

/** 씨앗이 같으면 늘 같은 수가 나오는 난수 */
const createRandom = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * RANDOM.MULTIPLIER) % RANDOM.MODULUS;
    return state / RANDOM.MODULUS;
  };
};

const toInput = (day: number): number => (day - SEASON_NET.DAY_CENTER) / SEASON_NET.DAY_SCALE;

/** 꺾이는 지점이 시즌 안에 고루 퍼지도록 시작값을 뽑는다 */
export const createNet = (size: number, seed: number): SeasonNet => {
  const random = createRandom(seed);
  const params: number[] = [];
  for (let node = 0; node < size; node += 1) {
    const weight = (random() < 0.5 ? -1 : 1) * (1 + random() * 2);
    params.push(weight, -weight * (random() * 2.4 - 1.2), random() - 0.5);
  }
  params.push(0.6);
  const zeros = params.map(() => 0);
  return { size, params, momentum: zeros, variance: zeros, step: 0 };
};

export const predictPrice = ({ size, params }: Pick<SeasonNet, "size" | "params">, day: number): number => {
  const x = toInput(day);
  let price = params[size * 3];
  for (let node = 0; node < size; node += 1) {
    price += Math.max(0, params[node * 3] * x + params[node * 3 + 1]) * params[node * 3 + 2];
  }
  return price;
};

/** 파라미터마다 손실의 기울기를 구한다 */
const findGradient = (net: SeasonNet, pairs: readonly Pair[]): number[] => {
  const { size, params } = net;
  const gradient = params.map(() => 0);
  for (const [day, price] of pairs) {
    const x = toInput(day);
    const error = (2 * (predictPrice(net, day) - price)) / pairs.length;
    for (let node = 0; node < size; node += 1) {
      const hidden = params[node * 3] * x + params[node * 3 + 1];
      if (hidden <= 0) continue;
      gradient[node * 3] += error * params[node * 3 + 2] * x;
      gradient[node * 3 + 1] += error * params[node * 3 + 2];
      gradient[node * 3 + 2] += error * hidden;
    }
    gradient[size * 3] += error;
  }
  return gradient;
};

/** Adam 으로 한 걸음 고친 새 신경망 */
const trainOnce = (net: SeasonNet, pairs: readonly Pair[]): SeasonNet => {
  const { RATE, BETA1, BETA2, EPSILON } = ADAM;
  const gradient = findGradient(net, pairs);
  const step = net.step + 1;
  const momentum = net.momentum.map((value, i) => BETA1 * value + (1 - BETA1) * gradient[i]);
  const variance = net.variance.map((value, i) => BETA2 * value + (1 - BETA2) * gradient[i] ** 2);
  const params = net.params.map(
    (value, i) => value - (RATE * (momentum[i] / (1 - BETA1 ** step))) / (Math.sqrt(variance[i] / (1 - BETA2 ** step)) + EPSILON),
  );
  return { size: net.size, params, momentum, variance, step };
};

export const trainNet = (net: SeasonNet, pairs: readonly Pair[], steps: number): SeasonNet => {
  let trained = net;
  for (let i = 0; i < steps; i += 1) trained = trainOnce(trained, pairs);
  return trained;
};
