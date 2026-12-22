import { describe, it, expect } from "vitest";
import { theme } from "../../../theme";
import { getGradeColorMap } from "../../../utils/chartUtils";
import {
  buildWeeklySeries,
  getSortedGradeKeys,
  parseWeeklyData,
} from "../DashboardChartWeeklyToggle/seriesBuilder";

const datum = (gradeKey: string) => ({
  date: "2026-10-28",
  gradeKey,
  quantityKg: 1,
  unitPriceWon: 1000,
});

/** 색을 배열 순서로 매기던 때는 3등품 두 종류의 색이 시세표와 반대였다 */
describe("7일 추이 등급 색", () => {
  it.each([
    [["grade1", "grade2", "grade3Stopped", "grade3Estimated", "gradeBelow", "mixedGrade"]],
    [["grade3Estimated", "mixedGrade"]],
  ])("일부 등급이 빠져도 등급 고유색을 쓴다: %j", (gradeKeys) => {
    const data = parseWeeklyData(gradeKeys.map(datum));
    const colors = getGradeColorMap(theme);
    const series = buildWeeklySeries(data, getSortedGradeKeys(data), colors);

    expect(series.map((s) => [s.gradeKey, s.color])).toEqual(
      gradeKeys.map((key) => [key, colors[key]]),
    );
  });
});
