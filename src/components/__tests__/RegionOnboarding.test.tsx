import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "../../theme";
import { useSettingsStore } from "../../stores/useSettingsStore";
import RegionOnboarding from "../RegionOnboarding";

const renderOnboarding = () =>
  render(
    <ThemeProvider theme={theme}>
      <RegionOnboarding />
    </ThemeProvider>,
  );

describe("RegionOnboarding", () => {
  beforeEach(() => {
    useSettingsStore.setState({ myRegion: null, myUnion: null, hasCompletedOnboarding: false });
  });

  it("화면을 가리는 다이얼로그를 띄우지 않는다", () => {
    renderOnboarding();
    expect(screen.getByRole("region", { name: "내 지역 선택" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it.each([
    ["경북", "경북"],
    ["전국 보기", null],
  ])("%s 한 번 누르면 저장하고 사라진다", async (name, region) => {
    renderOnboarding();
    await userEvent.click(screen.getByRole("button", { name }));

    expect(useSettingsStore.getState()).toMatchObject({ myRegion: region, hasCompletedOnboarding: true });
    expect(screen.queryByRole("region", { name: "내 지역 선택" })).toBeNull();
  });
});
