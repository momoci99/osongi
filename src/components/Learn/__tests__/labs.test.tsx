import { ThemeProvider } from "@mui/material/styles";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { createAppTheme } from "../../../theme";
import DescentLab from "../labs/DescentLab";
import SeasonNetLab from "../labs/SeasonNetLab";

const withTheme = (node: React.ReactNode) => render(<ThemeProvider theme={createAppTheme("light")}>{node}</ThemeProvider>);

it("학습률을 키우면 발산을 알리고 처음부터 다시 할 수 있다", async () => {
  withTheme(<DescentLab />);
  await userEvent.click(screen.getByRole("button", { name: "한 걸음" }));
  expect(screen.getByText(/^1걸음: w/)).toBeInTheDocument();
  fireEvent.change(screen.getByRole("slider", { name: "학습률" }), { target: { value: 1.2 } });
  await userEvent.click(screen.getByRole("button", { name: "50걸음" }));
  expect(screen.getByText(/발산했습니다/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "처음부터" }));
  expect(screen.getByText(/^0걸음: w 0.20/)).toBeInTheDocument();
});

it("노드 수를 바꾸면 학습을 처음부터 다시 한다", async () => {
  withTheme(<SeasonNetLab />);
  await userEvent.click(screen.getByRole("button", { name: "학습 시작" }));
  expect(await screen.findByRole("button", { name: "더 학습하기" }, { timeout: 10000 })).toBeEnabled();
  expect(screen.getByText(/^3,000걸음/)).toBeInTheDocument();
  fireEvent.change(screen.getByRole("slider", { name: "노드 수" }), { target: { value: 8 } });
  expect(screen.getByText(/^0걸음/)).toBeInTheDocument();
}, 15000);
