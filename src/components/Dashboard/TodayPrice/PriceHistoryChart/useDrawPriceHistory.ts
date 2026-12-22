import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { Theme } from "@mui/material/styles";
import {
  CHART_LABEL_OFFSET,
  CHART_LABEL_SIZE,
  PRICE_HISTORY_CHART as LAYOUT,
} from "../../../../const/DashboardLayout";
import type { NormalRange, PricePoint } from "../../../../types/priceContext";
import { useContainerWidth } from "../../../../utils/d3/useContainerSize";
import { edgeAnchor } from "../../../../utils/d3/edgeAnchor";
import formatManwon from "../../../../utils/formatManwon";
import trendColor from "../../../../utils/trendColor";
import drawFocus from "./drawFocus";
import drawNormalRange from "./drawNormalRange";

type UseDrawPriceHistoryParams = {
  series: PricePoint[];
  normal: NormalRange | null;
  /** 직전 거래 대비 (%). 오늘 점의 색을 정한다 */
  changePercent: number | null;
  /** 등급을 바꿔도 같은 날짜가 같은 자리에 오도록 시즌 전체로 고정한다 */
  seasonStart: string;
  latestDate: string;
  height: number;
  theme: Theme;
};

/** 이번 시즌 단가 흐름과 예년 범위를 한 눈금에 그린다 */
const useDrawPriceHistory = ({
  series,
  normal,
  changePercent,
  seasonStart,
  latestDate,
  height,
  theme,
}: UseDrawPriceHistoryParams) => {
  const { containerRef, width } = useContainerWidth();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(
    function drawPriceHistory() {
      const element = svgRef.current;
      if (!element || width === 0 || series.length === 0) return;

      const { MARGIN } = LAYOUT;
      const innerWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
      const innerHeight = height - MARGIN.top - MARGIN.bottom;
      const svg = d3.select(element);
      svg.selectAll("*").remove();
      const root = svg.append("g").attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);

      const x = d3
        .scaleTime()
        .domain([new Date(seasonStart), new Date(latestDate)])
        .range([0, innerWidth]);
      const highest = Math.max(d3.max(series, ([, price]) => price) ?? 0, normal?.max ?? 0);
      const y = d3.scaleLinear().domain([0, highest]).nice(LAYOUT.Y_TICKS).range([innerHeight, 0]);

      const yAxis = root.append("g").selectAll("g").data(y.ticks(LAYOUT.Y_TICKS)).join("g");
      yAxis
        .append("line")
        .attr("x2", innerWidth)
        .attr("y1", y)
        .attr("y2", y)
        .attr("stroke", theme.palette.surface.border);
      yAxis
        .append("text")
        .attr("x", -MARGIN.left)
        .attr("y", y)
        .attr("dy", "0.35em")
        .attr("fill", theme.palette.text.secondary)
        .style("font-size", CHART_LABEL_SIZE)
        .text(formatManwon);

      /** 시즌 시작일과 오늘을 양 끝에 두고 그 사이를 고르게 나눈다 */
      const tickCount = width >= LAYOUT.WIDE_FROM ? LAYOUT.X_TICKS.DESKTOP : LAYOUT.X_TICKS.MOBILE;
      const dates = d3
        .range(tickCount)
        .map((index) => d3.timeDay.round(x.invert((innerWidth * index) / (tickCount - 1))));
      root
        .append("g")
        .selectAll("text")
        .data(dates)
        .join("text")
        .attr("x", x)
        .attr("y", innerHeight + CHART_LABEL_OFFSET)
        .attr("dy", "0.35em")
        .attr("text-anchor", (_date, index) => edgeAnchor(index, dates.length))
        .attr("fill", theme.palette.text.secondary)
        .style("font-size", CHART_LABEL_SIZE)
        .text((date) => `${date.getMonth() + 1}/${date.getDate()}`);

      root
        .append("path")
        .attr("fill", "none")
        .attr("stroke", theme.palette.text.primary)
        .attr("stroke-width", LAYOUT.LINE_WIDTH)
        .attr("stroke-linejoin", "round")
        .attr("stroke-linecap", "round")
        .attr(
          "d",
          d3
            .line<PricePoint>()
            .x(([date]) => x(new Date(date)))
            .y(([, price]) => y(price))(series),
        );

      const [lastDate, lastPrice] = series[series.length - 1];
      root
        .append("circle")
        .attr("cx", x(new Date(lastDate)))
        .attr("cy", y(lastPrice))
        .attr("r", LAYOUT.TODAY_RADIUS)
        .attr("fill", changePercent === null ? theme.palette.text.primary : trendColor(theme, changePercent))
        .attr("stroke", theme.palette.background.paper)
        .attr("stroke-width", LAYOUT.LINE_WIDTH);

      if (normal) drawNormalRange({ root, y, innerWidth, innerHeight, normal, theme });
      drawFocus({ svg, root, series, x, y, innerWidth, innerHeight, theme });
    },
    [series, normal, changePercent, seasonStart, latestDate, height, theme, width],
  );

  return { containerRef, svgRef };
};

export default useDrawPriceHistory;
