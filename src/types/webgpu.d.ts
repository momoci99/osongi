/** TypeScript 기본 DOM 타입에 아직 없는 WebGPU 상수 */
declare const GPUBufferUsage: {
  readonly MAP_READ: number;
  readonly COPY_SRC: number;
  readonly COPY_DST: number;
  readonly STORAGE: number;
};

declare const GPUMapMode: { readonly READ: number };
