import { useEffect } from "react";
import * as d3 from "d3";
import { useTheme } from "@mui/material/styles";
import { LEARN_CHART } from "../../../const/Learn";
import { scaleFont, scaleMargin } from "../../../utils/d3/chartMargins";
import { formatMillion } from "../../../utils/learn/line";

export type LearnPoint = {
  x: number;
  y: number;
  /** 시험용으로 숨긴 점은 속을 비운다 */
  hidden?: boolean;
};

export type LearnAxis = {
  xDomain: [number, number];
  yDomain: [number, number];
  xTicks: { value: number; label: string }[];
  yTicks: number[];
  xLabel: string;
};

type DrawParams = {
  svgRef: React.RefObject<SVGSVGElement | null>;
  width: number;
  points: LearnPoint[];
  axis: LearnAxis;
  predict: (x: number) => number;
  clipId: string;
};

/** 실제 값은 점으로, 모델의 답은 선으로 그린다 */
const useDrawLearnChart = ({ svgRef, width, points, axis, predict, clipId }: DrawParams) => {
  const { palette, typography } = useTheme();

  useEffect(
    function drawLearnChart() {
      const svg = d3.select(svgRef.current);
      svg.selectAll("*").remove();
      if (width === 0) return;
      const margin = scaleMargin(LEARN_CHART.MARGIN);
      const right = width - margin.right;
      const bottom = LEARN_CHART.HEIGHT - margin.bottom;
      const x = d3.scaleLinear(axis.xDomain, [margin.left, right]);
      const y = d3.scaleLinear(axis.yDomain, [bottom, margin.top]);
      const fontSize = scaleFont(LEARN_CHART.FONT_SIZE);
      const text = svg.append("g").attr("fill", palette.text.secondary)
        .style("font-size", `${fontSize}px`).style("font-family", typography.fontFamily!);

      svg.append("g").selectAll("line").data(axis.yTicks).join("line")
        .attr("x1", margin.left).attr("x2", right).attr("y1", y).attr("y2", y).attr("stroke", palette.surface.border);
      text.append("g").selectAll("text").data(axis.yTicks).join("text")
        .attr("x", margin.left - 8).attr("y", y).attr("dy", "0.35em").attr("text-anchor", "end").text(formatMillion);
      text.append("g").selectAll("text").data(axis.xTicks).join("text")
        .attr("x", ({ value }) => x(value)).attr("y", bottom + fontSize + 6).attr("text-anchor", "middle").text(({ label }) => label);
      text.append("text").attr("x", right).attr("y", bottom + fontSize * 2 + 14).attr("text-anchor", "end").text(axis.xLabel);

      svg.append("g").selectAll("circle").data(points).join("circle")
        .attr("cx", (point) => x(point.x)).attr("cy", (point) => y(point.y)).attr("r", LEARN_CHART.DOT_RADIUS)
        .attr("fill", (point) => (point.hidden ? palette.background.paper : palette.text.secondary))
        .attr("stroke", palette.text.secondary).attr("stroke-width", 2);

      svg.append("clipPath").attr("id", clipId).append("rect")
        .attr("x", margin.left).attr("y", margin.top).attr("width", right - margin.left).attr("height", bottom - margin.top);
      const [start, end] = axis.xDomain;
      const steps = d3.range(LEARN_CHART.LINE_STEPS + 1).map((i) => start + (i / LEARN_CHART.LINE_STEPS) * (end - start));
      /** 발산한 선은 좌표가 너무 커져 그려지지 않으므로 화면 가까이에서 자른다 */
      const limit = LEARN_CHART.HEIGHT * 10;
      const line = d3.line<number>().x((value) => x(value)).y((value) => Math.max(-limit, Math.min(limit, y(predict(value)))));
      svg.append("path").attr("d", line(steps)).attr("clip-path", `url(#${clipId})`).attr("fill", "none")
        .attr("stroke", palette.chart.main).attr("stroke-width", LEARN_CHART.LINE_WIDTH).attr("stroke-linejoin", "round");
    },
    [svgRef, width, points, axis, predict, clipId, palette, typography],
  );
};

export default useDrawLearnChart;
