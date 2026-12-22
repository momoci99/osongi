import { DASHBOARD_LAYOUT } from "../../const/DashboardLayout";

/** 왼쪽은 요약과 등급, 오른쪽은 큰 그래프와 비교표. 좁은 화면은 왼쪽 열부터 차례로 쌓는다 */
export const twoColumnSx = {
  display: "grid",
  gridTemplateColumns: { xs: "minmax(0, 1fr)", md: DASHBOARD_LAYOUT.COLUMNS },
  columnGap: { md: 8 },
  rowGap: 5,
} as const;

export const columnSx = { display: "flex", flexDirection: "column", gap: { xs: 5, md: 6 }, minWidth: 0 } as const;
