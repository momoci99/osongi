import { useId, useRef } from "react";
import { Box } from "@mui/material";
import { LEARN_CHART } from "../../../const/Learn";
import { useContainerWidth } from "../../../utils/d3/useContainerSize";
import useDrawLearnChart, { type LearnAxis, type LearnPoint } from "./useDrawLearnChart";

type LearnChartProps = {
  label: string;
  points: LearnPoint[];
  axis: LearnAxis;
  predict: (x: number) => number;
};

/** 실습에 함께 쓰는 점과 선 차트 */
const LearnChart = ({ label, points, axis, predict }: LearnChartProps) => {
  const { containerRef, width } = useContainerWidth();
  const svgRef = useRef<SVGSVGElement>(null);
  useDrawLearnChart({ svgRef, width, points, axis, predict, clipId: useId() });
  return (
    <Box ref={containerRef} sx={{ height: LEARN_CHART.HEIGHT, my: 1.5 }}>
      <Box component="svg" ref={svgRef} role="img" aria-label={label} width={width} height={LEARN_CHART.HEIGHT} sx={{ display: "block" }} />
    </Box>
  );
};

export default LearnChart;
