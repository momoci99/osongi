import { Box, Slider } from "@mui/material";

type LabSliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (value: number) => string;
  onChange: (value: number) => void;
};

const LabSlider = ({ label, value, min, max, step = 1, format = String, onChange }: LabSliderProps) => (
  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "5.5em 1fr 4em", sm: "8em 1fr 4.5em" }, alignItems: "center", gap: 2, minHeight: 44 }}>
    <span>{label}</span>
    <Slider aria-label={label} getAriaValueText={format} value={value} min={min} max={max} step={step} onChange={(_, next) => onChange(next as number)} />
    <Box component="span" sx={{ textAlign: "right", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{format(value)}</Box>
  </Box>
);

export default LabSlider;
