/** Memory is in bytes, load in percent. */
export type Gpu = { name: string, memoryUsed: number, memoryTotal: number, load: number, temperature: number, watts: number | null }
export type System = { cpuLoad: number, memoryUsed: number, memoryTotal: number }
/** `gpu` is an error message when the GPU could not be read. */
export type Stats = { gpu: Gpu | string, system: System }

export const GB = 2 ** 30

export const percent = (used: number, total: number) => Math.round(used / total * 100)

/** How close memory is to full; the icon and the popup pick their own colors for it. */
export function level(percentage: number) {
  return percentage >= 95 ? "critical" : percentage >= 80 ? "high" : "normal"
}

export const sampleStats: Stats = {
  gpu: { name: "NVIDIA GeForce RTX 4090", memoryUsed: 10.1 * GB, memoryTotal: 24 * GB, load: 37, temperature: 54, watts: 182 },
  system: { cpuLoad: 12, memoryUsed: 52.4 * GB, memoryTotal: 64 * GB },
}
