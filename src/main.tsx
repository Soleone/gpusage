import { createRoot } from "react-dom/client"
import { isTauri } from "@tauri-apps/api/core"
import { sampleStats } from "./stats"
import { StatsPopup } from "./stats-popup"
import { startTray } from "./tray"
import { trayImage } from "./tray-image"
import "./index.css"

const root = createRoot(document.getElementById("root")!)
if (isTauri()) {
  void startTray((stats) => root.render(<main className="flex h-dvh items-end justify-end p-2 font-sans"><StatsPopup {...stats} /></main>))
} else {
  // Opened in a browser, the page previews the popup and icon with sample numbers.
  root.render(
    <main className="flex h-dvh flex-col items-center justify-center gap-4 bg-zinc-800 font-sans">
      <StatsPopup {...sampleStats} />
      <img alt="Tray icon" src={trayImage(sampleStats, window.devicePixelRatio)} width="16" height="16" />
    </main>,
  )
}
