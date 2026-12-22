import { test, expect } from "@playwright/test";
import { waitForDataReady } from "./helpers";

test.describe("첫 방문", () => {
  test("묻는 창 없이 전국 시세를 바로 보여준다", async ({ page }) => {
    await page.goto("/?season=on");
    await waitForDataReady(page);
    await expect(page.getByText(/전국 등급별 시세/)).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("지역을 누르면 바꾸고 다음 방문에도 기억한다", async ({ page }) => {
    await page.goto("/?season=on");
    await waitForDataReady(page);
    await page.getByRole("button", { name: "경북", exact: true }).click();
    await page.reload();
    await waitForDataReady(page);
    await expect(page.getByRole("button", { name: "경북", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
