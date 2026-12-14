import { expect, test as base, type Page } from "@playwright/test";

/** Every test fails on any console error or uncaught exception. */
export const test = base.extend<{ consoleGuard: void }>({
  consoleGuard: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning" && /hydrat/i.test(m.text())) errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(e.message));
    await use();
    expect(errors).toEqual([]);
  }, { auto: true }],
});
export { expect };

/** Open a page as a returning user (tour already seen), optionally with decisions saved. */
export async function visit(page: Page, path = "/", decisions: Record<string, unknown> = {}) {
  await page.addInitScript((d) => {
    if (sessionStorage.getItem("seeded")) return;
    localStorage.setItem("cache.v1", JSON.stringify({ decisions: d, seen: true }));
    sessionStorage.setItem("seeded", "1");
  }, decisions);
  await page.goto(path);
}

export const nav = (page: Page, name: string) => page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: new RegExp(`^${name}`) });
export const at = (path: string) => (url: URL) => url.pathname + url.search === path;
