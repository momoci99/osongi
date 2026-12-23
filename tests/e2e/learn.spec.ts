import { expect, test } from "@playwright/test";

test("시세 해석에서 학습 자료로 들어가 신경망을 학습시킨다", async ({ page }) => {
  await page.goto("/interpret");
  await page.getByRole("link", { name: "직접 움직여 보며 배우기" }).click();
  await expect(page).toHaveURL("/learn");
  await page.getByRole("button", { name: "학습 시작" }).click();
  await expect(page.getByText(/^3,000걸음: 배운 점/)).toBeVisible({ timeout: 30000 });
});

test("장 주소로 바로 들어가면 그 장이 보인다", async ({ page }) => {
  await page.goto("/learn#c5");
  await expect(page.getByRole("heading", { name: /^5\. / })).toBeInViewport();
});
