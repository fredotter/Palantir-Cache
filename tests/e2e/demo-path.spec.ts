import { at, expect, nav, test } from "./helpers";

test("PRD section 9 demo path", async ({ page }) => {
  await page.goto("/?reset=1&tour=1");
  await page.getByRole("button", { name: "Show me around" }).click();
  for (let step = 2; step <= 8; step++) {
    await expect(page.getByRole("dialog", { name: `Tour step ${step} of 8` })).toBeVisible();
    await page.getByRole("button", { name: step === 8 ? "Finish" : "Next" }).click();
  }
  await expect(page).toHaveURL(at("/"));

  await page.getByRole("link", { name: "Review 4 lots" }).click();
  await expect(page.getByText("64 a day needed to use 2,400 doses in 38 days")).toBeVisible();
  await page.getByRole("link", { name: "See options" }).click();
  await page.getByRole("link", { name: "Transfer to Unit Alpha" }).click();
  await page.getByRole("button", { name: "Request transfer" }).click();
  await expect(page.getByRole("main")).toContainText("810still to review");

  await page.getByRole("link", { name: "Next lot", exact: true }).click();
  await page.getByRole("link", { name: "See options" }).click();
  await page.getByRole("link", { name: "Transfer to Unit Bravo" }).click();
  await page.getByRole("button", { name: "Request transfer" }).click();

  await page.getByRole("link", { name: "Next lot", exact: true }).click();
  await page.getByRole("link", { name: "See options" }).click();
  await page.getByRole("button", { name: "Choose: Nominate for testing" }).click();
  await expect(page.getByRole("heading", { name: "Nominated for testing" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Transfer instead" })).toBeHidden();

  await page.getByRole("link", { name: "Next lot", exact: true }).click();
  await page.getByRole("link", { name: "See options" }).click();
  await page.getByRole("button", { name: "Choose: Keep and review later" }).click();
  await page.getByRole("link", { name: "Finish review" }).click();
  for (const text of ["2,250saved", "290waiting on a test", "30accepted loss", "4 of 4 lots have a step"]) {
    await expect(page.getByRole("main")).toContainText(text);
  }

  await page.getByRole("link", { name: "Back to overview" }).click();
  await expect(nav(page, "Expiry review")).toHaveText("Expiry review0");
  await expect(nav(page, "Tests waiting")).toHaveText("Tests waiting4");
  await expect(nav(page, "Transfers")).toHaveText("Transfers4");
  await nav(page, "History").click();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(11);
});
