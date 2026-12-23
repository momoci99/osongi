import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";

type LabFrameProps = {
  guide: string;
  result: string;
  /** 학습 중에는 매 순간의 값을 소리 내어 읽지 않게 한다 */
  busy?: boolean;
  children: ReactNode;
};

/** 실습 영역. 위아래 금색 줄로 본문과 나눈다 */
const LabFrame = ({ guide, result, busy = false, children }: LabFrameProps) => (
  <Box role="group" aria-label={guide} sx={{ my: 4, py: 2.5, borderBlock: "2px solid", borderColor: "chart.main" }}>
    <Typography>
      <Box component="strong" sx={{ color: "primary.main", mr: 1 }}>해보기</Box>
      {guide}
    </Typography>
    {children}
    <Typography aria-live={busy ? "off" : "polite"} sx={{ mt: 1, fontSize: "1.0625rem", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
      {result}
    </Typography>
  </Box>
);

export default LabFrame;
