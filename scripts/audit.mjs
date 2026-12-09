import lighthouse from "lighthouse";
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    "4180",
  ],
  { windowsHide: true, stdio: "ignore" },
);
let browser;
try {
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch("http://127.0.0.1:4180")).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  browser = await chromium.launch({
    headless: true,
    args: ["--remote-debugging-port=9223"],
  });
  mkdirSync("audits", { recursive: true });
  const report = await lighthouse("http://127.0.0.1:4180/", {
    port: 9223,
    output: ["html", "json"],
    logLevel: "error",
    onlyCategories: ["performance", "accessibility", "best-practices"],
    chromeFlags: ["--headless"],
  });
  writeFileSync("audits/lighthouse-mobile.html", report.report[0]);
  writeFileSync("audits/lighthouse-mobile.json", report.report[1]);
  const scores = Object.fromEntries(
    Object.entries(report.lhr.categories).map(([k, v]) => [
      k,
      Math.round(v.score * 100),
    ]),
  );
  console.log(JSON.stringify(scores));
  if (Object.values(scores).some((s) => s < 90)) process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill();
}
