import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "../../../theme";
import RegionBreakdownTable from "../RegionBreakdownTable";

const regionData = [
  { gradeKey: "grade1", quantityKg: 1.84, unitPriceWon: 844507.61 },
  { gradeKey: "grade3Stopped", quantityKg: 13.99, unitPriceWon: 532028.46 },
];

const dayComparison = {
  gradeChanges: [{ gradeKey: "grade1", changePercent: -16.12 }],
} as unknown as Parameters<typeof RegionBreakdownTable>[0]["dayComparison"];

const renderTable = (props: Partial<Parameters<typeof RegionBreakdownTable>[0]> = {}) =>
  render(
    <ThemeProvider theme={theme}>
      <RegionBreakdownTable
        scopeLabel="경북"
        latestDate="2026-10-05"
        regionData={regionData}
        dayComparison={dayComparison}
        {...props}
      />
    </ThemeProvider>,
  );

const rowOf = (text: string) => screen.getByText(text).closest("tr") as HTMLElement;

describe("RegionBreakdownTable", () => {
  it("단가는 소수점 없이 반올림해 보여준다", () => {
    renderTable();
    expect(within(rowOf("1등품")).getByText("844,508")).toBeInTheDocument();
  });

  it("괄호 등급명은 본 등급과 세부 구분을 나눠 보여준다", () => {
    renderTable();
    const row = rowOf("3등품");
    expect(within(row).getByText("생장정지품")).toBeInTheDocument();
  });

  it("좁은 화면용 수량 보조 텍스트를 등급 셀에 함께 렌더한다", () => {
    renderTable();
    expect(within(rowOf("1등품")).getByText("1.84kg")).toBeInTheDocument();
  });

  it("직전 거래일에 없던 등급은 0% 대신 거래 없음으로 표시한다", () => {
    renderTable();
    const cells = within(rowOf("3등품")).getAllByRole("cell");
    expect(cells).toHaveLength(4);
    expect(cells[3]).toHaveTextContent("전일 거래 없음");
  });

  it("데이터가 없으면 안내 문구를 보여준다", () => {
    renderTable({ regionData: [] });
    expect(screen.getByText(/경북의 최신 공판일 거래가 없습니다/)).toBeInTheDocument();
  });
});
