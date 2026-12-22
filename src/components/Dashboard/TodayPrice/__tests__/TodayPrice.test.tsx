import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@mui/material/styles";
import { MemoryRouter } from "react-router";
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
  weekly: [
    { date: "2026-10-26", gradeKey: "grade1", quantityKg: 0.5, unitPriceWon: 2000000 },
    { date: LATEST, gradeKey: "grade1", quantityKg: 0.09, unitPriceWon: 1200000 },
    { date: LATEST, gradeKey: "grade3Stopped", quantityKg: 20, unitPriceWon: 700000 },
  ],
  dayComparison: null,
  kpis: [{ title: "전국 총 판매량", content: "20.09", suffix: "kg" }],
  peers: [
    { union: "양양", region: "강원", rows: [{ gradeKey: "grade3Stopped", quantityKg: 12, unitPriceWon: 750000 }] },
    {
      union: "봉화",
      region: "경북",
      rows: [
        { gradeKey: "grade1", quantityKg: 0.09, unitPriceWon: 1200000.4 },
        { gradeKey: "grade3Stopped", quantityKg: 8, unitPriceWon: 625000 },
      ],
    },
  ],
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
    <MemoryRouter><ThemeProvider theme={theme}>
      <TodayPrice scope={scope} latestDate={LATEST} context={context} {...props} />
    </ThemeProvider></MemoryRouter>,
  );

const gradeButton = (name: RegExp) => screen.getByRole("button", { name });

describe("TodayPrice", () => {
  it("가장 높은 등급의 결론을 문장으로 말하고 적은 거래량을 알린다", () => {
    renderToday();
    expect(gradeButton(/^1등품/)).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByText(/^직전 거래\(10\/26\)보다/),
    ).toHaveTextContent("직전 거래(10/26)보다 40.0% 내렸습니다. 예년 이맘때의 3.0배입니다.");
    expect(screen.getByText("40.0% 내렸습니다")).toHaveStyle({ color: theme.palette.chart.down });
    expect(screen.getByText("0.09kg만 거래돼 참고용입니다.")).toBeInTheDocument();
  });

  it("목록에 등급마다 단가와 직전 거래 대비를 보여준다", () => {
    renderToday();
    const first = gradeButton(/^1등품/);
    expect(within(first).getByText("1,200,000원")).toBeInTheDocument();
    expect(within(first).getByText("▼ 40.0%")).toBeInTheDocument();
    expect(within(gradeButton(/^3등품/)).getByText("비교할 거래 없음")).toBeInTheDocument();
  });

  it("등급을 누르면 그래프와 최근 거래가 그 등급으로 바뀐다", async () => {
    renderToday();
    await userEvent.click(gradeButton(/^3등품/));
    expect(screen.getByRole("img", { name: /^3등품 이번 시즌 단가 그래프/ })).toBeInTheDocument();
    expect(screen.getByText("예년과 비교할 기록이 부족합니다.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "3등품 생장정지품 최근 7일" })).toBeInTheDocument();
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(2);
  });

  it("조합 비교도 고른 등급을 따라 바뀐다", async () => {
    renderToday();
    expect(screen.getByText(/봉화 조합 한 곳뿐/)).toBeInTheDocument();
    await userEvent.click(gradeButton(/^3등품/));
    expect(screen.getByRole("heading", { name: "조합별 3등품 생장정지품 시세" })).toBeInTheDocument();
    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
      expect.stringMatching(/^양양강원/),
      expect.stringMatching(/^봉화경북/),
    ]);
  });

  it("고른 등급이 새 범위에 없으면 가장 높은 등급으로 돌아간다", async () => {
    const { rerender } = renderToday();
    await userEvent.click(gradeButton(/^3등품/));
    rerender(
      <MemoryRouter><ThemeProvider theme={theme}>
        <TodayPrice
          scope={{ ...scope, gradeRows: scope.gradeRows.slice(0, 1) }}
          latestDate={LATEST}
          context={context}
        />
      </ThemeProvider></MemoryRouter>,
    );
    expect(gradeButton(/^1등품/)).toHaveAttribute("aria-pressed", "true");
  });

  it("맥락을 받지 못해도 시세는 보여주고 그래프만 뺀다", () => {
    renderToday({ context: null });
    expect(within(gradeButton(/^1등품/)).getByText("1,200,000원")).toBeInTheDocument();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("거래가 없으면 안내한다", () => {
    renderToday({ scope: { ...scope, gradeRows: [] } });
    expect(screen.getByText("전국의 최신 공판일 거래가 없습니다.")).toBeInTheDocument();
  });
});
