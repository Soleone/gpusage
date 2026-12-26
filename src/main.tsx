import { createRoot } from "react-dom/client"
import { isTauri } from "@tauri-apps/api/core"
import { StatsPopup } from "./stats-popup"
import { startTray } from "./tray"
import "./index.css"

const root = createRoot(document.getElementById("root")!)
if (isTauri()) {
  void startTray((stats) => root.render(<main className="flex h-dvh items-end justify-end p-2 font-sans"><StatsPopup {...stats} /></main>))
} else {
  // Opened in a browser, the page is the demo with sample numbers.
  document.body.className = "bg-zinc-900"
  void import("./demo").then(({ Demo }) => root.render(<Demo />))
}
