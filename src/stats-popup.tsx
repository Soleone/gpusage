import type { ReactNode } from "react"
import { GB, level, percent, type Stats } from "./stats"

const COLORS = { normal: "#18181b", high: "#8a4b00", critical: "#a51d25" }
const ACTIVITY_COLOR = "#2563eb"
// 20 segments with 2px gaps, ending on a segment.
const SEGMENTS = "repeating-linear-gradient(90deg, #000 0 calc((100% + 2px) / 20 - 2px), transparent 0 calc((100% + 2px) / 20))"

export function StatsPopup({ gpu, system }: Stats) {
  return (
    <section aria-label="GPU and system usage" className="grid w-60 gap-2 rounded-md bg-zinc-50 px-3 py-2 text-xs whitespace-nowrap text-zinc-900 shadow-lg">
      {typeof gpu === "string" ? (
        <>
          <Heading>GPU</Heading>
          <p className="whitespace-normal opacity-80">{gpu}</p>
        </>
      ) : (
        <>
          <Heading detail={`${gpu.temperature}°C${gpu.watts === null ? "" : ` · ${gpu.watts} W`}`}>
            {gpu.name.replace(/^NVIDIA (GeForce )?/, "")}
          </Heading>
          <Memory label="VRAM" used={gpu.memoryUsed} total={gpu.memoryTotal} />
          <Activity label="Load" value={gpu.load} />
        </>
      )}
      <div className="border-t border-zinc-900/15" />
      <Heading>System</Heading>
      <Activity label="CPU" value={Math.round(system.cpuLoad)} />
      <Memory label="RAM" used={system.memoryUsed} total={system.memoryTotal} />
    </section>
  )
}

function Heading({ detail, children }: { detail?: string, children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="font-semibold">{children}</span>
      <span className="tabular-nums opacity-60">{detail}</span>
    </div>
  )
}

function Memory({ label, used, total }: { label: string, used: number, total: number }) {
  const value = percent(used, total)
  return <Meter label={label} value={value} detail={`${(used / GB).toFixed(1)} / ${Math.round(total / GB)} GB`} color={COLORS[level(value)]} />
}

/** Segmented, so load reads differently from the solid memory bars. */
function Activity({ label, value }: { label: string, value: number }) {
  return <Meter label={label} value={value} color={ACTIVITY_COLOR} mask={SEGMENTS} />
}

function Meter({ label, value, detail, color, mask }: { label: string, value: number, detail?: string, color: string, mask?: string }) {
  return (
    <div className="grid gap-1">
      <div className="flex items-baseline gap-2">
        <span>{label}</span>
        <span className="ml-auto tabular-nums opacity-60">{detail}</span>
        <span className="w-9 text-right font-bold tabular-nums" style={{ color }}>{value}%</span>
      </div>
      <div className={`h-1.5 overflow-hidden bg-zinc-900/15 ${mask ? "" : "rounded-full"}`} style={{ maskImage: mask }}>
        <div className={`h-full ${mask ? "" : "rounded-full"}`} style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
    </div>
  )
}
