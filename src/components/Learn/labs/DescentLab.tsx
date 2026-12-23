import { useState } from "react";
import { Button, Stack } from "@mui/material";
import { DESCENT, LINE_START } from "../../../const/Learn";
import { PRICE_PAIRS } from "../../../const/LearnData";
import { descend, formatMillion, meanMiss, type Line } from "../../../utils/learn/line";
import LearnChart from "../LearnChart";
import LabFrame from "./LabFrame";
import LabSlider from "./LabSlider";
import { PRICE_AXIS, PRICE_POINTS } from "./priceAxis";

const START: Line & { step: number } = { ...LINE_START, step: 0 };

const missOf = ({ w, b }: Line) => meanMiss((x) => w * x + b, PRICE_PAIRS);

/** 경사 하강법을 한 걸음씩 밟아 보는 실습 */
const DescentLab = () => {
  const [line, setLine] = useState(START);
  const [rate, setRate] = useState<number>(DESCENT.RATE.START);
  const miss = missOf(line);
  const diverged = miss > DESCENT.DIVERGED;

  /** 발산하면 숫자가 끝없이 커지므로 그 자리에서 멈춘다 */
  const walk = (count: number) => {
    let next = line;
    for (let i = 0; i < count && missOf(next) <= DESCENT.DIVERGED; i += 1) {
      next = { ...descend(next, PRICE_PAIRS, rate), step: next.step + 1 };
    }
    setLine(next);
  };

  return (
    <LabFrame
      guide="한 걸음씩 눌러 선이 움직이는 것을 보세요. 그다음 학습률을 1.2로 올리고 처음부터 다시 해보세요."
      result={
        diverged
          ? `${line.step}걸음: 발산했습니다. 학습률을 낮추고 처음부터 해보세요`
          : `${line.step}걸음: w ${line.w.toFixed(2)}, b ${line.b.toFixed(2)}, 평균 ${formatMillion(miss)} 틀림`
      }
    >
      <LearnChart label="경사 하강법으로 움직이는 직선" points={PRICE_POINTS} axis={PRICE_AXIS} predict={(x) => line.w * x + line.b} />
      <LabSlider label="학습률" value={rate} min={DESCENT.RATE.MIN} max={DESCENT.RATE.MAX} step={DESCENT.RATE.STEP} format={(value) => value.toFixed(2)} onChange={setRate} />
      <Stack direction="row" gap={1} sx={{ flexWrap: "wrap", mt: 1 }}>
        <Button variant="contained" disableElevation disabled={diverged} onClick={() => walk(1)}>한 걸음</Button>
        <Button variant="outlined" disabled={diverged} onClick={() => walk(DESCENT.MANY_STEPS)}>{`${DESCENT.MANY_STEPS}걸음`}</Button>
        <Button onClick={() => setLine(START)}>처음부터</Button>
      </Stack>
    </LabFrame>
  );
};

export default DescentLab;
