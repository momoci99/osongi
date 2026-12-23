import { useEffect, useState } from "react";
import { Button, Stack } from "@mui/material";
import { SEASON_NET } from "../../../const/Learn";
import { SEASON_PRICES } from "../../../const/LearnData";
import { formatMillion, meanMiss } from "../../../utils/learn/line";
import { createNet, predictPrice, trainNet } from "../../../utils/learn/seasonNet";
import LearnChart from "../LearnChart";
import type { LearnAxis } from "../LearnChart/useDrawLearnChart";
import LabFrame from "./LabFrame";
import LabSlider from "./LabSlider";

const isHidden = (index: number) => index % SEASON_NET.HIDE_EVERY === 1;
const POINTS = SEASON_PRICES.map(([x, y], index) => ({ x, y, hidden: isHidden(index) }));
const SEEN = SEASON_PRICES.filter((_, index) => !isHidden(index));
const HIDDEN = SEASON_PRICES.filter((_, index) => isHidden(index));

const AXIS: LearnAxis = {
  xDomain: [8, 64],
  yDomain: [0, 1.3],
  xTicks: [
    { value: 16, label: "9.17" },
    { value: 30, label: "10.1" },
    { value: 44, label: "10.15" },
    { value: 58, label: "10.29" },
  ],
  yTicks: [0, 0.5, 1],
  xLabel: "날짜",
};

/** 브라우저에서 신경망을 실제로 학습시키는 실습 */
const SeasonNetLab = () => {
  const [seed, setSeed] = useState<number>(SEASON_NET.FIRST_SEED);
  const [net, setNet] = useState(() => createNet(SEASON_NET.NODES.START, SEASON_NET.FIRST_SEED));
  /** 여기까지 학습한다. 지금 걸음보다 크면 학습 중이다 */
  const [goal, setGoal] = useState(0);
  const training = net.step < goal;

  useEffect(
    function trainEveryFrame() {
      if (net.step >= goal) return;
      const frame = requestAnimationFrame(() => setNet(trainNet(net, SEEN, SEASON_NET.STEPS_PER_FRAME)));
      return () => cancelAnimationFrame(frame);
    },
    [net, goal],
  );

  const restart = (size: number, nextSeed: number) => {
    setSeed(nextSeed);
    setNet(createNet(size, nextSeed));
    setGoal(0);
  };
  const predict = (day: number) => predictPrice(net, day);

  return (
    <LabFrame
      busy={training}
      guide="2023년 전국 1등품의 시즌 가격입니다. 노드 수를 바꿔 가며 학습시켜 보세요. 채운 점으로만 배우고, 빈 점은 시험용으로 숨겨 둡니다."
      result={`${net.step.toLocaleString("ko-KR")}걸음: 배운 점 ${formatMillion(meanMiss(predict, SEEN))}, 숨긴 점 ${formatMillion(meanMiss(predict, HIDDEN))} 틀림`}
    >
      <LearnChart label="신경망이 시즌 가격 곡선을 배우는 모습" points={POINTS} axis={AXIS} predict={predict} />
      <LabSlider label="노드 수" value={net.size} min={SEASON_NET.NODES.MIN} max={SEASON_NET.NODES.MAX} onChange={(size) => restart(size, seed)} />
      <Stack direction="row" gap={1} sx={{ flexWrap: "wrap", mt: 1 }}>
        <Button variant="contained" disableElevation disabled={training} onClick={() => setGoal(net.step + SEASON_NET.STEPS_PER_RUN)}>
          {training ? "학습 중" : net.step > 0 ? "더 학습하기" : "학습 시작"}
        </Button>
        <Button variant="outlined" onClick={() => restart(net.size, seed + 1)}>다른 시작값으로</Button>
      </Stack>
    </LabFrame>
  );
};

export default SeasonNetLab;
