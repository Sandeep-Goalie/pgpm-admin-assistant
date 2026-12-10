import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});
async function persona(page: any, id: string) {
  await page.goto("/#/settings");
  await page.getByLabel("Switch demo persona").selectOption(id);
  await page.goto("/#/");
}
test("all six courses, today, filter, empty day and directory", async ({
  page,
}) => {
  await expect(
    page.getByRole("heading", { name: "A little clarity for your day." }),
  ).toBeVisible();
  await expect(page.locator(".course-card")).toHaveCount(6);
  await expect(page.locator(".demo-banner")).toContainText(
    "Synthetic demo data",
  );
  await page.goto("/#/attendance");
  const before = await page.locator(".completeness").first().innerText();
  await page
    .getByRole("combobox", { name: "Period", exact: true })
    .selectOption("november");
  await expect(
    page.getByText("Showing 1 Nov 2026 to 30 Nov 2026"),
  ).toBeVisible();
  expect(await page.locator(".completeness").first().innerText()).not.toBe(
    before,
  );
  await page
    .getByRole("combobox", { name: "Period", exact: true })
    .selectOption("week");
  await expect(
    page.getByText("Showing 7 Dec 2026 to 13 Dec 2026"),
  ).toBeVisible();
  await page.goto("/#/timetable?day=2026-12-12");
  await expect(page.getByText("No sessions today")).toBeVisible();
  await page.goto("/#/directory");
  await expect(
    page.getByRole("link", { name: /Open WiseNet/ }),
  ).toHaveAttribute("href", "https://wisenet.spjimr.org/login/index.php");
  await expect(
    page.getByRole("link", { name: /Open WiseNet/ }),
  ).toHaveAttribute("target", "_blank");
  await page.getByRole("button", { name: "Open demo link" }).first().click();
  await expect(page.getByRole("status")).toContainText(
    "This would link to Student portal",
  );
});
test("Meera alerts link to course and leave", async ({ page }) => {
  await persona(page, "DEMO-022-002");
  await expect(page.locator(".alert-card")).toHaveCount(2);
  await expect(page.locator(".alert-card").first()).toContainText("78%");
  await expect(page.locator(".alert-card").nth(1)).toContainText("72%");
  await page
    .locator(".alert-card")
    .first()
    .getByRole("link", { name: "View sessions" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Course attendance detail" }),
  ).toBeVisible();
  await page
    .locator("#main")
    .getByRole("link", { name: "Apply for leave", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Apply for leave", exact: true }),
  ).toBeVisible();
});
test("Kabir recording gap to query preview, download, submit and status", async ({
  page,
}) => {
  await persona(page, "DEMO-022-003");
  await page.goto("/#/attendance/c3");
  await expect(
    page.getByRole("heading", { name: "8 of 16 held sessions recorded" }),
  ).toBeVisible();
  await expect(page.getByText(/Last updated 1 Dec 2026/)).toBeVisible();
  await page
    .locator(".session-table article")
    .nth(6)
    .getByRole("link", { name: "Raise a query" })
    .click();
  await expect(page.getByLabel("Session and date")).toHaveValue("c3-s7");
  await page
    .getByLabel("Student statement")
    .fill(
      "Synthetic statement: please review the scanner record for this session.",
    );
  await page.getByRole("button", { name: "Preview draft" }).click();
  await expect(page.locator(".draft-preview")).toContainText(
    "This draft does not decide attendance.",
  );
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download .txt" }).click();
  expect((await download).suggestedFilename()).toBe(
    "attendance-query-draft.txt",
  );
  await page.getByRole("button", { name: "Submit demo" }).click();
  await expect(page.getByText("DEMO-Q-0001", { exact: true })).toBeVisible();
  await expect(
    page.getByText(/Nothing was sent. No attendance record/),
  ).toBeVisible();
  await expect(page.locator(".timeline li")).toHaveCount(5);
  await page.reload();
  await expect(page.getByText("DEMO-Q-0001", { exact: true })).toBeVisible();
});
test("search, helper source, handoff and disable", async ({ page }) => {
  await page.goto("/#/search?q=medical%20leave");
  await expect(
    page.getByRole("heading", { name: "Pages", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Help articles", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Directory", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link")
    .filter({
      has: page.getByRole("heading", { name: "Apply for leave", exact: true }),
    })
    .click();
  await expect(
    page.getByRole("heading", { name: "Apply for leave", exact: true }),
  ).toBeVisible();
  await page.goto("/#/assistant");
  await page
    .getByLabel("Ask Copilot", { exact: true })
    .fill("Where are the Marketing slides?");
  await page.getByRole("button", { name: "Send question" }).click();
  await expect(page.locator(".reply")).toContainText("WiseNet");
  await expect(page.locator(".reply").getByRole("link", { name: "Open WiseNet (new tab)" })).toHaveAttribute("href", "https://wisenet.spjimr.org/login/index.php");
  await expect(page.locator(".reply").getByRole("link", { name: "See where things live" })).toHaveAttribute("href", "#/directory");
  await expect(page.locator(".reply-author")).toHaveText("Copilot");
  await expect(page.locator(".reply .source")).toContainText(
    "Resource Directory",
  );
  await page
    .getByLabel("Ask Copilot", { exact: true })
    .fill("What's my grade in Finance?");
  await page.getByRole("button", { name: "Send question" }).click();
  await expect(page.locator(".handoff")).toContainText(
    "I don't have an approved answer",
  );
  await page.goto("/#/settings");
  await page.getByRole("checkbox", { name: /^Copilot/ }).uncheck();
  await page.goto("/#/");
  await expect(page.locator(".helper-fab")).toHaveCount(0);
  await expect(
    page.locator(".bottom-nav").getByRole("link", { name: "Copilot" }),
  ).toHaveCount(0);
  await expect(page.locator(".course-card")).toHaveCount(6);
});
test("leave validation and local saving, dark mode", async ({ page }) => {
  await page.goto("/#/leave/new");
  await page.getByLabel("From date").fill("2026-12-16");
  await page.getByLabel("Reason").fill("Synthetic medical leave example.");
  await page.getByRole("button", { name: "Save demo leave draft" }).click();
  await expect(page.getByRole("status")).toContainText("on or after");
  await page.getByLabel("From date").fill("2026-12-15");
  await page.getByRole("button", { name: "Save demo leave draft" }).click();
  await expect(page.getByRole("status")).toContainText("DEMO-L-0001");
  await page.goto("/#/settings");
  await page
    .getByRole("combobox", { name: "Theme", exact: true })
    .selectOption("dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
test("pilot tasks persist across navigation and export questionnaire", async ({
  page,
}) => {
  await page.goto("/#/settings");
  await page.getByLabel("Pilot mode", { exact: false }).check();
  for (let i = 0; i < 6; i++) {
    await page.getByRole("button", { name: "Start task", exact: true }).click();
    await page.goto("/#/help");
    await page
      .getByRole("button", { name: "Mark completed", exact: true })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "System Usability Scale" }),
  ).toBeVisible();
  const selects = page.locator(".pilot-body select");
  for (let i = 0; i < 12; i++) await selects.nth(i).selectOption("4");
  await page.getByLabel("Q7. Biggest problem").fill("Synthetic pilot response");
  const d = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export results CSV" }).click();
  expect((await d).suggestedFilename()).toBe("pilot-responses.csv");
});
test("no external runtime network requests or write-back", async ({ page }) => {
  const external: string[] = [];
  const writes: string[] = [];
  page.on("request", (r) => {
    if (
      !r.url().startsWith("http://127.0.0.1:4173") &&
      !r.url().startsWith("data:")
    )
      external.push(r.url());
    if (r.method() !== "GET") writes.push(r.url());
  });
  await page.reload();
  for (const route of [
    "/",
    "/attendance",
    "/timetable",
    "/directory",
    "/help",
    "/assistant",
    "/about",
    "/compare",
  ]) {
    await page.goto("/#" + route);
    await expect(page.locator(".demo-banner")).toBeVisible();
  }
  await page.goto("/#/query/new");
  await page
    .getByLabel("Student statement")
    .fill("Synthetic network verification statement.");
  await page.getByRole("button", { name: "Preview draft" }).click();
  await page.getByRole("button", { name: "Submit demo" }).click();
  await page.goto("/#/leave/new");
  await page.getByLabel("Reason").fill("Synthetic local leave draft.");
  await page.getByRole("button", { name: "Save demo leave draft" }).click();
  expect(external).toEqual([]);
  expect(writes).toEqual([]);
});
test("mobile widths, dark mode and 200 percent text stay within viewport", async ({
  page,
}) => {
  for (const width of [360, 390, 412]) {
    await page.setViewportSize({
      width,
      height: width === 360 ? 800 : width === 412 ? 915 : 844,
    });
    for (const route of [
      "/",
      "/attendance",
      "/attendance/c3",
      "/timetable",
      "/query/new",
      "/leave/new",
      "/search?q=medical",
      "/directory",
      "/assistant",
      "/about",
      "/compare",
      "/settings",
    ]) {
      await page.goto("/#" + route);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${width} ${route}`,
      ).toBe(true);
    }
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = "32px"));
  await page.goto("/#/");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("keyboard session sheet, timetable views and continuous global search", async ({
  page,
}, info) => {
  await page.goto("/#/timetable");
  await page.locator(".session-card").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Week", exact: true }).click();
  await expect(
    page.getByRole("heading", {
      name: "7 Dec 2026 to 13 Dec 2026",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Month", exact: true }).click();
  await expect(page.locator(".calendar-day")).toHaveCount(31);
  if (info.project.name === "desktop") {
    await page.goto("/#/");
    const input = page.getByLabel("Search everything");
    await input.pressSequentially("medical leave");
    await expect(input).toHaveValue("medical leave");
    await expect(
      page.getByRole("heading", { name: "Search results", exact: true }),
    ).toBeVisible();
  }
});
