import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});
test("header theme toggle persists and charts have accessible counts", async ({
  page,
}, info) => {
  await expect(page.locator(".attendance-donut")).toHaveCount(6);
  await expect(page.locator(".attendance-donut").first()).toHaveAttribute(
    "aria-label",
    /17 of 18/,
  );
  await page
    .getByRole("button", { name: "Switch to dark theme", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Switch to light theme", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({
    path: `screenshots/13-dark-theme-${info.project.name}.png`,
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Switch to light theme", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
test("Present rows cannot start queries, other states can", async ({
  page,
}) => {
  await page.goto("/#/attendance/c3");
  const rows = page.locator(".session-table article");
  await expect(
    rows.nth(0).getByRole("button", { name: /Raise a query/ }),
  ).toBeDisabled();
  await expect(
    rows.nth(1).getByRole("link", { name: "Raise a query", exact: true }),
  ).toBeVisible();
  await rows
    .nth(1)
    .getByRole("link", { name: "Raise a query", exact: true })
    .click();
  await expect(page.getByLabel("Session and date")).toHaveValue("c3-s2");
  await page.goto("/#/query/new?session=c3-s1");
  await expect(
    page.getByRole("button", { name: "Preview draft", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByText(
      "This session is marked Present. Select a different session to raise an attendance query.",
    ),
  ).toBeVisible();
});
test("saved leave can be demo submitted and tracked after reload", async ({
  page,
}, info) => {
  await page.goto("/#/leave/new");
  await page
    .getByLabel("Reason")
    .fill("Synthetic leave request for a medical appointment.");
  await page.getByRole("button", { name: "Save demo leave draft" }).click();
  await page.getByRole("link", { name: "View leave status" }).click();
  await expect(
    page.getByRole("heading", { name: "Leave status (demo)" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Submit saved leave demo" }).click();
  await expect(page.locator(".timeline .complete")).toHaveCount(2);
  await page.reload();
  await expect(page.locator(".timeline .complete")).toHaveCount(2);
  await expect(
    page.getByText(/Nothing was sent. No leave was approved/),
  ).toBeVisible();
  await page.screenshot({
    path: `screenshots/14-leave-status-${info.project.name}.png`,
    fullPage: true,
  });
  await page.goto("/#/leave/new");
  await page.getByLabel("Reason").fill("Another synthetic leave request.");
  await page.getByRole("button", { name: "Submit leave demo" }).click();
  await expect(page.getByText("DEMO-L-0002", { exact: true })).toBeVisible();
});
test("separate mobile prototype has a phone interface at desktop and mobile sizes", async ({
  page,
}, info) => {
  await page.goto("/mobile.html");
  const app = page.frameLocator("iframe");
  await expect(
    app.getByRole("navigation", { name: "Mobile navigation" }),
  ).toBeVisible();
  await expect(
    app.getByRole("heading", { name: "A little clarity for your day." }),
  ).toBeVisible();
  const frame = page.locator("iframe");
  const width = await frame.evaluate((e) => e.getBoundingClientRect().width);
  expect(width).toBeLessThanOrEqual(412);
  if (info.project.name === "desktop")
    await expect(
      page.getByRole("heading", {
        name: "PGPM Admin Assistant: mobile prototype",
      }),
    ).toBeVisible();
  await page.screenshot({
    path: `screenshots/15-mobile-prototype-${info.project.name}.png`,
    fullPage: true,
  });
});
