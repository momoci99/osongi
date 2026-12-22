import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "../../../../theme";
import type { PriceContextManifest } from "../../../../types/priceContext";
import type { DashboardScope } from "../../../../utils/dashboardScope";
import TodayPrice from "..";

const LATEST = "2026-10-28";

const scope: DashboardScope = {
  kind: "national",
  label: "전국",
  contextKey: "전국",
  gradeRows: [
    { gradeKey: "grade1", quantityKg: 0.09, unitPriceWon: 1200000.4 },
    { gradeKey: "grade3Stopped", quantityKg: 20, unitPriceWon: 700000 },
  ],
  weekly: [],
  dayComparison: null,
  kpis: [{ title: "전국 총 판매량", content: "20.09", suffix: "kg" }],
};

const context: PriceContextManifest = {
  latestDate: LATEST,
  seasonStart: "2026-09-15",
  firstYear: 2013,
  scopes: {
    전국: {
      grade1: {
        series: [["2026-10-26", 2000000], [LATEST, 1200000]],
        normal: { min: 220000, median: 400000, max: 540000, years: 9 },
      },
      grade3Stopped: { series: [[LATEST, 700000]], normal: null },
    },
  },
};

const renderToday = (props: Partial<Parameters<typeof TodayPrice>[0]> = {}) =>
  render(
    <ThemeProvider theme={theme}>
      <TodayPrice scope={scope} latestDate={LATEST} context={context} {...props} />
    </ThemeProvider>,
  );

describe("TodayPrice", () => {
  it("가장 높은 등급의 결론을 문장으로 말하고 적은 거래량을 알린다", () => {
    renderToday();
    expect(
      screen.getByText("직전 거래(10/26)보다 40.0% 내렸습니다. 예년 이맘때의 3.0배입니다."),
    ).toBeInTheDocument();
    expect(screen.getByText("거래량이 0.09kg로 적어 참고용입니다.")).toBeInTheDocument();
  });

  it("등급마다 단가·직전 거래 대비·예년 범위를 보여준다", () => {
    renderToday();
    const [first, second] = screen.getAllByRole("listitem");
    expect(within(first).getByText("1,200,000원")).toBeInTheDocument();
    expect(within(first).getByText("10/26 대비")).toBeInTheDocument();
    expect(within(first).getByText("예년 22만~54만원")).toBeInTheDocument();
    expect(within(second).getByText("비교할 거래 없음")).toBeInTheDocument();
    expect(within(second).getByText("예년 기록 부족")).toBeInTheDocument();
  });

  it("맥락을 받지 못해도 시세는 보여준다", () => {
    renderToday({ context: null });
    expect(screen.getByText("1,200,000원")).toBeInTheDocument();
  });

  it("거래가 없으면 안내한다", () => {
    renderToday({ scope: { ...scope, gradeRows: [] } });
    expect(screen.getByText("전국의 최신 공판일 거래가 없습니다.")).toBeInTheDocument();
  });
});
