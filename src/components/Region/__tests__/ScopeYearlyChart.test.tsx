import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "../../../theme";
import type { YearStat } from "../../../types/region";
import type { FireEvent } from "../../../utils/wildfire/unionFires";
import ScopeYearlyChart from "../ScopeYearlyChart";

/** jsdom 은 크기를 재지 못해 폭을 고정해야 그래프가 그려진다 */
vi.mock("../../../utils/d3/useContainerSize", () => ({
  useContainerWidth: () => ({ containerRef: { current: null }, width: 600 }),
}));

const year = (value: number, totalQuantityKg: number, avgPricePerKg: number): YearStat => ({
  year: value,
  totalQuantityKg,
  totalAmountWon: totalQuantityKg * avgPricePerKg,
  avgPricePerKg,
});
/** 2019년 기록이 없는 봉화처럼 중간 해가 빈다 */
const yearly = [year(2018, 5000, 200000), year(2020, 3000, 250000), year(2021, 1200, 300000)];

const fire = (seasonYear: number): FireEvent => ({
  eventId: String(seasonYear),
  label: `${seasonYear} 산불`,
  startDate: `${seasonYear}-04-01`,
  seasonYear,
  totalHa: 500,
  counties: ["봉화"],
  source: "산림청",
  affected: [{ union: "봉화", damageHa: 500 }],
});

const renderChart = (props: Partial<Parameters<typeof ScopeYearlyChart>[0]> = {}) =>
  render(
    <ThemeProvider theme={theme}>
      <ScopeYearlyChart yearly={yearly} scopeName="봉화" {...props} />
    </ThemeProvider>,
  );

const chart = () => screen.getByRole("img", { name: /막대 그래프/ });

describe("ScopeYearlyChart", () => {
  it("마지막 해를 먼저 고르고 순위를 말로 쓴다", () => {
    renderChart();

    expect(screen.getByText("2021년 1.2톤.")).toBeInTheDocument();
    expect(screen.getByText(/2018년 이후 가장 적었습니다/)).toBeInTheDocument();
  });

  it("기록이 없는 해는 자리를 비워 둔다", () => {
    renderChart();

    const columns = [...chart().querySelectorAll<SVGRectElement>(".column")];
    const lefts = columns.map((rect) => Number(rect.parentElement?.getAttribute("transform")?.match(/[\d.]+/)?.[0]));
    expect(columns).toHaveLength(3);
    expect(lefts[1] - lefts[0]).toBeCloseTo((lefts[2] - lefts[1]) * 2, 0);
  });

  it("막대와 방향키로 해를, 토글로 값을 바꾼다", () => {
    renderChart();

    fireEvent.click(chart().querySelectorAll(".column")[0]);
    expect(screen.getByText("2018년 5.0톤.")).toBeInTheDocument();
    fireEvent.keyDown(chart(), { key: "ArrowRight" });
    expect(screen.getByText("2020년 3.0톤.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "평균 단가" }));
    expect(screen.getByText("2020년 250,000원.")).toBeInTheDocument();
  });

  it("진행 중인 시즌은 순위를 매기지 않고 점선 테두리로 그린다", () => {
    renderChart({ ongoingYear: 2021 });

    expect(screen.getByText(/아직 진행 중인 시즌입니다/)).toBeInTheDocument();
    expect(chart().querySelectorAll('.column[stroke="none"]')).toHaveLength(2);
  });

  it("기록 범위 안의 산불만 표식과 목록에 싣는다", () => {
    renderChart({ fires: [fire(2015), fire(2020)] });

    expect(chart().querySelectorAll(".fire-markers circle")).toHaveLength(1);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });
});
