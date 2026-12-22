import { test, expect } from "@playwright/test";
import { setupMyRegion, waitForDataReady } from "./helpers";
import { TEST_IDS } from "../../src/test-ids";

test.describe("대시보드", () => {
  test.beforeEach(async ({ page }) => {
    await setupMyRegion(page);
  });

  /** 시즌 판별은 최신 데이터 날짜에 달려 있어 ?season 쿼리로 고정한다 */
  test("시즌 외에는 지난 시즌 결산을 보여준다", async ({ page }) => {
    await page.goto("/?season=off");
    await waitForDataReady(page);
    await expect(page.getByRole("heading", { name: /\d{4}년 시즌 결산/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: /등급별 시세/ })).toHaveCount(0);
  });

  test("시즌 중에는 공판일과 등급별 시세를 보여준다", async ({ page }) => {
    await page.goto("/?season=on");
    await waitForDataReady(page);
    await expect(page.getByText(/\d+월 \d+일 공판/)).toBeVisible();
    await expect(page.getByRole("heading", { name: /시즌 결산/ })).toHaveCount(0);
  });

  test("전체 데이터셋을 받지 않는다", async ({ page }) => {
    const requested: string[] = [];
    page.on("request", (request) => requested.push(request.url()));
    await page.goto("/?season=on");
    await waitForDataReady(page);
    await page.waitForLoadState("networkidle");
    expect(requested.filter((url) => url.includes("complete-dataset"))).toEqual([]);
  });

  test("등급을 누르면 그 등급의 그래프로 바뀐다", async ({ page }) => {
    await page.goto("/?season=on");
    await waitForDataReady(page);
    const regions = page.getByTestId(TEST_IDS.REGION_SELECT);
    await regions.getByRole("button", { name: "전국" }).click();
    await page.getByRole("button", { name: /^혼합품/ }).click();
    await expect(page.getByRole("img", { name: /^혼합품 이번 시즌 단가 그래프/ })).toBeVisible();
  });

  test("저장된 내 지역이 선택되어 있다", async ({ page }) => {
    await page.goto("/");
    await waitForDataReady(page);
    await expect(
      page.getByTestId(TEST_IDS.REGION_SELECT).getByRole("button", { name: "강원" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
