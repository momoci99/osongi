import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";

/** 필터가 결과 위로 쌓이는 폭에서 선택 버튼이 화면 끝까지 늘어나지 않게 한다 (px) */
const SIDEBAR_CONTROL_MAX_WIDTH = 560;

type SidebarSectionProps = {
  title: string;
  children: ReactNode;
};

/** 필터 사이드바 한 묶음 — 작은 제목 아래 컨트롤을 세로로 쌓고, 묶음 사이는 구분선 */
const SidebarSection = ({ title, children }: SidebarSectionProps) => (
  <Box
    component="section"
    aria-label={title}
    sx={{
      pb: 2.5,
      "& + &": { pt: 2.5, borderTop: 1, borderColor: "surface.border" },
    }}
  >
    <Typography
      component="h3"
      sx={{
        fontSize: "0.9375rem",
        fontWeight: 700,
        mb: 1.5,
      }}
    >
      {title}
    </Typography>
    <Box sx={{ display: "grid", gap: 1.5, maxWidth: SIDEBAR_CONTROL_MAX_WIDTH }}>{children}</Box>
  </Box>
);

export default SidebarSection;
