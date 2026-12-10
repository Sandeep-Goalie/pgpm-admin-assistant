import { spawn } from "node:child_process";
import { chromium } from "playwright";
import { mkdirSync, renameSync } from "node:fs";
mkdirSync("screenshots", { recursive: true });
const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    "4173",
  ],
  { windowsHide: true, stdio: "ignore" },
);
for (let i = 0; i < 40; i++) {
  try {
    if ((await fetch("http://127.0.0.1:4173")).ok) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 250));
}
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  recordVideo: {
    dir: "screenshots/recording",
    size: { width: 390, height: 844 },
  },
});
const page = await context.newPage();
const pause = () => page.waitForTimeout(800);
try {
  await page.goto("http://127.0.0.1:4173/#/settings");
  await page.getByLabel("Switch demo persona").selectOption("DEMO-022-003");
  await page.goto("http://127.0.0.1:4173/#/");
  await pause();
  await page
    .getByRole("link", { name: "Business Analytics (demo)", exact: true })
    .click();
  await pause();
  await page
    .locator(".session-table article")
    .nth(6)
    .getByRole("link", { name: "Raise a query" })
    .click();
  await pause();
  await page
    .getByLabel("Student statement")
    .fill(
      "Synthetic statement: please review the session record against the scanner entry at 08:52.",
    );
  await page.getByRole("button", { name: "Preview draft" }).click();
  await page.locator(".draft-preview").scrollIntoViewIfNeeded();
  await pause();
  await page.getByRole("button", { name: "Submit demo" }).click();
  await pause();
  const video = page.video();
  await context.close();
  renameSync(await video.path(), "screenshots/flow-03-gap-query-mobile.webm");
  console.log("Saved screenshots/flow-03-gap-query-mobile.webm");
} finally {
  await browser.close();
  server.kill();
}
