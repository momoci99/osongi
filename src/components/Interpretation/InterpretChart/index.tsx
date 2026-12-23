import { startTransition, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { Box } from "@mui/material";
import { INTERPRET_CHART } from "../../../const/Interpretation";
import { useContainerWidth } from "../../../utils/d3/useContainerSize";
import formatWon from "../../../utils/formatWon";
import koreanDate from "../../../utils/koreanDate";
import type { DateSelection, SeasonDay } from "../../../utils/interpretation/season";
import ChartLegend from "./ChartLegend";
import { buildLayout, findNearestDay, toSelection } from "./layout";
import useDrawInterpretChart from "./useDrawInterpretChart";

type InterpretChartProps = {
  days: SeasonDay[];
  /** 큰 점으로 표시하는 차이의 기준 (%) */
  bandPercent: number;
  selection: DateSelection;
  onSelect: (selection: DateSelection) => void;
};

type Drag = { from: number; to: number };

const KEY_STEP: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

/** 하루를 누르거나 끌어서 구간을 고르는 가격·물량 차트 */
const InterpretChart = ({ days, bandPercent, selection, onSelect }: InterpretChartProps) => {
  const { containerRef, width } = useContainerWidth();
  const svgRef = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const layout = width > 0 && days.length > 0 ? buildLayout(days, width) : null;
  const shown = drag ? toSelection(days, drag.from, drag.to) : selection;
  useDrawInterpretChart({ svgRef, days, layout, selection: shown });

  const dayAt = (event: PointerEvent<SVGSVGElement>): number | null =>
    layout ? findNearestDay(days, layout, event.clientX - event.currentTarget.getBoundingClientRect().left) : null;

  const startDrag = (event: PointerEvent<SVGSVGElement>) => {
    const day = dayAt(event);
    if (day === null || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ from: day, to: day });
  };
  const moveDrag = (event: PointerEvent<SVGSVGElement>) => {
    const day = dayAt(event);
    setHovered(day);
    if (drag && event.buttons > 0 && day !== null && day !== drag.to) setDrag({ ...drag, to: day });
  };
  /** 빠르게 끌면 마지막 이동이 아직 화면에 반영되지 않았을 수 있어, 손을 뗀 위치를 다시 읽는다 */
  const endDrag = (event: PointerEvent<SVGSVGElement>) => {
    if (drag) onSelect(toSelection(days, drag.from, dayAt(event) ?? drag.to));
    /**
     * 새 선택은 주소를 거쳐 전환(transition)으로 늦게 온다.
     * 임시 선택도 같은 전환에서 지워야 그 사이에 이전 선택이 보이지 않는다.
     */
    startTransition(() => setDrag(null));
  };

  /** 좌우 화살표로 하루씩 옮기고, Shift 를 누르면 끝날을 늘리고 줄인다 */
  const moveByKey = (event: KeyboardEvent<SVGSVGElement>) => {
    const step = KEY_STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const start = days.findIndex(({ date }) => date >= selection.start);
    const end = days.filter(({ date }) => date <= selection.end).length - 1;
    const clamp = (index: number) => Math.min(days.length - 1, Math.max(0, index));
    const next = clamp((step > 0 || event.shiftKey ? end : start) + step);
    onSelect(event.shiftKey ? toSelection(days, start, Math.max(start, next)) : toSelection(days, next, next));
  };

  const readout = hovered === null ? null : days[hovered];
  return (
    <Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", columnGap: 3, rowGap: 0.5, mb: 1 }}>
        <ChartLegend bandPercent={bandPercent} />
        <Box sx={{ minHeight: "1.4em", fontSize: "0.8125rem", color: "text.secondary" }}>
          {readout ? (
            <>
              <Box component="strong" sx={{ color: "text.primary" }}>{koreanDate(readout.date)}</Box>
              {` 실제 ${formatWon(readout.price)}원 · 보통 ${formatWon(readout.usualPrice)}원 · ${formatWon(readout.quantity)}kg`}
            </>
          ) : (
            "하루를 누르거나, 끌어서 기간을 고르세요"
          )}
        </Box>
      </Box>
      <Box ref={containerRef} sx={{ minHeight: { xs: INTERPRET_CHART.HEIGHT.MOBILE, sm: INTERPRET_CHART.HEIGHT.DESKTOP } }}>
        <Box
          component="svg"
          ref={svgRef}
          width={width}
          height={layout?.height ?? 0}
          tabIndex={0}
          role="group"
          aria-label="가격과 물량 차트. 좌우 화살표로 날짜를 옮기고 Shift와 함께 누르면 기간을 넓힙니다"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={() => setDrag(null)}
          onPointerLeave={() => setHovered(null)}
          onKeyDown={moveByKey}
          sx={{
            display: "block",
            cursor: "crosshair",
            touchAction: "pan-y",
            userSelect: "none",
            borderRadius: 1,
            "&:focus-visible": { outline: "2px solid", outlineColor: "text.primary", outlineOffset: 2 },
          }}
        />
      </Box>
    </Box>
  );
};

export default InterpretChart;
