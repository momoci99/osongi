import { expect, test } from "@playwright/test";
import { waitForDataReady } from "./helpers";

test("차트에서 기간을 고르면 해석이 바뀌고 주소에 남는다", async ({ page }) => {
  await page.goto("/data-analysis/interpret?year=2024&region=강원&union=양양");
  await waitForDataReady(page);
  const report = page.getByRole("region", { name: "해석" });
  await expect(report).toContainText("2024년 9월 30일 · 양양 1등품");
  await expect(report.getByRole("listitem")).toHaveCount(5);

  const chart = page.getByRole("group", { name: /가격과 물량 차트/ });
  /** 차트 폭을 재기 전에는 크기가 0 이라 끌 자리를 알 수 없다 */
  await expect(chart.locator("circle").first()).toBeVisible();
  const box = (await chart.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.3, box.y + 80);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.6, box.y + 80, { steps: 5 });
  await page.mouse.up();
  await expect(report).toContainText("기간 안의 흐름");
  await expect(page).toHaveURL(/from=2024-\d\d-\d\d&to=2024-\d\d-\d\d/);

  await chart.press("ArrowRight");
  await expect(report).toContainText("직전 거래일과 비교");
});

test("거래가 없는 조합과 등급은 안내를 보여 준다", async ({ page }) => {
  await page.goto("/data-analysis/interpret?year=2013&region=경남&union=거창&grade=mixedGrade");
  await waitForDataReady(page);
  await expect(page.getByText("이 시즌에는 거래 기록이 없습니다")).toBeVisible();
});
