import { GPU_WORKGROUP_SIZE } from "../../const/Interpretation";
import type { ModelManifest } from "./types";

/**
 * 통상 가격 신경망의 WGSL 셰이더.
 * 표본 하나를 스레드 하나가 맡아 신경망 여러 개를 차례로 돌리고 평균을 낸다.
 */
export const buildUsualPriceShader = ({ inputSize, hidden, networks }: ModelManifest): string => /* wgsl */ `
const INPUT: u32 = ${inputSize}u;
const HIDDEN: u32 = ${hidden}u;
const NETWORKS: u32 = ${networks}u;
const SECOND_AT: u32 = (INPUT + 1u) * HIDDEN;
const LAST_AT: u32 = SECOND_AT + (HIDDEN + 1u) * HIDDEN;
const NETWORK_SIZE: u32 = LAST_AT + HIDDEN + 1u;

@group(0) @binding(0) var<storage, read> weights: array<f32>;
@group(0) @binding(1) var<storage, read> inputs: array<f32>;
@group(0) @binding(2) var<storage, read_write> outputs: array<f32>;

@compute @workgroup_size(${GPU_WORKGROUP_SIZE})
fn main(@builtin(global_invocation_id) id: vec3<u32>) {
  let sample = id.x;
  if (sample >= arrayLength(&outputs)) { return; }
  var first: array<f32, HIDDEN>;
  var second: array<f32, HIDDEN>;
  var total = 0.0;

  for (var network = 0u; network < NETWORKS; network++) {
    let at = network * NETWORK_SIZE;
    for (var node = 0u; node < HIDDEN; node++) {
      var sum = weights[at + INPUT * HIDDEN + node];
      for (var i = 0u; i < INPUT; i++) { sum += weights[at + node * INPUT + i] * inputs[sample * INPUT + i]; }
      first[node] = max(sum, 0.0);
    }
    for (var node = 0u; node < HIDDEN; node++) {
      var sum = weights[at + SECOND_AT + HIDDEN * HIDDEN + node];
      for (var i = 0u; i < HIDDEN; i++) { sum += weights[at + SECOND_AT + node * HIDDEN + i] * first[i]; }
      second[node] = max(sum, 0.0);
    }
    total += weights[at + LAST_AT + HIDDEN];
    for (var i = 0u; i < HIDDEN; i++) { total += weights[at + LAST_AT + i] * second[i]; }
  }
  outputs[sample] = total / f32(NETWORKS);
}`;
