import { GB, level, percent, type Stats } from "./stats"

// Green sets it apart from Usage Tray's white, orange and blue numbers.
const COLORS = { normal: "#a3e635", high: "#fbbf24", critical: "#f87171" }

/** GB of VRAM in use, over a bar showing how full the VRAM is. Drawn at the notification area's real size. */
export function trayImage({ gpu }: Stats, scale: number) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 16 * scale
  const ctx = canvas.getContext("2d")!
  ctx.scale(scale, scale)
  const known = typeof gpu !== "string"
  const label = known ? String(Math.round(gpu.memoryUsed / GB)) : "?"
  const used = known ? percent(gpu.memoryUsed, gpu.memoryTotal) : 0
  const color = known ? COLORS[level(used)] : "#ffffff"
  ctx.font = "bold 13px Arial, sans-serif"
  ctx.textAlign = "center"
  ctx.lineWidth = 1
  ctx.strokeStyle = "#141417"
  ctx.strokeText(label, 8, 11, 16)
  ctx.fillStyle = color
  ctx.fillText(label, 8, 11, 16)

  if (known) {
    ctx.fillStyle = "#141417"
    ctx.fillRect(0, 12, 16, 4)
    ctx.fillStyle = "#76767d"
    ctx.fillRect(1, 13, 14, 2)
    ctx.fillStyle = color
    ctx.fillRect(1, 13, Math.round(14 * used / 100), 2)
  }
  return canvas.toDataURL("image/png")
}
