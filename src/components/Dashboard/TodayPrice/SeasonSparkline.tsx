import * as d3 from "d3";
import { Box } from "@mui/material";
import { TODAY_PRICE_LAYOUT } from "../../../const/PriceContext";
import type { PricePoint } from "../../../types/priceContext";

type SeasonSparklineProps = {
  series: PricePoint[];
  /** 가로축 시작·끝. 등급끼리 같은 날짜가 같은 자리에 오도록 함께 쓴다 */
  dateRange: [start: string, end: string];
  color: string;
};

const { GRAPHIC_HEIGHT, SPARK_PADDING, DOT_SIZE, LINE_WIDTH } = TODAY_PRICE_LAYOUT;
/** 가로는 퍼센트 좌표로 그리고 폭에 맞춰 늘인다 */
const VIEW_WIDTH = 100;

/** 이번 시즌 단가 추이. 축이 없으므로 오르내린 모양만 전한다 */
const SeasonSparkline = ({ series, dateRange, color }: SeasonSparklineProps) => {
  if (series.length === 0) return <Box sx={{ height: GRAPHIC_HEIGHT }} />;

  const x = d3
    .scaleTime()
    .domain(dateRange.map((date) => new Date(date)))
    .range([0, VIEW_WIDTH]);
  const [min, max] = d3.extent(series, ([, price]) => price) as [number, number];
  /** 값이 하나뿐이거나 모두 같으면 가운데에 둔다 */
  const y = d3
    .scaleLinear()
    .domain(min === max ? [min - 1, max + 1] : [min, max])
    .range([GRAPHIC_HEIGHT - SPARK_PADDING, SPARK_PADDING]);
  const line = d3
    .line<PricePoint>()
    .x(([date]) => x(new Date(date)))
    .y(([, price]) => y(price));
  const [lastDate, lastPrice] = series[series.length - 1];

  return (
    <Box aria-hidden sx={{ position: "relative", height: GRAPHIC_HEIGHT, mr: `${DOT_SIZE / 2}px` }}>
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${GRAPHIC_HEIGHT}`}
        preserveAspectRatio="none"
        width="100%"
        height={GRAPHIC_HEIGHT}
        style={{ display: "block", overflow: "visible" }}
      >
        <path
          d={line(series) ?? ""}
          fill="none"
          stroke={color}
          strokeWidth={LINE_WIDTH}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {/** SVG 안에 두면 가로로 늘어나 타원이 되므로 점은 따로 얹는다 */}
      <Box
        sx={{
          position: "absolute",
          left: `${x(new Date(lastDate))}%`,
          top: y(lastPrice),
          width: DOT_SIZE,
          height: DOT_SIZE,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          bgcolor: color,
        }}
      />
    </Box>
  );
};

export default SeasonSparkline;
