import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "../../../theme";
import TemplateBar from "../TemplateBar";

const renderBar = (props: Partial<Parameters<typeof TemplateBar>[0]> = {}) =>
  render(
    <ThemeProvider theme={theme}>
      <TemplateBar activeId={null} onSelect={vi.fn()} {...props} />
    </ThemeProvider>,
  );

describe("TemplateBar", () => {
  it("고른 템플릿이 답하는 질문을 문장으로 보여준다", () => {
    renderBar({ activeId: "thisYearVsNormal" });

    expect(screen.getByRole("button", { name: "올해 vs 평년" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("올해 1등품 시세가 예년보다 높은가?")).toBeInTheDocument();
  });

  it("템플릿과 다른 조건이면 직접 고른 조건임을 알린다", () => {
    renderBar();

    expect(screen.getByText("직접 고른 조건으로 보고 있습니다.")).toBeInTheDocument();
  });

  it("누르면 템플릿을, 올리면 미리 계산할 템플릿을 알린다", () => {
    const onSelect = vi.fn();
    const onPrefetch = vi.fn();
    renderBar({ onSelect, onPrefetch });
    const tab = screen.getByRole("button", { name: "조합 순위" });

    fireEvent.pointerEnter(tab);
    fireEvent.click(tab);
    expect(onPrefetch).toHaveBeenCalledWith("unionRank");
    expect(onSelect).toHaveBeenCalledWith("unionRank");
  });
});
