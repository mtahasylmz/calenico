import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(here, "index.html");
const pdfPath = path.join(here, "cycle-tracker.pdf");

// Page: width 1100px. Height = header (~41) + 17 rows × 172.5px ≈ 2974, padded to 2990.
const WIDTH = 1100;
const HEIGHT = 2990;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
await page.goto("file://" + htmlPath, { waitUntil: "networkidle" });
await page.pdf({
  path: pdfPath,
  width: `${WIDTH}px`,
  height: `${HEIGHT}px`,
  printBackground: true,
  margin: { top: 0, right: 0, bottom: 0, left: 0 },
});
await browser.close();
console.log(`Wrote ${pdfPath}`);
