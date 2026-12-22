import * as d3 from "d3";
import type { Theme } from "@mui/material/styles";
import {
  CHART_LABEL_SIZE,
  PRICE_HISTORY_CHART as LAYOUT,
} from "../../../../const/DashboardLayout";
import type { PricePoint } from "../../../../types/priceContext";
import formatWon from "../../../../utils/formatWon";
import { shortDate } from "../../../../utils/priceContext/priceInsight";

type DrawFocusParams = {
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  root: d3.Selection<SVGGElement, unknown, null, undefined>;
  series: PricePoint[];
  x: d3.ScaleTime<number, number>;
  y: d3.ScaleLinear<number, number>;
  innerWidth: number;
  innerHeight: number;
  theme: Theme;
};

const anchorAt = (position: number, width: number): string => {
  if (position < LAYOUT.READOUT_EDGE) return "start";
  return position > width - LAYOUT.READOUT_EDGE ? "end" : "middle";
};

/** 손가락·마우스·방향키로 날짜별 단가를 읽는 층 */
const drawFocus = ({ svg, root, series, x, y, innerWidth, innerHeight, theme }: DrawFocusParams) => {
  const focus = root.append("g").attr("display", "none").attr("pointer-events", "none");
  const guide = focus
    .append("line")
    .attr("y1", 0)
    .attr("y2", innerHeight)
    .attr("stroke", theme.palette.text.disabled);
  const dot = focus
    .append("circle")
    .attr("r", LAYOUT.FOCUS_RADIUS)
    .attr("fill", theme.palette.text.primary)
    .attr("stroke", theme.palette.background.paper)
    .attr("stroke-width", LAYOUT.LINE_WIDTH);
  const readout = focus
    .append("text")
    .attr("y", -LAYOUT.MARGIN.top / 2)
    .attr("dy", "0.35em")
    .attr("fill", theme.palette.text.primary)
    .style("font-size", CHART_LABEL_SIZE)
    .style("font-weight", 600);

  let current = series.length - 1;

  const show = (index: number) => {
    current = Math.min(series.length - 1, Math.max(0, index));
    const [date, price] = series[current];
    const position = x(new Date(date));
    focus.attr("display", null);
    guide.attr("x1", position).attr("x2", position);
    dot.attr("cx", position).attr("cy", y(price));
    readout
      .attr("x", position)
      .attr("text-anchor", anchorAt(position, innerWidth))
      .text(`${shortDate(date)}  ${formatWon(price)}원`);
  };
  const hide = () => focus.attr("display", "none");

  const bisect = d3.bisector(([date]: PricePoint) => new Date(date)).center;

  svg
    .on("pointermove pointerdown", (event: PointerEvent) => {
      const [position] = d3.pointer(event, root.node());
      show(bisect(series, x.invert(position)));
    })
    .on("pointerleave blur", hide)
    .on("focus", () => show(current))
    .on("keydown", (event: KeyboardEvent) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!step) return;
      event.preventDefault();
      show(current + step);
    });
};

export default drawFocus;
