import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { Theme } from "@mui/material/styles";
import {
  CHART_LABEL_OFFSET,
  CHART_LABEL_SIZE,
  FIRE_MARKER,
  YEAR_COLUMNS_CHART as LAYOUT,
} from "../../../const/DashboardLayout";
import { useContainerWidth } from "../../../utils/d3/useContainerSize";
import { edgeAnchor } from "../../../utils/d3/edgeAnchor";
import {
  formatMetric,
  metricValue,
  type SeasonMetric,
  type SeasonStat,
} from "../../../utils/seasonReview";
import type { FireEvent } from "../../../utils/wildfire/unionFires";
import drawFireMarkers, { groupBySeason } from "./drawFireMarkers";

type UseDrawYearColumnsParams = {
  stats: SeasonStat[];
  metric: SeasonMetric;
  selectedYear: number;
  onSelect: (year: number) => void;
  ongoingYear?: number;
  fires: FireEvent[];
  height: number;
  theme: Theme;
};

/** 시즌별 값을 막대로 그리고, 누른 해를 강조한다 */
const useDrawYearColumns = ({
  stats,
  metric,
  selectedYear,
  onSelect,
  ongoingYear,
  fires,
  height,
  theme,
}: UseDrawYearColumnsParams) => {
  const { containerRef, width } = useContainerWidth();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(
    function drawYearColumns() {
      const element = svgRef.current;
      if (!element || width === 0 || stats.length === 0) return;

      const { MARGIN } = LAYOUT;
      /** 기록이 없는 해도 빈 자리로 남겨 연속된 추이로 오독되지 않게 한다 */
      const years = d3.range(stats[0].year, stats[stats.length - 1].year + 1);
      const firesBySeason = groupBySeason(fires, years);
      /** 산불 표식의 머리 점이 막대 값 글자와 겹치지 않게 위를 더 비운다 */
      const topSpace = MARGIN.top + (firesBySeason.size > 0 ? FIRE_MARKER.TOP_SPACE : 0);
      const innerHeight = height - topSpace - MARGIN.bottom;
      const svg = d3.select(element);
      svg.selectAll("*").remove();
      const root = svg.append("g").attr("transform", `translate(0,${topSpace})`);

      const x = d3
        .scaleBand<number>()
        .domain(years)
        .range([0, width])
        .paddingInner(LAYOUT.BAND_PADDING);
      const y = d3
        .scaleLinear()
        .domain([0, d3.max(stats, (stat) => metricValue(stat, metric)) ?? 0])
        .range([innerHeight, 0]);
      const isSelected = (year: number) => year === selectedYear;
      const top = (stat: SeasonStat) => y(metricValue(stat, metric));
      const columnColor = (year: number) =>
        isSelected(year) ? theme.palette.text.primary : theme.palette.surface.borderStrong;

      root
        .append("line")
        .attr("x2", width)
        .attr("y1", innerHeight)
        .attr("y2", innerHeight)
        .attr("stroke", theme.palette.surface.borderStrong);

      const columns = root
        .append("g")
        .selectAll("g")
        .data(stats)
        .join("g")
        .attr("transform", ({ year }) => `translate(${x(year) ?? 0},0)`)
        .style("cursor", "pointer")
        .on("click", (_event, { year }) => onSelect(year));

      columns
        .append("rect")
        .attr("class", "column")
        .attr("width", x.bandwidth())
        .attr("y", top)
        .attr("height", (stat) => innerHeight - top(stat))
        .attr("rx", LAYOUT.BAR_RADIUS)
        .attr("fill", ({ year }) => columnColor(year))
        .attr("fill-opacity", ({ year }) => (year === ongoingYear ? LAYOUT.ONGOING_OPACITY : 1))
        .attr("stroke", ({ year }) => (year === ongoingYear ? columnColor(year) : "none"))
        .attr("stroke-dasharray", LAYOUT.ONGOING_DASH);
      /** 짧은 막대도 쉽게 누르도록 기둥 전체를 누르는 자리로 쓴다 */
      columns
        .append("rect")
        .attr("width", x.step())
        .attr("y", -topSpace)
        .attr("height", height)
        .attr("fill", "transparent");
      columns
        .append("text")
        .attr("x", x.bandwidth() / 2)
        .attr("y", innerHeight + CHART_LABEL_OFFSET)
        .attr("dy", "0.35em")
        .attr("text-anchor", "middle")
        .attr("fill", ({ year }) =>
          isSelected(year) ? theme.palette.text.primary : theme.palette.text.secondary,
        )
        .style("font-size", CHART_LABEL_SIZE)
        .style("font-weight", ({ year }) => (isSelected(year) ? 700 : 400))
        .text(({ year }) => String(year).slice(2));

      /** 축을 그리지 않으므로 가장 큰 해의 값이 눈금을 대신한다. 고른 해의 값은 제목에 있다 */
      const peak = d3.greatest(stats, (stat) => metricValue(stat, metric));
      if (peak) {
        const anchor = edgeAnchor(years.indexOf(peak.year), years.length);
        const offset = { start: 0, middle: x.bandwidth() / 2, end: x.bandwidth() }[anchor] ?? 0;
        root
          .append("text")
          .attr("x", (x(peak.year) ?? 0) + offset)
          .attr("y", top(peak) - LAYOUT.LABEL_GAP)
          .attr("text-anchor", anchor)
          .attr("fill", theme.palette.text.secondary)
          .style("font-size", CHART_LABEL_SIZE)
          .text(formatMetric(peak, metric));
      }

      drawFireMarkers({ root, x, innerHeight, bySeason: firesBySeason, theme });

      svg.on("keydown", (event: KeyboardEvent) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = stats[stats.findIndex(({ year }) => isSelected(year)) + step];
        if (next) onSelect(next.year);
      });
    },
    [stats, metric, selectedYear, onSelect, ongoingYear, fires, height, theme, width],
  );

  return { containerRef, svgRef };
};

export default useDrawYearColumns;
