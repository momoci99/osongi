import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "../../../theme";
import { makeScopeStats } from "../../../test-fixtures/region";
import { buildScopeNarrative } from "../../../utils/regionNarrative";
import RegionTabs from "../RegionTabs";
import ScopeHeadline from "../ScopeHeadline";
import ScopeNarrative from "../ScopeNarrative";

const wrap = (node: React.ReactNode) =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>{node}</MemoryRouter>
    </ThemeProvider>,
  );

describe("RegionTabs", () => {
  it("전국과 세 지역을 링크로 잇고 지금 지역을 알린다", () => {
    wrap(<RegionTabs region="경북" note="10월 30일 공판까지" />);

    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/region",
      "/region/강원",
      "/region/경북",
      "/region/경남",
    ]);
    expect(screen.getByRole("link", { name: "경북" })).toHaveAttribute("aria-current", "page");
  });

  it("조합 화면에서는 소속 지역을 상위 화면으로 표시한다", () => {
    wrap(<RegionTabs region="경북" isUnionPage note="" />);

    expect(screen.getByRole("link", { name: "경북" })).toHaveAttribute("aria-current", "true");
  });
});

describe("ScopeHeadline", () => {
  it("제목은 h1, 단가와 앞 시즌 대비 변화를 함께 쓴다", () => {
    wrap(
      <ScopeHeadline
        title="봉화 송이 시세"
        caption="2025 시즌 1kg 평균"
        priceWon={300000}
        change={{ fromYear: 2024, percent: 7.14 }}
      />,
    );

    expect(screen.getByRole("heading", { level: 1, name: "봉화 송이 시세" })).toBeInTheDocument();
    expect(screen.getByText("300,000원")).toBeInTheDocument();
    expect(screen.getByText("▲ 7.1%")).toHaveStyle({ color: theme.palette.chart.up });
  });

  it("기록이 없으면 숫자 대신 기록 없음을 쓴다", () => {
    wrap(<ScopeHeadline title="봉화 송이 시세" caption="2026 시즌 1kg 평균" priceWon={null} />);

    expect(screen.getByText("기록 없음")).toBeInTheDocument();
  });
});

describe("ScopeNarrative", () => {
  it("접혀 있어도 요약 문단이 모두 DOM 에 남는다", () => {
    const stats = makeScopeStats();
    const { container } = wrap(<ScopeNarrative stats={stats} />);

    expect(container.querySelector("details")).not.toHaveAttribute("open");
    for (const paragraph of buildScopeNarrative(stats)) {
      expect(screen.getByText(paragraph)).toBeInTheDocument();
    }
  });
});
