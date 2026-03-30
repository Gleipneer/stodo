import { expect, test } from "@playwright/test";

test.describe("STODO web UI", () => {
  test("loads demo plan and navigates core routes", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "STODO Demo Project" })).toBeVisible({
      timeout: 30_000,
    });

    await page.getByRole("link", { name: "Sources" }).click();
    await expect(page.getByRole("heading", { name: "Sources" })).toBeVisible();

    await page.getByRole("link", { name: "Review" }).click();
    await expect(page.getByRole("heading", { name: "Review" })).toBeVisible();

    await page.getByRole("link", { name: "Tools" }).click();
    await expect(page.getByRole("heading", { name: "Tools" })).toBeVisible();

    await page.getByRole("link", { name: "Settings" }).click();
    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
    await expect(
      page.getByText("OpenAI pipeline controls appear when you run STODO inside the Tauri desktop shell"),
    ).toBeVisible();
  });
});
