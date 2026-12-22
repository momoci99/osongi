import { Box, Typography } from "@mui/material";
import SegmentedToggle from "../../common/SegmentedToggle";

type ControlSegmentProps<T extends string> = {
  label: string;
  value: T;
  options: T[];
  labels: Record<T, string>;
  onChange: (value: T) => void;
};

/**
 * 라벨이 붙은 세그먼트 컨트롤.
 * 선택지가 2~4개인 컨트롤은 드롭다운보다 한눈에 현재 상태가 보이는 세그먼트로 둔다.
 */
const ControlSegment = <T extends string>({ label, value, options, labels, onChange }: ControlSegmentProps<T>) => (
  <Box sx={{ display: "grid", gap: 0.75 }}>
    <Typography component="span" sx={{ fontSize: "0.8125rem", color: "text.secondary" }}>
      {label}
    </Typography>
    <SegmentedToggle
      label={label}
      value={value}
      options={options.map((option) => ({ value: option, label: labels[option] }))}
      onChange={onChange}
      dense
      fullWidth
    />
  </Box>
);

export default ControlSegment;
