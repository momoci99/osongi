import type { ScaleLinear, Selection } from "d3";
import type { Theme } from "@mui/material/styles";
import {
  CHART_LABEL_OFFSET,
  CHART_LABEL_SIZE,
  PRICE_HISTORY_CHART as LAYOUT,
} from "../../../../const/DashboardLayout";
import type { NormalRange } from "../../../../types/priceContext";
import formatManwon from "../../../../utils/formatManwon";

type DrawNormalRangeParams = {
  root: Selection<SVGGElement, unknown, null, undefined>;
  y: ScaleLinear<number, number>;
  innerWidth: number;
  innerHeight: number;
  normal: NormalRange;
  theme: Theme;
};

/**
 * 예년 이맘때 단가의 최저~최고를 그래프 오른쪽에 같은 눈금으로 세운다.
 * 최신일 앞뒤 며칠만 집계한 값이라, 시즌 전체에 깔면 다른 날짜까지 예년 값으로 오독된다.
 */
const drawNormalRange = ({ root, y, innerWidth, innerHeight, normal, theme }: DrawNormalRangeParams) => {
  const left = innerWidth + LAYOUT.NORMAL_OFFSET;
  const top = y(normal.max);
  const bottom = y(normal.min);
  const group = root.append("g");

  group
    .append("rect")
    .attr("x", left)
    .attr("width", LAYOUT.NORMAL_WIDTH)
    .attr("y", top)
    .attr("height", Math.max(bottom - top, LAYOUT.LINE_WIDTH))
    .attr("rx", LAYOUT.NORMAL_WIDTH / 2)
    .attr("fill", theme.palette.surface.borderStrong);

  const label = (text: string, x: number, yPosition: number, anchor: string) =>
    group
      .append("text")
      .attr("x", x)
      .attr("y", yPosition)
      .attr("dy", "0.35em")
      .attr("text-anchor", anchor)
      .attr("fill", theme.palette.text.secondary)
      .style("font-size", CHART_LABEL_SIZE)
      .text(text);

  const labelX = left + LAYOUT.NORMAL_WIDTH + LAYOUT.NORMAL_LABEL_GAP;
  label(formatManwon(normal.max), labelX, top, "start");
  if (bottom - top >= LAYOUT.NORMAL_LABEL_MIN_GAP) {
    label(formatManwon(normal.min), labelX, bottom, "start");
  }
  label("예년", left + LAYOUT.NORMAL_WIDTH / 2, innerHeight + CHART_LABEL_OFFSET, "middle");
};

export default drawNormalRange;
