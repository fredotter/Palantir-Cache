import { at, expect, nav, test, visit } from "./helpers";

test("C1: lot 1029 is eligible and testing is suggested", async ({ page }) => {
  await visit(page, "/review/1029/options");
  const row = page.getByRole("row").filter({ hasText: "Request testing" });
  for (const text of ["Met:Expires within 3 months", "Met:Lot value 10,780 dollars", "Met:No test in the last 12 months", "Suggested"]) {
    await expect(row).toContainText(text);
  }
  await expect(page.getByRole("button", { name: "Request testing", exact: true }).first()).toBeVisible();
});

test("C1: lot 5520 is not eligible; clicking explains and records nothing", async ({ page }) => {
  await visit(page, "/review/5520/options");
  const row = page.getByRole("row").filter({ hasText: "Request testing" });
  await expect(row).toContainText("Not met:Lot value 1,200 dollars, under 10,000");
  await expect(row).toContainText("Up to 30");
  await expect(page.getByRole("button", { name: "Keep and review later", exact: true }).first()).toBeVisible();

  const reason = "This lot is not eligible for testing: lot value under 10,000 dollars";
  // aria-disabled: Playwright needs force to click it, as a person can.
  await page.getByRole("button", { name: "Not eligible: Request testing" }).click({ force: true });
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(reason);
  await page.reload();
  // The whole row says the same.
  await page.getByRole("button", { name: "Request testing", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(reason);
  await expect(page).toHaveURL(at("/review/5520/options"));
  await expect(nav(page, "Expiry review")).toContainText("4");
  await expect(nav(page, "Tests waiting")).toContainText("3");
});

test("C1, C2: lot 4471 testing is eligible, estimates are labelled", async ({ page }) => {
  await visit(page, "/review/4471/options");
  await expect(page.getByRole("row").filter({ hasText: "Request testing" })).toContainText("About 60 days, estimated");
  await page.getByRole("button", { name: "Choose: Request testing" }).click();
  await expect(page.getByRole("heading", { name: "Testing requested" })).toBeVisible();
  await expect(page.getByRole("main")).toContainText("The result takes about 60 days, estimated. This lot expires in 38.");
  await nav(page, "Tests waiting").click();
  await page.getByRole("tab", { name: /Requested/ }).click();
  await expect(page.getByRole("main")).toContainText("Result estimated in 60 days");
  await expect(page.getByRole("main")).toContainText("Requested");
  await nav(page, "History").click();
  await expect(page.getByRole("row").nth(1)).toContainText("Testing requested");
});

test("C3, C4: provenance and scope", async ({ page }) => {
  await visit(page);
  await expect(page.getByRole("main")).toContainText("Synced from LogiCole 6 min ago");
  await expect(page.getByRole("button", { name: /Capt\. Reyes/ })).toHaveText(/Capt\. Reyes\s*3 depots/);
  await page.goto("/review/4471");
  const rate = page.getByRole("main").locator("dl div").filter({ hasText: "Used per day" });
  await expect(rate.locator("dd")).toHaveText(["About 17", "90 day average"]);
  await expect(page.getByRole("main")).toContainText("North depot, this lot");
  await page.goto("/review/2210");
  await expect(page.getByRole("main")).toContainText("East depot, this lot");
});

test("no screen says Nominate", async ({ page }) => {
  await visit(page, "/", { "1029": { kind: "test", at: 1 } });
  for (const path of ["/", "/review", "/review/1029/done", "/review/4471/options", "/review/complete", "/tests", "/transfers", "/history", "/?tour=1"]) {
    await page.goto(path);
    await expect(page.locator("body")).not.toContainText(/nominat/i);
  }
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("body")).not.toContainText(/nominat/i);
  }
});
