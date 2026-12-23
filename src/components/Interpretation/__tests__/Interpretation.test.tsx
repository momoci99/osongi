import { ThemeProvider } from "@mui/material/styles";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createAppTheme } from "../../../theme";
import ContributionList from "../ContributionList";
import EngineNote from "../EngineNote";
import UsualBasis from "../UsualBasis";
import QuickPicks from "../QuickPicks";
import { buildLayout, findNearestDay, toSelection } from "../InterpretChart/layout";

const withTheme = (node: React.ReactNode) => render(<ThemeProvider theme={createAppTheme("light")}>{node}</ThemeProvider>);
const day = (date: string, price: number) => ({ date, price, usualPrice: 100, quantity: 10, unusual: false });
const days = [day("2024-09-20", 100), day("2024-09-21", 300), day("2024-09-25", 200)];

describe("차트 선택", () => {
  const layout = buildLayout(days, 800);
  it("가장 가까운 거래일을 고른다", () => {
    expect(findNearestDay(days, layout, 0)).toBe(0);
    expect(findNearestDay(days, layout, 800)).toBe(2);
  });
  it("거꾸로 끌어도 시작과 끝이 바로 선다", () => {
    expect(toSelection(days, 2, 0)).toEqual({ start: "2024-09-20", end: "2024-09-25" });
  });
});

it("바로가기로 가장 비쌌던 날을 고른다", async () => {
  const onSelect = vi.fn();
  withTheme(<QuickPicks days={days} selection={{ start: "2024-09-20", end: "2024-09-20" }} onSelect={onSelect} />);
  await userEvent.click(screen.getByRole("button", { name: "가장 비쌌던 날" }));
  expect(onSelect).toHaveBeenCalledWith({ start: "2024-09-21", end: "2024-09-21" });
});

it("관련이 큰 조건부터 보여 준다", () => {
  withTheme(<ContributionList pending={false} contributions={[{ group: "season", effect: 0.01 }, { group: "place", effect: -0.3 }]} />);
  const items = screen.getAllByRole("listitem");
  expect(items[0]).toHaveTextContent("장소▼ 25.9%");
  expect(items[1]).toHaveTextContent("날짜▲ 1.0%");
});

it("CPU 로 계산한 기기에는 비교 버튼을 보이지 않는다", () => {
  const run = { output: new Float32Array(), device: "cpu" as const, elapsedMs: 12 };
  withTheme(<EngineNote sampleCount={1024} run={run} measureCpu={async () => null} />);
  expect(screen.getByText(/CPU에서.*1,024번 계산 · 12ms/)).toBeInTheDocument();
  expect(screen.queryByRole("button")).toBeNull();
});

it("자세한 계산은 눌러야 펼쳐진다", async () => {
  withTheme(<UsualBasis usualPrice="142만원" items={[{ label: "장소", value: "양양" }]} detail={<p>막대</p>} />);
  expect(screen.getByRole("heading", { name: "142만원은 어떻게 나왔나" })).toBeInTheDocument();
  expect(screen.queryByText("막대")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "계산 자세히 보기" }));
  expect(screen.getByText("막대")).toBeInTheDocument();
});
