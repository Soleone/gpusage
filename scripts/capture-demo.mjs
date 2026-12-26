import { record } from "@soleone/showcase-capture"
import { preview } from "vite"

const server = await preview({ preview: { host: "127.0.0.1", port: 4315, strictPort: true } })
const shows = (percentage) => `document.querySelector('[aria-label="GPU and system usage"]')?.textContent.includes("${percentage}%")`

try {
  await record({
    url: "http://127.0.0.1:4315/",
    out: "docs/media/gpusage.webp",
    viewport: { width: 760, height: 620 },
    crop: "iw:ih*0.76:0:ih*0.07",
    start: (page) => page.waitFor(`document.fonts.status === "loaded" && ${shows(42)}`),
    async drive(page) {
      // The browser's frame stream can start late, and the clip would lose its beginning.
      await page.sleep(3_000)
      const startAt = await page.now()
      await page.sleep(2_500)
      await page.click("Local LLM")
      await page.waitFor(shows(86))
      await page.sleep(3_000)
      await page.click("LLM + image model")
      await page.waitFor(shows(98))
      await page.sleep(3_000)
      await page.click("Game")
      await page.waitFor(shows(42))
      await page.sleep(1_500)
      return { startAt }
    },
  })
} finally {
  await server.close()
}
