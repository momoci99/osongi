import { expect, test } from "@playwright/test";
import { waitForDataReady } from "./helpers";

test("차트에서 기간을 고르면 해석이 바뀌고 주소에 남는다", async ({ page }) => {
  await page.goto("/data-analysis/interpret?year=2024&region=강원&union=양양");
  await waitForDataReady(page);
  const report = page.getByRole("region", { name: "해석" });
  await expect(report).toContainText("2024년 9월 30일 · 양양 1등품");
  await expect(report.getByRole("heading", { level: 2 })).toHaveText("직전 시세로 보면 139만원쯤인데, 160만원에 거래됐습니다");
  await expect(report.getByRole("listitem")).toHaveCount(0);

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

  await report.getByRole("button", { name: "계산 자세히 보기" }).click();
  await expect(report.getByRole("listitem")).toHaveCount(6);
});

test("거래가 없는 조합과 등급은 안내를 보여 준다", async ({ page }) => {
  await page.goto("/data-analysis/interpret?year=2013&region=경남&union=거창&grade=mixedGrade");
  await waitForDataReady(page);
  await expect(page.getByText("이 시즌에는 거래 기록이 없습니다")).toBeVisible();
});

test("다른 날을 눌러도 이전 선택이 다시 보이지 않는다", async ({ page }) => {
  await page.goto("/data-analysis/interpret?year=2024&region=강원&union=양양");
  await waitForDataReady(page);
  const chart = page.getByRole("group", { name: /가격과 물량 차트/ });
  await expect(chart.locator("circle").first()).toBeVisible();

  /** 차트를 다시 그릴 때마다 선택 띠의 위치를 적어 둔다. 띠는 막대보다 먼저 그려지는 첫 사각형이다 */
  await chart.evaluate((svg) => {
    const positions: string[] = [];
    Object.assign(window, { bandPositions: positions });
    new MutationObserver(() => {
      const x = svg.querySelector("rect")?.getAttribute("x");
      if (x && positions.at(-1) !== x) positions.push(x);
    }).observe(svg, { childList: true });
  });
  const box = (await chart.boundingBox())!;
  for (const ratio of [0.7, 0.5]) {
    await page.mouse.click(box.x + box.width * ratio, box.y + 80);
    await page.waitForTimeout(300);
  }
  const positions = await page.evaluate(() => (window as unknown as { bandPositions: string[] }).bandPositions);
  expect(positions).toHaveLength(2);
});
