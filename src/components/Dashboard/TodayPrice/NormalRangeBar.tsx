import * as d3 from "d3";
import { useTheme } from "@mui/material";
import { TODAY_PRICE_LAYOUT } from "../../../const/PriceContext";
import type { NormalRange } from "../../../types/priceContext";

type NormalRangeBarProps = {
  unitPriceWon: number;
  normal: NormalRange;
  color: string;
};

const { GRAPHIC_HEIGHT, BAND_HEIGHT, MEDIAN_HEIGHT, RANGE_DOT_RADIUS, RANGE_HEADROOM } =
  TODAY_PRICE_LAYOUT;
const CENTER_Y = GRAPHIC_HEIGHT / 2;

/**
 * 예년 같은 시기의 최저~최고 띠 위에 오늘 단가를 점으로 놓는다.
 * 0원부터 그려야 점과 띠의 거리가 실제 가격 차이로 읽힌다.
 */
const NormalRangeBar = ({ unitPriceWon, normal, color }: NormalRangeBarProps) => {
  const theme = useTheme();
  const x = d3
    .scaleLinear()
    .domain([0, Math.max(normal.max, unitPriceWon) * RANGE_HEADROOM])
    .range([0, 100]);
  const percent = (value: number) => `${x(value)}%`;

  return (
    <svg aria-hidden width="100%" height={GRAPHIC_HEIGHT} style={{ display: "block" }}>
      <line
        x1="0"
        x2="100%"
        y1={CENTER_Y}
        y2={CENTER_Y}
        stroke={theme.palette.surface.border}
      />
      <rect
        x={percent(normal.min)}
        width={percent(normal.max - normal.min)}
        y={CENTER_Y - BAND_HEIGHT / 2}
        height={BAND_HEIGHT}
        rx={BAND_HEIGHT / 2}
        fill={theme.palette.surface.borderStrong}
      />
      <line
        x1={percent(normal.median)}
        x2={percent(normal.median)}
        y1={CENTER_Y - MEDIAN_HEIGHT / 2}
        y2={CENTER_Y + MEDIAN_HEIGHT / 2}
        stroke={theme.palette.text.secondary}
        strokeWidth={2}
      />
      <circle
        cx={percent(unitPriceWon)}
        cy={CENTER_Y}
        r={RANGE_DOT_RADIUS}
        fill={color}
        stroke={theme.palette.surface.raised}
        strokeWidth={2}
      />
    </svg>
  );
};

export default NormalRangeBar;
