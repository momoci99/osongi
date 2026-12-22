import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "../../../theme";
import type { ScopeLinkItem } from "../../../types/region";
import ScopeRankList from "../ScopeRankList";

const item = (name: string, price: number | null, quantity: number | null): ScopeLinkItem => ({
  name,
  path: `/region/경북/${name}`,
  region: "경북",
  avgPricePerKg: price,
  totalQuantityKg: quantity,
});
const items = [item("울진", 270000, 30000), item("봉화", 300000, 12000), item("영천", null, null)];

const renderList = (props: Partial<Parameters<typeof ScopeRankList>[0]> = {}) =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <ScopeRankList title="산림조합" items={items} {...props} />
      </MemoryRouter>
    </ThemeProvider>,
  );

describe("ScopeRankList", () => {
  it("거래가 있는 조합만 순위와 함께 표에 싣는다", () => {
    renderList();

    const rows = within(screen.getByRole("table")).getAllByRole("rowheader");
    expect(rows.map((row) => row.textContent)).toEqual(["1울진", "2봉화"]);
    expect(rows[0].closest("tr")).toHaveTextContent("30.0톤270,000원");
  });

  it("거래가 없는 조합도 링크는 남긴다", () => {
    renderList();

    expect(screen.getByText("이번 시즌 거래 없음")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "영천" })).toHaveAttribute("href", "/region/경북/영천");
  });

  it("모두 거래가 없으면 표 없이 링크만 보여준다", () => {
    renderList({ items: items.slice(2) });

    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "영천" })).toBeInTheDocument();
  });

  it("기준 단가를 주면 차이를 부호와 함께 쓰고, 1% 미만은 비슷함으로 묶는다", () => {
    renderList({ compareTo: { name: "봉화", priceWon: 300000 } });

    expect(screen.getByRole("columnheader", { name: "봉화 대비" })).toBeInTheDocument();
    expect(screen.getByText("▼ 10.0%")).toBeInTheDocument();
    expect(screen.getByText("비슷함")).toBeInTheDocument();
  });

  it("막대는 정렬 기준 값을 0부터 그린다", () => {
    const { rerender } = renderList();
    expect(screen.getAllByTestId("rank-bar")[1]).toHaveStyle({ width: "40%" });

    rerender(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <ScopeRankList title="산림조합" items={items} metric="price" />
        </MemoryRouter>
      </ThemeProvider>,
    );
    expect(screen.getAllByTestId("rank-bar")[0]).toHaveStyle({ width: "90%" });
  });

  it("showRegion 을 켜면 지역명을 함께 쓴다", () => {
    renderList({ showRegion: true });

    expect(screen.getAllByText("경북")).toHaveLength(2);
  });
});
