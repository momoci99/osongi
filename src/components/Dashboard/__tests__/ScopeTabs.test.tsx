import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "../../../theme";
import { useSettingsStore } from "../../../stores/useSettingsStore";
import ScopeTabs from "../ScopeTabs";

const renderTabs = () =>
  render(
    <ThemeProvider theme={theme}>
      <ScopeTabs note="10월 30일 공판" />
    </ThemeProvider>,
  );

const tab = (name: string) => screen.getByRole("button", { name });

describe("ScopeTabs", () => {
  beforeEach(() => {
    useSettingsStore.setState({ myRegion: "경북", myUnion: "봉화" });
  });

  it("전국을 누르면 지역과 조합을 비운다", async () => {
    renderTabs();
    await userEvent.click(tab("전국"));
    expect(useSettingsStore.getState()).toMatchObject({ myRegion: null, myUnion: null });
    expect(tab("전국")).toHaveAttribute("aria-pressed", "true");
  });

  it("고른 지역을 다시 눌러도 선택과 조합이 풀리지 않는다", async () => {
    renderTabs();
    await userEvent.click(tab("경북"));
    expect(useSettingsStore.getState()).toMatchObject({ myRegion: "경북", myUnion: "봉화" });
  });
});
