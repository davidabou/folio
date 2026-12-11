// TypeScript's DOM lib has the WebGPU interfaces but not these two; @webgpu/types would redeclare the rest
interface HTMLCanvasElement {
  getContext(contextId: 'webgpu'): GPUCanvasContext | null
}

declare const GPUBufferUsage: {
  readonly MAP_READ: GPUFlagsConstant
  readonly MAP_WRITE: GPUFlagsConstant
  readonly COPY_SRC: GPUFlagsConstant
  readonly COPY_DST: GPUFlagsConstant
  readonly INDEX: GPUFlagsConstant
  readonly VERTEX: GPUFlagsConstant
  readonly UNIFORM: GPUFlagsConstant
  readonly STORAGE: GPUFlagsConstant
  readonly INDIRECT: GPUFlagsConstant
  readonly QUERY_RESOLVE: GPUFlagsConstant
}
