import { useEffect, useState } from "react"
import { GB, sampleStats, type Gpu, type Stats } from "./stats"
import { StatsPopup } from "./stats-popup"
import { trayImage } from "./tray-image"

const sampleGpu = sampleStats.gpu as Gpu
const workloads: Record<string, Stats> = {
  Idle: { gpu: { ...sampleGpu, memoryUsed: 1.8 * GB, load: 3, temperature: 38, watts: 31 }, system: { ...sampleStats.system, cpuLoad: 5, memoryUsed: 21.3 * GB } },
  Game: sampleStats,
  "Local LLM": { gpu: { ...sampleGpu, memoryUsed: 20.6 * GB, load: 88, temperature: 67, watts: 341 }, system: { ...sampleStats.system, cpuLoad: 18, memoryUsed: 38.7 * GB } },
  "LLM + image model": { gpu: { ...sampleGpu, memoryUsed: 23.4 * GB, load: 96, temperature: 74, watts: 422 }, system: { ...sampleStats.system, cpuLoad: 26, memoryUsed: 55.9 * GB } },
}

/** Moves the readings a little on every refresh, as real ones do. */
function vary({ gpu, system }: Stats, tick: number): Stats {
  const drift = [0, 2, -1, 1, -2][tick % 5]
  const { load, watts, ...rest } = gpu as Gpu
  return {
    gpu: { ...rest, load: load + drift, watts: watts! + drift * 3 },
    system: { ...system, cpuLoad: system.cpuLoad - drift },
  }
}

export function Demo() {
  const [workload, setWorkload] = useState("Game")
  const [open, setOpen] = useState(true)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTick((current) => current + 1), 2_000)
    return () => clearInterval(timer)
  }, [])
  const stats = vary(workloads[workload], tick)

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-5 px-5 pt-10 pb-24 font-sans text-zinc-50 sm:px-10">
      <header className="grid gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">GPUsage</h1>
        <p className="text-sm text-zinc-400">Simulated Windows taskbar with sample numbers. Nothing is read from your computer.</p>
      </header>
      <div role="group" aria-label="Workload" className="flex flex-wrap gap-2">
        {Object.keys(workloads).map((name) => (
          <button key={name} type="button" aria-pressed={name === workload} onClick={() => { setWorkload(name); setOpen(true) }}
            className="cursor-pointer rounded-md border border-zinc-700 px-3 py-1.5 text-sm hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-lime-400 aria-pressed:border-lime-400 aria-pressed:bg-zinc-800">
            {name}
          </button>
        ))}
      </div>
      <section aria-label="Interactive taskbar preview" className="overflow-hidden rounded-lg border border-zinc-700 bg-zinc-800">
        <div className="flex h-60 items-end justify-end p-3 sm:pr-12">
          {open && <StatsPopup {...stats} />}
        </div>
        <div className="flex h-12 items-center justify-end gap-3 border-t border-zinc-700 bg-zinc-900 px-4">
          <button type="button" aria-label="GPUsage tray icon" aria-expanded={open} className="cursor-pointer rounded-md bg-zinc-800 p-2 focus-visible:outline-2 focus-visible:outline-lime-400"
            onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>
            <img alt="" src={trayImage(stats, window.devicePixelRatio)} width="16" height="16" />
          </button>
          <time className="text-xs tabular-nums">{new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</time>
        </div>
      </section>
      <footer className="flex flex-wrap justify-between gap-x-4 gap-y-2 text-sm text-zinc-400">
        <p>The number is GB of VRAM in use, the bar is how full it is. Hover the icon for the rest.</p>
        <a className="underline underline-offset-4 hover:text-zinc-50" href="https://github.com/Soleone/gpusage">Source on GitHub</a>
      </footer>
      <a href="https://github.com/Soleone/gpusage/releases/latest"
        className="fixed right-4 bottom-4 rounded-lg bg-lime-400 px-3 py-2 text-sm font-medium text-zinc-900 shadow-lg hover:bg-lime-300 md:right-8 md:bottom-8">
        Download the app
      </a>
    </main>
  )
}
