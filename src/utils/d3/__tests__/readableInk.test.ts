import { describe, expect, it } from "vitest";
import gradeShade from "../../../components/AnalysisExplorer/charts/gradeShade";
import { GRADE_OPTIONS } from "../../../const/Common";
import { createAppTheme } from "../../../theme";
import readableInk, { contrastRatio } from "../readableInk";

describe.each(["light", "dark"] as const)("%s 화면", (mode) => {
  const theme = createAppTheme(mode);

  it("진한 칸과 옅은 칸에 서로 다른 글자색을 고른다", () => {
    expect(readableInk(theme.palette.text.primary, theme)).toBe(theme.palette.surface.raised);
    expect(readableInk(theme.palette.surface.raised, theme)).toBe(theme.palette.text.primary);
  });

  it("모든 등급 조각 위 숫자가 읽힌다", () => {
    for (const { value } of GRADE_OPTIONS) {
      const fill = gradeShade(value, theme);
      expect(contrastRatio(fill, readableInk(fill, theme))).toBeGreaterThan(4);
    }
  });

  it("이웃한 등급끼리 명도가 구분된다", () => {
    const fills = GRADE_OPTIONS.map(({ value }) => gradeShade(value, theme));
    for (const [index, fill] of fills.slice(1).entries()) {
      expect(contrastRatio(fills[index], fill)).toBeGreaterThan(1.2);
    }
  });
});
