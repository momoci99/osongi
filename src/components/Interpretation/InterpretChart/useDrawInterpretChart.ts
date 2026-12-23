import { useEffect } from "react";
import * as d3 from "d3";
import { useTheme } from "@mui/material/styles";
import { INTERPRET_CHART } from "../../../const/Interpretation";
import { scaleFont } from "../../../utils/d3/chartMargins";
import formatManwon from "../../../utils/formatManwon";
import type { DateSelection, SeasonDay } from "../../../utils/interpretation/season";
import { toDate } from "./layout";
import type { ChartLayout } from "./layout";

type DrawParams = {
  svgRef: React.RefObject<SVGSVGElement | null>;
  days: SeasonDay[];
  layout: ChartLayout | null;
  selection: DateSelection;
};

/** 가격 선, 통상 가격 점선, 물량 막대, 선택 띠를 그린다 */
const useDrawInterpretChart = ({ svgRef, days, layout, selection }: DrawParams) => {
  const { palette, typography } = useTheme();

  useEffect(
    function drawInterpretChart() {
      const svg = d3.select(svgRef.current);
      svg.selectAll("*").remove();
      if (!layout) return;
      const { width, height, margin, x, price, quantity, priceBottom, barWidth } = layout;
      const isPicked = ({ date }: SeasonDay) => date >= selection.start && date <= selection.end;
      const fontSize = scaleFont(INTERPRET_CHART.AXIS_FONT_SIZE);
      const xOf = ({ date }: SeasonDay) => x(toDate(date));

      const axisText = <T extends d3.BaseType, D, P extends d3.BaseType>(texts: d3.Selection<T, D, P, unknown>) =>
        texts.attr("fill", palette.text.secondary).style("font-size", `${fontSize}px`).style("font-family", typography.fontFamily!);

      const drawGrid = (scale: d3.ScaleLinear<number, number>, ticks: number[], format: (value: number) => string) => {
        const nodes = svg.append("g").selectAll("g").data(ticks).join("g").attr("transform", (tick) => `translate(0,${scale(tick)})`);
        nodes.append("line").attr("x1", margin.left).attr("x2", width - margin.right).attr("stroke", palette.surface.border);
        axisText(nodes.append("text").attr("x", margin.left - 8).attr("dy", "0.35em").attr("text-anchor", "end").text(format));
      };
      drawGrid(price, price.ticks(INTERPRET_CHART.Y_TICKS), formatManwon);
      drawGrid(quantity, quantity.ticks(INTERPRET_CHART.QUANTITY_TICKS), d3.format("~s"));

      axisText(svg.append("text").attr("x", margin.left).attr("y", priceBottom + INTERPRET_CHART.PANEL_GAP - 10).text("물량 (kg)"));
      const tickCount = Math.max(2, Math.floor((width - margin.left - margin.right) / INTERPRET_CHART.X_TICK_WIDTH));
      axisText(
        svg.append("g").selectAll("text").data(x.ticks(tickCount)).join("text")
          .attr("x", (tick) => x(tick)).attr("y", height - 8).attr("text-anchor", "middle")
          .text((tick) => `${tick.getMonth() + 1}.${tick.getDate()}`),
      );

      const picked = days.filter(isPicked);
      if (picked.length > 0) {
        const center = (xOf(picked[0]) + xOf(picked[picked.length - 1])) / 2;
        const span = xOf(picked[picked.length - 1]) - xOf(picked[0]) + barWidth + INTERPRET_CHART.BAR_GAP * 2;
        const bandWidth = Math.max(INTERPRET_CHART.MIN_SELECTION_WIDTH, span);
        svg.append("rect").attr("x", center - bandWidth / 2).attr("width", bandWidth).attr("y", margin.top)
          .attr("height", height - margin.top - margin.bottom).attr("rx", 4).attr("fill", palette.action.selected);
      }

      svg.append("g").selectAll("rect").data(days).join("rect")
        .attr("x", (day) => xOf(day) - barWidth / 2).attr("width", barWidth)
        .attr("y", (day) => quantity(day.quantity)).attr("height", (day) => quantity(0) - quantity(day.quantity))
        .attr("rx", Math.min(2, barWidth / 3))
        .attr("fill", (day) => (isPicked(day) ? palette.chart.main : palette.chart.soft));

      const lineOf = (value: (day: SeasonDay) => number) =>
        d3.line<SeasonDay>().x(xOf).y((day) => price(value(day))).curve(d3.curveMonotoneX)(days);
      svg.append("path").attr("d", lineOf((day) => day.usualPrice)).attr("fill", "none").attr("stroke", palette.text.disabled)
        .attr("stroke-width", INTERPRET_CHART.USUAL_STROKE).attr("stroke-dasharray", INTERPRET_CHART.USUAL_DASH);
      svg.append("path").attr("d", lineOf((day) => day.price)).attr("fill", "none").attr("stroke", palette.chart.main)
        .attr("stroke-width", INTERPRET_CHART.PRICE_STROKE).attr("stroke-linejoin", "round");

      /** 통상 범위를 벗어난 날은 속이 빈 큰 점으로 표시한다 */
      svg.append("g").selectAll("circle").data(days).join("circle")
        .attr("cx", xOf).attr("cy", (day) => price(day.price))
        .attr("r", (day) => (day.unusual ? INTERPRET_CHART.UNUSUAL_RADIUS : INTERPRET_CHART.DOT_RADIUS))
        .attr("fill", (day) => (day.unusual ? palette.background.paper : palette.chart.main))
        .attr("stroke", palette.chart.main).attr("stroke-width", (day) => (day.unusual ? 2.5 : 0));
    },
    [svgRef, days, layout, selection.start, selection.end, palette, typography],
  );
};

export default useDrawInterpretChart;
