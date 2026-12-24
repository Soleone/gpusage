import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  // Tauri expects the dev server on a fixed port. Usage Tray has 5173.
  server: { port: 5174, strictPort: true },
})
