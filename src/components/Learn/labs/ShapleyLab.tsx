import { useState } from "react";
import { Box } from "@mui/material";
import { splitPair, type PairValues } from "../../../utils/learn/shapley";
import LabFrame from "./LabFrame";
import LabSlider from "./LabSlider";

const START: PairValues = { none: 60, price: 100, place: 70, both: 140 };
const LABELS: { key: keyof PairValues; label: string }[] = [
  { key: "none", label: "둘 다 없음" },
  { key: "price", label: "시세만" },
  { key: "place", label: "장소만" },
  { key: "both", label: "둘 다" },
];

const signed = (value: number) => `${value >= 0 ? "+" : "−"}${Math.abs(value)}만원`;

/** 두 입력의 몫을 나눠 보는 실습 */
const ShapleyLab = () => {
  const [values, setValues] = useState(START);
  const share = splitPair(values);
  return (
    <LabFrame
      guide="이해를 돕기 위해 지어낸 숫자입니다. 두 입력이 함께 있을 때의 값을 바꾸면 몫이 어떻게 나뉘는지 보세요."
      result={`시세 ${signed(share.price)}, 장소 ${signed(share.place)}. 더하면 ${signed(values.both - values.none)}`}
    >
      <Box sx={{ mt: 1.5 }}>
        {LABELS.map(({ key, label }) => (
          <LabSlider key={key} label={label} value={values[key]} min={50} max={150} format={(value) => `${value}만원`} onChange={(value) => setValues({ ...values, [key]: value })} />
        ))}
      </Box>
    </LabFrame>
  );
};

export default ShapleyLab;
