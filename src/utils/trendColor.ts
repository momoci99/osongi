import type { Theme } from "@mui/material/styles";

/** 주식 시세처럼 오르면 빨강, 내리면 파랑. 변화가 없으면 보조 글자색 */
const trendColor = ({ palette }: Theme, change: number): string => {
  if (change > 0) return palette.chart.up;
  return change < 0 ? palette.chart.down : palette.text.secondary;
};

export default trendColor;
