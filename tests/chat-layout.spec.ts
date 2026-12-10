import { test, expect, type Locator, type Page } from "@playwright/test";
async function visibleComposer(page: Page, root: Locator, bottomInset = 0) {
  const input = root.getByRole("textbox", {
    name: "Ask the helper",
    exact: true,
  });
  await expect(input).toBeVisible();
  const box = await input.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(
    page.viewportSize()!.height - bottomInset,
  );
  expect(
    await input.evaluate((e) => {
      const r = e.getBoundingClientRect();
      return (
        document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === e
      );
    }),
  ).toBe(true);
  await expect(root.getByRole("combobox")).toHaveCount(0);
}
test("one helper keeps its composer visible immediately and during long conversations", async ({
  page,
}, info) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  if (info.project.name === "desktop") {
    await page.setViewportSize({ width: 1440, height: 600 });
    await page.getByRole("button", { name: "Open chat helper" }).click();
    const drawer = page.locator(".helper-drawer");
    await visibleComposer(page, drawer);
    for (const q of [
      "Where do I apply for leave?",
      "What does provisional mean?",
      "Draft an attendance query",
      "What's my grade in Finance?",
    ]) {
      await drawer
        .getByRole("textbox", { name: "Ask the helper", exact: true })
        .fill(q);
      await drawer.getByRole("button", { name: "Send question" }).click();
      await visibleComposer(page, drawer);
    }
    await expect(drawer.getByRole("log")).toContainText(
      "I don't have an approved answer",
    );
    expect(
      await drawer
        .getByRole("log")
        .evaluate((e) => e.scrollHeight > e.clientHeight),
    ).toBe(true);
    await page.screenshot({
      path: "screenshots/16-unified-helper-desktop.png",
    });
    await page.getByRole("button", { name: "Close chat helper" }).click();
  }
  await page.goto("/#/assistant");
  await page.evaluate(() => scrollTo(0, 0));
  const helper = page.locator(".assistant-page");
  await visibleComposer(page, helper, info.project.name === "mobile" ? 72 : 0);
  for (const q of [
    "Where are the Marketing slides?",
    "Draft an attendance query",
    "Why are some sessions missing?",
  ]) {
    await helper
      .getByRole("textbox", { name: "Ask the helper", exact: true })
      .fill(q);
    await helper.getByRole("button", { name: "Send question" }).click();
    await visibleComposer(
      page,
      helper,
      info.project.name === "mobile" ? 72 : 0,
    );
  }
  await expect(helper.getByRole("log")).toContainText("Source:");
  if (info.project.name === "mobile")
    await page.screenshot({ path: "screenshots/16-unified-helper-mobile.png" });
});
