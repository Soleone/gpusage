# GPUsage

See how much GPU memory is in use, right in the Windows tray.

[Try it in your browser](https://gpusage.soleone.xyz)

![Browser demo switching workloads: the tray number and VRAM meter turn amber, then red, as memory fills up.](docs/media/gpusage.webp)

- **At a glance:** the number is GB of VRAM in use, and the bar underneath shows how full the VRAM is. Both turn amber from 80% and red from 95%. `?` means the GPU could not be read; the popup says why.
- **Hover** for VRAM, GPU load, temperature and power, plus CPU load and system memory. Readings refresh every 2 seconds.
- **Right-click** to check for updates or quit. Pin the icon in Windows taskbar settings if it appears in the overflow area.
- **Updates:** GPUsage checks GitHub at startup and every 12 hours. When a newer version exists, the menu shows **Install GPUsage x.y.z**; choosing it downloads the signed update, installs it and restarts the app.

It reads the first NVIDIA GPU, through the NVML library that comes with the driver. AMD and Intel GPUs aren't supported. CPU load is processor time, which can read lower than Task Manager's figure when the CPU is boosting.

## Get the Windows app

Download `GPUsage-<version>-Windows-x64-setup.exe` from [GitHub Releases](https://github.com/Soleone/gpusage/releases/latest) and run it. It installs for your user only and uses the WebView2 runtime that ships with Windows. The installer isn't code-signed, so SmartScreen may ask you to confirm.

## Development

Run `pnpm install --frozen-lockfile`, then `pnpm demo` and open [http://127.0.0.1:4315](http://127.0.0.1:4315) to see the popup and icon in a simulated taskbar with sample numbers. `pnpm dev` serves the same page with hot reload on port 5174. `pnpm check` runs type checking and tests. `pnpm media:capture` records the clip above again; it needs [agent-browser](https://github.com/vercel-labs/agent-browser) and FFmpeg.

The Windows app is [Tauri](https://tauri.app): the tray, popup and polling run in the popup's webview (`src/tray.ts`), and `src-tauri` reads the hardware. Tauri builds for the OS it runs on, so build on Windows: run `win-sync --exclude target/ --exclude gen/` here (copies to `D:\src\wsl\gpusage` and keeps the build cache there), then `pnpm install` and `pnpm build:tauri` there in PowerShell. It writes the installer to `src-tauri\target\release\bundle\nsis`. Launch the app from Windows, not through WSL interop: started from a WSL shell, WebView2 fails with "Invalid window handle".

### Releasing

From a clean `main` branch with Git push access, run `pnpm release`. It prompts for a version bump, updates `package.json` and `CHANGELOG.md`, then commits, tags, and pushes. Use `pnpm release --dry-run` to preview without changing files or pushing.

Follow **Actions → Release** on GitHub for the test results and publication of the signed installer and `latest.json` (which the in-app updater reads). The update signing key is in `$DATA/secrets/gpusage` and in the repo's Actions secrets `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.
