import { encodeConditions } from "./encodeConditions";
import { runOnCpu } from "./runOnCpu";
import { runOnGpu } from "./runOnGpu";
import type { RunResult, TradeConditions, UsualPriceModel } from "./types";

/** WebGPU 로 돌리고, 안 되면 같은 계산을 CPU 로 한다 */
export const runNetwork = async (
  inputs: Float32Array<ArrayBuffer>,
  model: UsualPriceModel,
  device: "auto" | "cpu" = "auto",
): Promise<RunResult> => {
  if (device === "auto") {
    const startedAt = performance.now();
    const output = await runOnGpu(inputs, model).catch(() => null);
    if (output) return { output, device: "webgpu", elapsedMs: performance.now() - startedAt };
  }
  const startedAt = performance.now();
  const output = await runOnCpu(inputs, model);
  return { output, device: "cpu", elapsedMs: performance.now() - startedAt };
};

/** 조건마다 통상 가격(로그)을 구한다 */
export const predictLogPrices = async (trades: TradeConditions[], model: UsualPriceModel, device?: "auto" | "cpu") => {
  if (trades.length === 0) return { logPrices: new Float64Array(0), run: null };
  const { inputs, base } = encodeConditions(trades, model);
  const run = await runNetwork(inputs, model, device);
  return { logPrices: base.map((value, index) => value + run.output[index]), run };
};
