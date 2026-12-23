import { GPU_WORKGROUP_SIZE } from "../../const/Interpretation";
import { buildUsualPriceShader } from "./usualPriceShader";
import type { ModelManifest, UsualPriceModel } from "./types";

type Engine = { device: GPUDevice; pipeline: GPUComputePipeline };

/** 셰이더 준비는 한 번만 한다 */
let enginePromise: Promise<Engine | null> | null = null;

const createEngine = async (manifest: ModelManifest): Promise<Engine | null> => {
  if (typeof navigator === "undefined" || !navigator.gpu) return null;
  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) return null;
  const device = await adapter.requestDevice();
  /** 절전 등으로 GPU 를 잃으면 다음 요청 때 새로 잡는다 */
  void device.lost.then(() => {
    enginePromise = null;
  });
  const pipeline = await device.createComputePipelineAsync({
    layout: "auto",
    compute: { module: device.createShaderModule({ code: buildUsualPriceShader(manifest) }), entryPoint: "main" },
  });
  return { device, pipeline };
};

const getEngine = (manifest: ModelManifest) => {
  enginePromise ??= createEngine(manifest).catch(() => null);
  return enginePromise;
};

const upload = (device: GPUDevice, data: Float32Array<ArrayBuffer>): GPUBuffer => {
  const buffer = device.createBuffer({ size: data.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
  device.queue.writeBuffer(buffer, 0, data);
  return buffer;
};

/** WebGPU 로 신경망을 돌린다. 쓸 수 없는 기기면 null */
export const runOnGpu = async (
  inputs: Float32Array<ArrayBuffer>,
  { manifest, weights }: UsualPriceModel,
): Promise<Float32Array | null> => {
  const engine = await getEngine(manifest);
  if (!engine) return null;
  const { device, pipeline } = engine;
  const count = inputs.length / manifest.inputSize;
  const size = count * Float32Array.BYTES_PER_ELEMENT;

  device.pushErrorScope("validation");
  device.pushErrorScope("out-of-memory");
  const output = device.createBuffer({ size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
  const readback = device.createBuffer({ size, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
  const buffers = [upload(device, weights), upload(device, inputs), output];

  const encoder = device.createCommandEncoder();
  const pass = encoder.beginComputePass();
  pass.setPipeline(pipeline);
  pass.setBindGroup(0, device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: buffers.map((buffer, binding) => ({ binding, resource: { buffer } })),
  }));
  pass.dispatchWorkgroups(Math.ceil(count / GPU_WORKGROUP_SIZE));
  pass.end();
  encoder.copyBufferToBuffer(output, 0, readback, 0, size);
  device.queue.submit([encoder.finish()]);

  const errors = await Promise.all([device.popErrorScope(), device.popErrorScope()]);
  try {
    if (errors.some(Boolean)) return null;
    await readback.mapAsync(GPUMapMode.READ);
    return new Float32Array(readback.getMappedRange().slice(0));
  } finally {
    for (const buffer of [...buffers, readback]) buffer.destroy();
  }
};
