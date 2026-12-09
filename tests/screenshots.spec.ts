import { test, expect, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
test("capture the report screens and gap flow recording", async ({
  page,
}, info) => {
  test.setTimeout(180000);
  const mobile = info.project.name === "mobile";
  const suffix = mobile ? "mobile" : "desktop";
  mkdirSync("screenshots", { recursive: true });
  async function shot(name: string) {
    await page.evaluate(() => scrollTo(0, 0));
    await expect(page.locator(".demo-banner")).toBeVisible();
    await page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
  }
  async function persona(id: string) {
    await page.goto("/#/settings");
    await page.getByLabel("Switch demo persona").selectOption(id);
  }
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await shot(`01-myday-${suffix}`);
  await persona("DEMO-022-002");
  await page.goto("/#/");
  if (mobile) await shot("02-alert-mobile");
  await persona("DEMO-022-003");
  await page.goto("/#/attendance/c3");
  if (!mobile) await shot("03-gap-detail-desktop");
  await page.goto("/#/attendance");
  await page
    .getByRole("combobox", { name: "Period", exact: true })
    .selectOption("november");
  if (!mobile) await shot("04-filter-desktop");
  await page.goto("/#/query/new?session=c3-s7");
  await page
    .getByLabel("Student statement")
    .fill(
      "Synthetic statement: I would like the session record reviewed against the gate scanner entry at 08:52.",
    );
  await page.getByRole("button", { name: "Preview draft" }).click();
  if (mobile) await shot("05-query-draft-mobile");
  await page.getByRole("button", { name: "Submit demo" }).click();
  if (!mobile) await shot("05-query-status-desktop");
  await page.goto("/#/search?q=medical%20leave");
  if (!mobile) await shot("06-search-desktop");
  await page.goto("/#/assistant");
  await page
    .getByLabel("Ask the helper", { exact: true })
    .fill("Where are the Marketing slides?");
  await page.getByRole("button", { name: "Send question" }).click();
  if (mobile) await shot("07-helper-answer-mobile");
  await page
    .getByLabel("Ask the helper", { exact: true })
    .fill("What's my grade in Finance?");
  await page.getByRole("button", { name: "Send question" }).click();
  if (mobile) await shot("07-helper-handoff-mobile");
  for (const [route, name] of [
    ["directory", "08-directory-desktop"],
    ["compare", "09-compare-desktop"],
    ["about", "10-about-desktop"],
  ]) {
    await page.goto("/#/" + route);
    if (!mobile) await shot(name);
  }
  await page.goto("/#/leave/new");
  if (mobile) await shot("11-leave-mobile");
  if (!mobile) {
    await page.goto("/#/settings");
    await page.getByLabel("Pilot mode", { exact: false }).check();
    await page.getByRole("button", { name: "Start task", exact: true }).click();
    await page.goto("/#/");
    await shot("12-pilot-mode-desktop");
    for (let i = 0; i < 6; i++) {
      if (i)
        await page
          .getByRole("button", { name: "Start task", exact: true })
          .click();
      await page
        .getByRole("button", { name: "Mark completed", exact: true })
        .click();
    }
    await shot("12-pilot-sus-desktop");
  }
});
