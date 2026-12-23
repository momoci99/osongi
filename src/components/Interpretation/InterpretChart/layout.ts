import * as d3 from "d3";
import { INTERPRET_CHART } from "../../../const/Interpretation";
import { MS_PER_DAY } from "../../../const/Analysis";
import { isMobileWidth, scaleMargin, selectMargin } from "../../../utils/d3/chartMargins";
import type { DateSelection, SeasonDay } from "../../../utils/interpretation/season";

export const toDate = (date: string): Date => new Date(`${date}T00:00:00`);

/** 두 칸이 함께 쓰는 좌표 */
export const buildLayout = (days: SeasonDay[], width: number) => {
  const height = isMobileWidth(width) ? INTERPRET_CHART.HEIGHT.MOBILE : INTERPRET_CHART.HEIGHT.DESKTOP;
  const margin = scaleMargin(selectMargin(width, INTERPRET_CHART.MARGIN.MOBILE, INTERPRET_CHART.MARGIN.DESKTOP));
  const innerHeight = height - margin.top - margin.bottom;
  const quantityHeight = innerHeight * INTERPRET_CHART.QUANTITY_RATIO;
  const priceBottom = height - margin.bottom - quantityHeight - INTERPRET_CHART.PANEL_GAP;
  const dates = days.map(({ date }) => toDate(date));
  const half = MS_PER_DAY / 2;
  const x = d3.scaleTime(
    [new Date(+dates[0] - half), new Date(+dates[dates.length - 1] + half)],
    [margin.left, width - margin.right],
  );
  const [low, high] = d3.extent(days.flatMap(({ price, usualPrice }) => [price, usualPrice])) as [number, number];
  const padding = (high - low || high) * INTERPRET_CHART.Y_PADDING_RATIO;
  const dayWidth = x(+dates[0] + half) - margin.left;
  return {
    width,
    height,
    margin,
    x,
    price: d3.scaleLinear([Math.max(0, low - padding), high + padding], [priceBottom, margin.top]).nice(INTERPRET_CHART.Y_TICKS),
    quantity: d3.scaleLinear([0, d3.max(days, (day) => day.quantity)!], [height - margin.bottom, height - margin.bottom - quantityHeight]),
    priceBottom,
    barWidth: Math.max(1, Math.min(INTERPRET_CHART.BAR_MAX_WIDTH, dayWidth - INTERPRET_CHART.BAR_GAP)),
  };
};

export type ChartLayout = ReturnType<typeof buildLayout>;

/** 가로 위치에서 가장 가까운 거래일 */
export const findNearestDay = (days: SeasonDay[], { x }: ChartLayout, position: number): number =>
  d3.leastIndex(days, (a, b) => Math.abs(x(toDate(a.date)) - position) - Math.abs(x(toDate(b.date)) - position))!;

/** 두 거래일을 순서와 상관없이 기간으로 묶는다 */
export const toSelection = (days: SeasonDay[], from: number, to: number): DateSelection => ({
  start: days[Math.min(from, to)].date,
  end: days[Math.max(from, to)].date,
});
