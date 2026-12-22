import type { ReactNode } from "react";
import { Box } from "@mui/material";

type SummaryBandProps = {
  /** 요약 칸들 */
  children: ReactNode;
  /** 칸 위 머리 줄 (기준 시즌 선택 등) */
  header?: ReactNode;
  /** 칸 아래 경고·기준 설명 */
  footer?: ReactNode;
};

/** 차트 패널 머리글 아래 요약 띠 — 칸이 넘치면 다음 줄로 흐른다 */
const SummaryBand = ({ children, header, footer }: SummaryBandProps) => (
  <Box
    component="section"
    aria-label="요약"
    sx={{
      pt: 2.5,
      pb: 3,
    }}
  >
    {header}
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        /** 칸 폭을 내용에 맞춰야 1280px 화면에서도 마지막 칸이 혼자 다음 줄로 밀리지 않는다 */
        "& > *": { flex: "1 0 auto" },
        columnGap: 3,
        rowGap: 1.5,
      }}
    >
      {children}
    </Box>
    {footer}
  </Box>
);

export default SummaryBand;
