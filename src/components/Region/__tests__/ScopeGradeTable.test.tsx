import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "../../../theme";
import type { GradeStat, LatestDailyStat } from "../../../types/region";
import ScopeGradeTable from "../ScopeGradeTable";

const grades: GradeStat[] = [
  { gradeKey: "gradeBelow", quantityKg: 7480, avgUnitPriceWon: 260000 },
  { gradeKey: "grade1", quantityKg: 2500, avgUnitPriceWon: 500000 },
  { gradeKey: "grade3Stopped", quantityKg: 20, avgUnitPriceWon: 400000 },
];
const latestDaily: LatestDailyStat = {
  date: "2026-10-30",
  totalQuantityKg: 0.4,
  grades: [{ gradeKey: "grade1", quantityKg: 0.4, avgUnitPriceWon: 2200000 }],
};

const renderTable = (props: Partial<Parameters<typeof ScopeGradeTable>[0]> = {}) =>
  render(
    <ThemeProvider theme={theme}>
      <ScopeGradeTable seasonYear={2026} grades={grades} latestDaily={latestDaily} {...props} />
    </ThemeProvider>,
  );

describe("ScopeGradeTable", () => {
  it("등급 순서대로 최근 공판일과 시즌 평균을 나란히 보여준다", () => {
    renderTable();

    expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual([
      "1등품",
      "3등품생장정지품",
      "등외품",
    ]);
    expect(screen.getByRole("columnheader", { name: "10월 30일" })).toBeInTheDocument();
    expect(screen.getByText("1등품").closest("tr")).toHaveTextContent("1등품2,200,000원0.4kg500,000원2.5톤25%");
  });

  it("그날 거래가 없던 등급은 줄표로, 작은 비중은 1% 미만으로 쓴다", () => {
    renderTable();

    expect(screen.getByText("생장정지품").closest("tr")).toHaveTextContent("–400,000원20kg1% 미만");
  });

  it("최근 공판일 기록이 없으면 그 열을 만들지 않는다", () => {
    renderTable({ latestDaily: null });

    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["2026 시즌", "비중"]);
  });

  it("기록이 전혀 없으면 안내 문구를 보여준다", () => {
    renderTable({ grades: [], latestDaily: null });

    expect(screen.getByText("2026 시즌에는 등급별 거래 기록이 없습니다.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
