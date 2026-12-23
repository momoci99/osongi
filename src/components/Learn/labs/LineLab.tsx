import { useState } from "react";
import { LINE_START } from "../../../const/Learn";
import { PRICE_PAIRS } from "../../../const/LearnData";
import { formatMillion, meanMiss, type Line } from "../../../utils/learn/line";
import LearnChart from "../LearnChart";
import LabFrame from "./LabFrame";
import LabSlider from "./LabSlider";
import { PRICE_AXIS, PRICE_POINTS } from "./priceAxis";

const formatParam = (value: number) => value.toFixed(2);

/** 직선을 손으로 맞춰 보는 실습 */
const LineLab = () => {
  const [line, setLine] = useState<Line>(LINE_START);
  const predict = (x: number) => line.w * x + line.b;
  return (
    <LabFrame
      guide="점은 2024년 양양 1등품입니다. 가로는 직전 가격, 세로는 그날 가격입니다. w와 b를 움직여 선을 점들에 맞춰 보세요."
      result={`평균 ${formatMillion(meanMiss(predict, PRICE_PAIRS))} 틀립니다`}
    >
      <LearnChart label="직전 가격과 그날 가격의 산점도와 직선" points={PRICE_POINTS} axis={PRICE_AXIS} predict={predict} />
      <LabSlider label="w (기울기)" value={line.w} min={-0.5} max={2} step={0.01} format={formatParam} onChange={(w) => setLine({ ...line, w })} />
      <LabSlider label="b (높이)" value={line.b} min={-1} max={1.5} step={0.01} format={formatParam} onChange={(b) => setLine({ ...line, b })} />
    </LabFrame>
  );
};

export default LineLab;
