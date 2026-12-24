import { invoke } from "@tauri-apps/api/core"
import { getVersion } from "@tauri-apps/api/app"
import { Menu, MenuItem } from "@tauri-apps/api/menu"
import { TrayIcon, type TrayIconEvent } from "@tauri-apps/api/tray"
import { cursorPosition, getCurrentWindow, monitorFromPoint, PhysicalPosition } from "@tauri-apps/api/window"
import { message } from "@tauri-apps/plugin-dialog"
import { check, type Update } from "@tauri-apps/plugin-updater"
import type { Gpu, Stats, System } from "./stats"
import { trayImage } from "./tray-image"

const REFRESH = 2_000

async function readStats(): Promise<Stats> {
  const [gpu, system] = await Promise.all([
    invoke<Gpu>("gpu_stats").catch((error: string) => error),
    invoke<System>("system_stats"),
  ])
  return { gpu, system }
}

/** Runs the tray from the hidden popup window; `show` renders the stats the popup displays. */
export async function startTray(show: (stats: Stats) => void) {
  const popup = getCurrentWindow()
  let hoverTimer: ReturnType<typeof setTimeout> | undefined
  let hoverId = 0
  let popupActive = false
  let icon = ""
  let update: Update | null = null

  async function refresh() {
    const stats = await readStats()
    show(stats)
    const next = trayImage(stats, window.devicePixelRatio)
    if (next !== icon) {
      await tray.setIcon(Uint8Array.from(atob(next.split(",")[1]), (c) => c.charCodeAt(0)))
      icon = next
    }
  }

  async function showPopup({ rect }: TrayIconEvent, id: number) {
    const cursor = await cursorPosition()
    if (id !== hoverId) return
    const { position: icon, size: iconSize } = rect
    if (cursor.x < icon.x || cursor.x >= icon.x + iconSize.width ||
        cursor.y < icon.y || cursor.y >= icon.y + iconSize.height) {
      popupActive = false
      return
    }
    const monitor = await monitorFromPoint(cursor.x, cursor.y)
    if (id !== hoverId) return
    if (!monitor) {
      popupActive = false
      return
    }
    const { position: area, size: areaSize } = monitor.workArea
    const { width, height } = await popup.outerSize()
    if (id !== hoverId) return
    const x = Math.min(area.x + areaSize.width - width, Math.max(area.x, icon.x + iconSize.width + Math.round(12 * monitor.scaleFactor) - width))
    const anchorY = icon.y - height < area.y ? icon.y + iconSize.height : icon.y - height
    const y = Math.max(area.y, Math.min(area.y + areaSize.height - height, anchorY))
    await popup.setPosition(new PhysicalPosition(x, y))
    if (id !== hoverId) return
    await popup.show()
    // tao skips setAlwaysOnTop(true) when its cached flag is already set; toggling forces HWND_TOPMOST above the taskbar.
    await popup.setAlwaysOnTop(false)
    await popup.setAlwaysOnTop(true)
  }

  function schedulePopup(event: TrayIconEvent, force = false) {
    if (popupActive && !force) return
    clearTimeout(hoverTimer)
    popupActive = true
    const id = ++hoverId
    hoverTimer = setTimeout(() => void showPopup(event, id), 350)
  }

  function hidePopup() {
    hoverId++
    popupActive = false
    clearTimeout(hoverTimer)
    void popup.hide()
  }

  async function findUpdate() {
    update = await check().catch(() => null)
    await updateMenu()
  }

  // On Windows the installer quits GPUsage and starts the new version.
  async function updateApp() {
    const title = "GPUsage updates"
    try {
      update ??= await check()
      if (!update) return void message(`GPUsage ${await getVersion()} is up to date.`, { title })
      await update.downloadAndInstall()
    } catch {
      await message("Could not check for or install the update. Try again or visit github.com/Soleone/gpusage/releases.", { title, kind: "error" })
    }
  }

  async function updateMenu() {
    await tray.setMenu(await Menu.new({ items: [
      await MenuItem.new({ text: update ? `Install GPUsage ${update.version}` : "Check for updates…", action: () => void updateApp() }),
      await MenuItem.new({ text: "Quit", action: () => void invoke("quit") }),
    ] }))
  }

  await popup.setIgnoreCursorEvents(true)
  const tray = await TrayIcon.new({
    showMenuOnLeftClick: false,
    action: (event) => {
      // tray-icon 0.27 only starts its leave timer on Move, so Enter can get stuck and suppress later Enters.
      if (event.type === "Enter") schedulePopup(event, true)
      else if (event.type === "Move") schedulePopup(event)
      else if (event.type === "Leave") hidePopup()
      else if (event.type === "Click" && event.button !== "Left") hidePopup()
    },
  })
  await updateMenu()
  void refresh()
  setInterval(() => void refresh(), REFRESH)
  void findUpdate()
  setInterval(() => void findUpdate(), 12 * 3_600_000)
}
