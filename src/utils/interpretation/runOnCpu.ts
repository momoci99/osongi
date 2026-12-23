import { CPU_CHUNK_SIZE } from "../../const/Interpretation";
import type { UsualPriceModel } from "./types";

type Matrix = { values: Float32Array; weightAt: number; biasAt: number };

/** 한 층: 출력 = 입력 × 가중치 + 편향, 음수는 0 */
const applyHiddenLayer = (
  input: Float32Array,
  inputAt: number,
  inputSize: number,
  output: Float32Array,
  { values, weightAt, biasAt }: Matrix,
) => {
  for (let node = 0; node < output.length; node += 1) {
    let sum = values[biasAt + node];
    const row = weightAt + node * inputSize;
    for (let index = 0; index < inputSize; index += 1) sum += values[row + index] * input[inputAt + index];
    output[node] = sum > 0 ? sum : 0;
  }
};

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** WebGPU 가 없는 기기에서 쓰는 같은 계산 */
export const runOnCpu = async (inputs: Float32Array, { manifest, weights }: UsualPriceModel) => {
  const { inputSize, hidden, networks } = manifest;
  const count = inputs.length / inputSize;
  const networkSize = weights.length / networks;
  const output = new Float32Array(count);
  const first = new Float32Array(hidden);
  const second = new Float32Array(hidden);

  for (let sample = 0; sample < count; sample += 1) {
    if (sample > 0 && sample % CPU_CHUNK_SIZE === 0) await nextTask();
    let total = 0;
    for (let network = 0; network < networks; network += 1) {
      const firstAt = network * networkSize;
      const secondAt = firstAt + (inputSize + 1) * hidden;
      const lastAt = secondAt + (hidden + 1) * hidden;
      applyHiddenLayer(inputs, sample * inputSize, inputSize, first, {
        values: weights, weightAt: firstAt, biasAt: firstAt + inputSize * hidden,
      });
      applyHiddenLayer(first, 0, hidden, second, {
        values: weights, weightAt: secondAt, biasAt: secondAt + hidden * hidden,
      });
      total += weights[lastAt + hidden];
      for (let node = 0; node < hidden; node += 1) total += weights[lastAt + node] * second[node];
    }
    output[sample] = total / networks;
  }
  return output;
};
