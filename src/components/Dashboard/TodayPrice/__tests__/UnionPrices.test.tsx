import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@mui/material/styles";
import { MemoryRouter } from "react-router";
import { unionPath } from "../../../../const/Regions";
import { theme } from "../../../../theme";
import type { UnionPrice } from "../../../../utils/unionPrices";
import UnionPrices from "../UnionPrices";

const price = (union: string, unitPriceWon: number, quantityKg = 5): UnionPrice => ({
  union,
  region: "경북",
  quantityKg,
  unitPriceWon,
  isLowVolume: quantityKg < 1,
  previous: null,
});

const UNIONS = ["의성", "안동", "청송", "영덕", "포항", "청도", "상주", "문경", "예천", "영주", "봉화", "울진"];
const many = UNIONS.map((union, index) => price(union, 1000000 - index * 10000));

const renderPrices = (prices: UnionPrice[], myUnion: string | null = null) =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <UnionPrices prices={prices} gradeName="1등품" showRegion={false} myUnion={myUnion} />
      </MemoryRouter>
    </ThemeProvider>,
  );

describe("UnionPrices", () => {
  it("줄마다 단가를 보여주고 조합 화면으로 잇는다", () => {
    renderPrices([price("울진", 800000), price("봉화", 400000)]);
    const link = screen.getByRole("link", { name: /^울진/ });
    expect(link).toHaveAttribute("href", unionPath("경북", "울진"));
    expect(within(link).getByText("800,000원")).toBeInTheDocument();
    const [first, second] = screen.getAllByTestId("union-price-bar");
    expect(first).toHaveStyle({ width: "100%" });
    expect(second).toHaveStyle({ width: "50%" });
  });

  it("한 곳만 거래됐으면 순위 대신 문장으로 알린다", () => {
    renderPrices([price("포항", 2200000, 0.29)]);
    expect(screen.getByText(/포항 조합 한 곳뿐/)).toBeInTheDocument();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("많으면 접되 내 조합은 남기고, 누르면 모두 편다", async () => {
    renderPrices(many, "울진");
    expect(screen.getAllByRole("listitem")).toHaveLength(9);
    expect(screen.getByRole("link", { name: /^울진/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "나머지 3곳 보기" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(12);
    expect(screen.getByRole("button", { name: "접기" })).toHaveAttribute("aria-expanded", "true");
  });

  it("1kg 미만 거래가 있을 때만 참고용이라고 덧붙인다", () => {
    const { unmount } = renderPrices([price("울진", 800000), price("봉화", 400000)]);
    expect(screen.queryByText(/참고용입니다/)).toBeNull();
    unmount();
    renderPrices([price("울진", 800000, 0.3), price("봉화", 400000)]);
    expect(screen.getByText(/참고용입니다/)).toBeInTheDocument();
  });

  it("거래가 없으면 아무것도 그리지 않는다", () => {
    renderPrices([]);
    expect(screen.queryByRole("heading")).toBeNull();
  });
});
