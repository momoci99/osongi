import { test, expect } from "@playwright/test";
import { waitForDataReady } from "./helpers";

test.describe("온보딩", () => {
  test("처음 방문해도 시세를 가리지 않고 지역 선택을 함께 보여준다", async ({ page }) => {
    await page.goto("/?season=on");
    await waitForDataReady(page);
    await expect(page.getByRole("region", { name: "내 지역 선택" })).toBeVisible();
    await expect(page.getByText(/전국 등급별 시세/)).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("지역을 누르면 바로 그 지역 시세로 바뀐다", async ({ page }) => {
    await page.goto("/?season=on");
    await waitForDataReady(page);
    await page.getByRole("button", { name: "경북", exact: true }).click();
    await expect(page.getByRole("region", { name: "내 지역 선택" })).toHaveCount(0);
    await expect(page.getByText(/경북 등급별 시세/)).toBeVisible();
  });

  test("전국 보기로 온보딩을 건너뛸 수 있다", async ({ page }) => {
    await page.goto("/?season=on");
    await waitForDataReady(page);
    await page.getByRole("button", { name: "전국 보기" }).click();
    await expect(page.getByRole("region", { name: "내 지역 선택" })).toHaveCount(0);
    await expect(page.getByText(/전국 등급별 시세/)).toBeVisible();
  });
});
